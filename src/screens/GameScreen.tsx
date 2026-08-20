import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from '../game/GameEngine';
import { pdfBookLoader } from '../pdf/PdfBookLoader';
import { pdfPageRenderer } from '../pdf/PdfPageRenderer';
import { getPageTargets } from '../books/BookRegistry';
import { getBook } from '../data/books';
import { audioManager } from '../game/AudioManager';
import { GameHUD } from '../components/GameHUD';
import { PowerMeter } from '../components/PowerMeter';
import { TurnIndicator } from '../components/TurnIndicator';
import { GamePhase, PlayerId, Player } from '../types/game';
import styles from '../styles/screens.module.css';

interface GameConfig {
  player1Name: string;
  player2Name: string;
  bookId: string;
  raceTarget: number;
  startingPlayer?: PlayerId;
}

interface GameScreenProps {
  config: GameConfig;
  onWin: (winner: Player, loser: Player) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ config, onWin }) => {
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const flipSnapshotCanvasRef = useRef<HTMLCanvasElement>(null);
  const gameCanvasRef = useRef<HTMLCanvasElement>(null);
  const boardContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [phase, setPhase] = useState<GamePhase>('SETUP');
  const [activePlayer, setActivePlayer] = useState<PlayerId>(config.startingPlayer || 'player1');
  const [isPageFlipping, setIsPageFlipping] = useState<boolean>(false);
  const [players, setPlayers] = useState<{ player1: Player; player2: Player }>({
    player1: {
      id: 'player1',
      name: config.player1Name,
      currentPage: 1,
      shotsTaken: 0,
      hits: 0,
      misses: 0,
      isWinner: false,
    },
    player2: {
      id: 'player2',
      name: config.player2Name,
      currentPage: 1,
      shotsTaken: 0,
      hits: 0,
      misses: 0,
      isWinner: false,
    },
  });
  const [power, setPower] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [debugData, setDebugData] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Ref to track latest player data (avoids stale closures)
  const playersRef = useRef(players);
  playersRef.current = players;

  // Track pages independently for rendering
  const currentPageRef = useRef<{ player1: number; player2: number }>({
    player1: 1,
    player2: 1,
  });

  const book = getBook(config.bookId);

  // Render a PDF page and configure the board
  const renderCurrentPage = useCallback(
    async (pageNum: number) => {
      if (!pdfCanvasRef.current || !gameCanvasRef.current || !boardContainerRef.current || !book) return;

      try {
        setLoading(true);
        const doc = await pdfBookLoader.loadDocument(book.pdfPath);
        const actualPage = Math.min(Math.max(1, pageNum), doc.numPages);
        const container = boardContainerRef.current;
        const rect = container.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(container);
        const paddingX = (parseFloat(computedStyle.paddingLeft) || 0) + (parseFloat(computedStyle.paddingRight) || 0);
        const paddingY = (parseFloat(computedStyle.paddingTop) || 0) + (parseFloat(computedStyle.paddingBottom) || 0);

        const clientW = container.clientWidth > 0 ? container.clientWidth - paddingX : (rect.width > 0 ? rect.width - paddingX : window.innerWidth - 16);
        const clientH = container.clientHeight > 0 ? container.clientHeight - paddingY : (rect.height > 0 ? rect.height - paddingY : (window.innerHeight - 96));

        const availWidth = Math.max(160, Math.floor(clientW - 4));
        const availHeight = Math.max(200, Math.floor(clientH - 4));

        const dims = await pdfPageRenderer.renderPage(
          doc,
          actualPage,
          pdfCanvasRef.current,
          availWidth,
          availHeight,
          config.bookId
        );

        // Sync game overlay canvas size
        if (gameCanvasRef.current) {
          gameCanvasRef.current.width = dims.width;
          gameCanvasRef.current.height = dims.height;
        }

        // Set board bounds and target in game engine
        const engine = engineRef.current;
        if (engine) {
          const bounds = { x: 0, y: 0, width: dims.width, height: dims.height };
          engine.setBoardBounds(bounds);

          const targets = getPageTargets(config.bookId, actualPage);
          engine.setTargets(targets, bounds);
        }

        setLoading(false);
        setError(null);

        // Preload next page in background for seamless flips
        if (actualPage + 1 <= doc.numPages) {
          pdfPageRenderer.preloadPage(doc, actualPage + 1, availWidth, availHeight, config.bookId);
        }
      } catch (err) {
        console.error('Failed to render PDF page:', err);
        setError('Unable to load textbook page. Please check network connection or try again.');
        setLoading(false);
      }
    },
    [book, config.bookId]
  );

  // Initialize game engine
  useEffect(() => {
    if (!gameCanvasRef.current) return;

    const engine = new GameEngine();
    engineRef.current = engine;

    engine.init(gameCanvasRef.current, {
      onPhaseChange: (newPhase: GamePhase) => {
        setPhase(newPhase);
        if (newPhase === 'HIT') {
          audioManager.playHit();
        } else if (newPhase === 'MISS') {
          audioManager.playMiss();
        } else if (newPhase === 'SHOOTING') {
          audioManager.playFlick();
        }
      },
      onScoreUpdate: (updatedPlayers) => {
        setPlayers({ ...updatedPlayers });
        currentPageRef.current = {
          player1: updatedPlayers.player1.currentPage,
          player2: updatedPlayers.player2.currentPage,
        };
      },
      onPageChange: (_playerId: PlayerId, newPage: number) => {
        // Capture snapshot of current page before flip
        if (pdfCanvasRef.current && flipSnapshotCanvasRef.current) {
          const snap = flipSnapshotCanvasRef.current;
          const src = pdfCanvasRef.current;
          snap.width = src.width;
          snap.height = src.height;
          const ctx = snap.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, snap.width, snap.height);
            ctx.drawImage(src, 0, 0);
          }
        }
        setIsPageFlipping(true);
        audioManager.playPageFlip();

        // Render target page underneath the turning sheet
        renderCurrentPage(newPage).then(() => {
          setTimeout(() => {
            setIsPageFlipping(false);
            engine.resetForNextShot();
          }, 750);
        });
      },
      onActivePlayerChange: (newActiveId: PlayerId) => {
        setActivePlayer(newActiveId);
        const opponentPage = currentPageRef.current[newActiveId];

        // Capture snapshot for turn change page flip if page differs
        if (pdfCanvasRef.current && flipSnapshotCanvasRef.current) {
          const snap = flipSnapshotCanvasRef.current;
          const src = pdfCanvasRef.current;
          snap.width = src.width;
          snap.height = src.height;
          const ctx = snap.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, snap.width, snap.height);
            ctx.drawImage(src, 0, 0);
          }
        }
        setIsPageFlipping(true);
        audioManager.playPageFlip();

        renderCurrentPage(opponentPage).then(() => {
          setTimeout(() => {
            setIsPageFlipping(false);
            engine.resetForNextShot();
          }, 750);
        });
      },
      onWin: (winnerId: PlayerId) => {
        audioManager.playWin();
        setTimeout(() => {
          const latestPlayers = playersRef.current;
          const winner = winnerId === 'player1' ? latestPlayers.player1 : latestPlayers.player2;
          const loser = winnerId === 'player1' ? latestPlayers.player2 : latestPlayers.player1;
          onWin(winner, loser);
        }, 1800);
      },
      onPowerChange: (p: number) => {
        setPower(p);
      },
      onDebugUpdate: (data) => {
        setDebugData(
          `FPS: ${data.fps} | Phase: ${data.phase}\nPos: (${data.sharpenerPos.x.toFixed(0)}, ${data.sharpenerPos.y.toFixed(0)})\nVel: (${data.sharpenerVel.x.toFixed(1)}, ${data.sharpenerVel.y.toFixed(1)})\nPower: ${(data.power * 100).toFixed(0)}%`
        );
      },
    });

    // Start game match with configured starting player
    const startId = config.startingPlayer || 'player1';
    engine.startGame(config.player1Name, config.player2Name, config.bookId, config.raceTarget, startId);
    setActivePlayer(startId);

    // Initial page load for the active starting player
    const initialPage = currentPageRef.current[startId] || 1;
    renderCurrentPage(initialPage).then(() => {
      engine.resetForNextShot();
    });

    // Keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'd' || e.key === 'D') {
        const isDbg = engine.toggleDebug();
        setDebugMode(isDbg);
      } else if (e.key === 'm' || e.key === 'M') {
        const enabled = audioManager.toggle();
        setSoundEnabled(enabled);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      engine.destroy();
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle window resize, device orientation change & element ResizeObserver
  useEffect(() => {
    const handleResize = () => {
      const activeId = activePlayer;
      const page = currentPageRef.current[activeId];
      renderCurrentPage(page).then(() => {
        engineRef.current?.resetForNextShot();
      });
    };

    let resizeTimer: ReturnType<typeof setTimeout>;
    const debouncedResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(handleResize, 150);
    };

    window.addEventListener('resize', debouncedResize);
    window.addEventListener('orientationchange', debouncedResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && boardContainerRef.current) {
      resizeObserver = new ResizeObserver(debouncedResize);
      resizeObserver.observe(boardContainerRef.current);
    }

    return () => {
      window.removeEventListener('resize', debouncedResize);
      window.removeEventListener('orientationchange', debouncedResize);
      if (resizeObserver) resizeObserver.disconnect();
      clearTimeout(resizeTimer);
    };
  }, [activePlayer, renderCurrentPage]);

  const toggleSound = () => {
    const enabled = audioManager.toggle();
    setSoundEnabled(enabled);
  };

  const toggleDebug = () => {
    if (engineRef.current) {
      const isDbg = engineRef.current.toggleDebug();
      setDebugMode(isDbg);
    }
  };

  const getOverlayContent = () => {
    if (phase === 'HIT') {
      return { text: '🎯 TARGET STRIKE!', sub: 'Flipping to Next Page...', className: styles.overlayHit };
    }
    if (phase === 'MISS') {
      return { text: 'MISS!', sub: "Opponent's Turn", className: styles.overlayMiss };
    }
    return null;
  };

  const getTurnText = () => {
    const activeName = activePlayer === 'player1' ? players.player1.name : players.player2.name;
    if (phase === 'AIMING') {
      return `🎯 ${activeName}'s Turn — Drag sharpener back to flick!`;
    }
    if (phase === 'SHOOTING') {
      return `⚡ ${activeName} launched shot!`;
    }
    if (phase === 'HIT') {
      return `🎯 Target Hit! Advancing page...`;
    }
    if (phase === 'MISS') {
      return `💨 Missed! Switching turn...`;
    }
    if (phase === 'TURN_CHANGE') {
      return `🔄 Turn: ${activeName}`;
    }
    if (phase === 'WIN') {
      return `🏆 Match Complete!`;
    }
    return `${activeName}'s Turn`;
  };

  const overlay = getOverlayContent();

  if (error) {
    return (
      <div className={styles.error}>
        <p className={styles.errorText}>{error}</p>
        <button
          className={styles.playButton}
          onClick={() => {
            setError(null);
            setLoading(true);
            const page = currentPageRef.current[activePlayer];
            renderCurrentPage(page);
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={styles.game}>
      {/* HUD Header */}
      <GameHUD
        players={players}
        activePlayer={activePlayer}
        raceTarget={config.raceTarget}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        debugMode={debugMode}
        onToggleDebug={toggleDebug}
      />

      {/* Game Board Canvas Stack */}
      <div className={styles.gameBoard} ref={boardContainerRef}>
        <div className={styles.boardContainer}>
          {/* Layer 1: PDF Canvas */}
          <canvas ref={pdfCanvasRef} className={styles.pdfCanvas} />

          {/* Layer 1.5: 3D Paper Flip Turning Sheet */}
          <div className={`${styles.pageFlipContainer} ${isPageFlipping ? styles.pageFlipActive : ''}`}>
            <div className={`${styles.pageTurningSheet} ${isPageFlipping ? styles.sheetFlipping : ''}`}>
              <canvas ref={flipSnapshotCanvasRef} className={styles.flipSnapshotCanvas} />
              <div className={styles.pageCurlShading} />
            </div>
          </div>

          {/* Layer 2: Interactive Game Canvas Overlay */}
          <canvas ref={gameCanvasRef} className={styles.gameCanvas} />

          {/* Loading Indicator */}
          {loading && (
            <div className={styles.overlay}>
              <span className={styles.overlayText} style={{ color: 'var(--color-ink)', fontSize: '1.4rem' }}>
                📖 Loading Page...
              </span>
            </div>
          )}

          {/* Hit / Miss Animation Overlay */}
          {overlay && (
            <div className={styles.overlay}>
              <span className={`${styles.overlayText} ${overlay.className}`}>
                {overlay.text}
              </span>
              {overlay.sub && (
                <span className={styles.overlaySubtext}>{overlay.sub}</span>
              )}
            </div>
          )}
        </div>

        {/* Dynamic Power Meter */}
        <PowerMeter power={power} visible={phase === 'AIMING'} />
      </div>

      {/* Turn & Action Guide Bar */}
      <TurnIndicator
        text={getTurnText()}
        activePlayer={activePlayer}
      />

      {/* Developer Debug Overlay */}
      {debugMode && (
        <div className={styles.debugOverlay}>
          <pre>{debugData}</pre>
        </div>
      )}
    </div>
  );
};

export default GameScreen;
