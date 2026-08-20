import React, { useState, useEffect, useRef } from 'react';
import { PlayerId, CoinSide } from '../types/game';
import { GameButton } from '../components/GameButton';
import { audioManager } from '../game/AudioManager';
import styles from '../styles/screens.module.css';

interface GameConfig {
  player1Name: string;
  player2Name: string;
  bookId: string;
  raceTarget: number;
}

interface TossScreenProps {
  config: GameConfig;
  onTossComplete: (startingPlayer: PlayerId) => void;
  onBack: () => void;
}

export const TossScreen: React.FC<TossScreenProps> = ({
  config,
  onTossComplete,
  onBack,
}) => {
  const [caller, setCaller] = useState<PlayerId>('player1');
  const [callChoice, setCallChoice] = useState<CoinSide>('HEADS');
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [landedSide, setLandedSide] = useState<CoinSide | null>(null);
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [strikeChoice, setStrikeChoice] = useState<'FIRST' | 'SECOND'>('FIRST');
  const [rotationY, setRotationY] = useState<number>(0);
  const [flipCount, setFlipCount] = useState<number>(0);

  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const p1Name = config.player1Name || 'Player 1';
  const p2Name = config.player2Name || 'Player 2';
  const callerName = caller === 'player1' ? p1Name : p2Name;
  const opponentId: PlayerId = caller === 'player1' ? 'player2' : 'player1';

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const handleCallChoice = (side: CoinSide) => {
    if (isFlipping) return;
    audioManager.playClick();
    setCallChoice(side);
  };

  const handleCallerChange = (id: PlayerId) => {
    if (isFlipping) return;
    audioManager.playClick();
    setCaller(id);
  };

  const handleFlip = () => {
    if (isFlipping) return;

    audioManager.playCoinToss();
    setIsFlipping(true);
    setLandedSide(null);
    setWinner(null);

    // Random outcome: 50% Heads, 50% Tails
    const outcome: CoinSide = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
    
    // Determine winner
    const tossWinner = callChoice === outcome ? caller : opponentId;

    // Calculate rotation: 5 full rotations (1800deg) + final face offset
    // Heads ends at 0 mod 360, Tails ends at 180 mod 360
    const extraSpins = (4 + Math.floor(Math.random() * 2)) * 360; // 1440 or 1800
    const targetDeg = outcome === 'HEADS' ? extraSpins : extraSpins + 180;
    
    // Increment cumulative rotation so it always spins forward cleanly
    const nextRotation = (flipCount + 1) * 1440 + targetDeg;
    setFlipCount((prev) => prev + 1);
    setRotationY(nextRotation);

    // After animation finishes (~1500ms)
    flipTimerRef.current = setTimeout(() => {
      audioManager.playCoinLand();
      setIsFlipping(false);
      setLandedSide(outcome);
      setWinner(tossWinner);
      setStrikeChoice('FIRST');
    }, 1500);
  };

  const handleStartMatch = () => {
    audioManager.playClick();
    if (!winner) return;

    // If winner chose FIRST, winner starts. If winner chose SECOND, opponent starts.
    const startingPlayer: PlayerId =
      strikeChoice === 'FIRST'
        ? winner
        : winner === 'player1'
        ? 'player2'
        : 'player1';

    onTossComplete(startingPlayer);
  };

  const handleReToss = () => {
    audioManager.playClick();
    setLandedSide(null);
    setWinner(null);
    setRotationY(0);
    setFlipCount(0);
  };

  const winnerName = winner === 'player1' ? p1Name : p2Name;
  const loserName = winner === 'player1' ? p2Name : p1Name;

  return (
    <div className={`${styles.tossScreen} screen-enter`}>
      {/* Header */}
      <div className={styles.tossHeader}>
        <h1 className={styles.tossTitle}>🪙 Coin Toss</h1>
        <p className={styles.tossSubtitle}>
          Flip the classic coin to decide who strikes first!
        </p>
      </div>

      <div className={styles.tossCard}>
        {/* Matchup Banner */}
        <div className={styles.tossVersus}>
          <div
            className={`${styles.tossPlayerBadge} ${styles.tossPlayer1} ${
              caller === 'player1' ? styles.tossPlayerCaller : ''
            }`}
            onClick={() => handleCallerChange('player1')}
            title="Click to let Player 1 call"
          >
            <span className={styles.playerDot} style={{ background: 'var(--color-player1)' }} />
            <span className={styles.tossPlayerName}>{p1Name}</span>
            {caller === 'player1' && <span className={styles.callerTag}>CALLER</span>}
          </div>

          <span className={styles.tossVs}>VS</span>

          <div
            className={`${styles.tossPlayerBadge} ${styles.tossPlayer2} ${
              caller === 'player2' ? styles.tossPlayerCaller : ''
            }`}
            onClick={() => handleCallerChange('player2')}
            title="Click to let Player 2 call"
          >
            <span className={styles.playerDot} style={{ background: 'var(--color-player2)' }} />
            <span className={styles.tossPlayerName}>{p2Name}</span>
            {caller === 'player2' && <span className={styles.callerTag}>CALLER</span>}
          </div>
        </div>

        {/* Toss Calling Prompt */}
        {!landedSide && !isFlipping && (
          <div className={styles.tossCallerPrompt}>
            <p className={styles.tossPromptText}>
              <strong>{callerName}</strong>, call the toss:
            </p>

            <div className={styles.tossChoiceRow}>
              <button
                type="button"
                className={`${styles.tossChoiceBtn} ${
                  callChoice === 'HEADS' ? styles.tossChoiceBtnActive : ''
                }`}
                onClick={() => handleCallChoice('HEADS')}
                aria-pressed={callChoice === 'HEADS'}
              >
                <span className={styles.choiceIcon}>👑</span>
                <div className={styles.choiceDetails}>
                  <span className={styles.choiceTitle}>HEADS</span>
                  <span className={styles.choiceHindi}>चित (Chitra)</span>
                </div>
              </button>

              <button
                type="button"
                className={`${styles.tossChoiceBtn} ${
                  callChoice === 'TAILS' ? styles.tossChoiceBtnActive : ''
                }`}
                onClick={() => handleCallChoice('TAILS')}
                aria-pressed={callChoice === 'TAILS'}
              >
                <span className={styles.choiceIcon}>₹</span>
                <div className={styles.choiceDetails}>
                  <span className={styles.choiceTitle}>TAILS</span>
                  <span className={styles.choiceHindi}>पट (Pat / 1₹)</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* 3D Interactive Coin Stage */}
        <div className={styles.coinStage}>
          <div className={styles.coinPerspective}>
            <div
              className={`${styles.coin3D} ${isFlipping ? styles.coinFlipping : ''}`}
              style={{
                transform: `rotateY(${rotationY}deg)`,
              }}
            >
              {/* Heads Face */}
              <div className={`${styles.coinFace} ${styles.coinHeadsFace}`}>
                <div className={styles.coinInnerRing}>
                  <div className={styles.coinEmblem}>
                    <svg viewBox="0 0 100 100" className={styles.coinSvg}>
                      {/* Lion Crest / Emblem Silhouette */}
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#966d12" strokeWidth="2" strokeDasharray="3,3" />
                      <path
                        d="M50 16 L54 26 L65 27 L57 35 L59 46 L50 40 L41 46 L43 35 L35 27 L46 26 Z"
                        fill="#8a6108"
                      />
                      <rect x="42" y="48" width="16" height="14" rx="2" fill="#7a5204" />
                      <path d="M36 64 L64 64 L60 74 L40 74 Z" fill="#8a6108" />
                      <circle cx="50" cy="80" r="4" fill="#966d12" />
                    </svg>
                  </div>
                  <span className={styles.coinTextTop}>CHITRA STRIKE</span>
                  <span className={styles.coinTextBottom}>चित • HEADS</span>
                </div>
              </div>

              {/* Tails Face */}
              <div className={`${styles.coinFace} ${styles.coinTailsFace}`}>
                <div className={styles.coinInnerRing}>
                  <div className={styles.coinEmblem}>
                    <span className={styles.rupeeSymbol}>₹</span>
                    <span className={styles.rupeeOne}>1</span>
                  </div>
                  <span className={styles.coinTextTop}>BHARAT • 2026</span>
                  <span className={styles.coinTextBottom}>पट • TAILS</span>
                </div>
              </div>
            </div>

            {/* Dynamic Shadow on Table */}
            <div
              className={`${styles.coinShadow} ${isFlipping ? styles.shadowFlipping : ''}`}
            />
          </div>

          {/* Action Button: Flip */}
          {!landedSide && (
            <div className={styles.tossActionWrap}>
              <GameButton
                variant="primary"
                size="lg"
                onClick={handleFlip}
                disabled={isFlipping}
                className={styles.flipButton}
              >
                {isFlipping ? 'Flipping Coin...' : '🪙 Flip Coin'}
              </GameButton>
            </div>
          )}
        </div>

        {/* Result Announcement & Strategy Choice */}
        {landedSide && winner && (
          <div className={`${styles.tossResultCard} screen-enter`}>
            <div className={styles.resultBadge}>
              {landedSide === 'HEADS' ? '👑 It landed on HEADS (चित)!' : '🪙 It landed on TAILS (पट)!'}
            </div>

            <h2 className={styles.tossWinnerTitle}>
              🎉 {winnerName} won the toss!
            </h2>
            <p className={styles.tossWinnerSub}>
              {callerName} called {callChoice} & the coin showed {landedSide}.
            </p>

            {/* Strike Choice Selection */}
            <div className={styles.strikeChoiceContainer}>
              <span className={styles.strikeChoiceLabel}>
                {winnerName}&apos;s Decision:
              </span>
              <div className={styles.strikeChoiceGroup}>
                <button
                  type="button"
                  className={`${styles.strikeBtn} ${
                    strikeChoice === 'FIRST' ? styles.strikeBtnActive : ''
                  }`}
                  onClick={() => {
                    audioManager.playClick();
                    setStrikeChoice('FIRST');
                  }}
                >
                  🎯 Strike First ({winnerName})
                </button>
                <button
                  type="button"
                  className={`${styles.strikeBtn} ${
                    strikeChoice === 'SECOND' ? styles.strikeBtnActive : ''
                  }`}
                  onClick={() => {
                    audioManager.playClick();
                    setStrikeChoice('SECOND');
                  }}
                >
                  🛡️ Strike Second ({loserName} First)
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.tossCompletedActions}>
              <GameButton
                variant="primary"
                size="lg"
                onClick={handleStartMatch}
                className={styles.startMatchBtn}
              >
                Start Match 🚀
              </GameButton>
              <GameButton
                variant="secondary"
                size="md"
                onClick={handleReToss}
                className={styles.reTossBtn}
              >
                Flip Again 🔄
              </GameButton>
            </div>
          </div>
        )}
      </div>

      {/* Back to Setup Button */}
      <div className={styles.tossFooter}>
        <button
          type="button"
          className={styles.tossBackBtn}
          onClick={() => {
            audioManager.playClick();
            onBack();
          }}
          disabled={isFlipping}
        >
          ← Back to Match Setup
        </button>
      </div>
    </div>
  );
};

export default TossScreen;
