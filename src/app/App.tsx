import { useState, useCallback } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { ScreenState, Player, PlayerId } from '../types/game';
import LandingScreen from '../screens/LandingScreen';
import SetupScreen from '../screens/SetupScreen';
import TossScreen from '../screens/TossScreen';
import GameScreen from '../screens/GameScreen';
import WinScreen from '../screens/WinScreen';

interface GameConfig {
  player1Name: string;
  player2Name: string;
  bookId: string;
  raceTarget: number;
  startingPlayer?: PlayerId;
}

interface WinData {
  winner: Player;
  loser: Player;
}

function App() {
  const [screen, setScreen] = useState<ScreenState>('LANDING');
  const [gameConfig, setGameConfig] = useState<GameConfig>({
    player1Name: 'Player 1',
    player2Name: 'Player 2',
    bookId: 'science',
    raceTarget: 15,
    startingPlayer: 'player1',
  });
  const [winData, setWinData] = useState<WinData | null>(null);

  const handlePlay = useCallback(() => {
    setScreen('SETUP');
  }, []);

  const handleSetupComplete = useCallback(
    (config: GameConfig) => {
      setGameConfig(config);
      setScreen('TOSS');
    },
    []
  );

  const handleTossComplete = useCallback(
    (startingPlayer: PlayerId) => {
      setGameConfig((prev) => ({
        ...prev,
        startingPlayer,
      }));
      setScreen('GAME');
    },
    []
  );

  const handleBackToSetup = useCallback(() => {
    setScreen('SETUP');
  }, []);

  const handleWin = useCallback(
    (winner: Player, loser: Player) => {
      setWinData({ winner, loser });
      setScreen('WIN');
    },
    []
  );

  const handlePlayAgain = useCallback(() => {
    setScreen('TOSS');
  }, []);

  const handleChangeBook = useCallback(() => {
    setScreen('SETUP');
  }, []);

  const handleMainMenu = useCallback(() => {
    setScreen('LANDING');
  }, []);

  return (
    <div className="no-select" style={{ height: '100%', minHeight: '100dvh', width: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {screen === 'LANDING' && <LandingScreen onPlay={handlePlay} />}
      {screen === 'SETUP' && (
        <SetupScreen
          initialConfig={gameConfig}
          onStart={handleSetupComplete}
        />
      )}
      {screen === 'TOSS' && (
        <TossScreen
          config={gameConfig}
          onTossComplete={handleTossComplete}
          onBack={handleBackToSetup}
        />
      )}
      {screen === 'GAME' && (
        <GameScreen
          config={gameConfig}
          onWin={handleWin}
        />
      )}
      {screen === 'WIN' && winData && (
        <WinScreen
          winner={winData.winner}
          loser={winData.loser}
          raceTarget={gameConfig.raceTarget}
          onPlayAgain={handlePlayAgain}
          onChangeBook={handleChangeBook}
          onMainMenu={handleMainMenu}
        />
      )}
      <Analytics />
    </div>
  );
}

export default App;
