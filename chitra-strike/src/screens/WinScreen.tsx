import React from 'react';
import { Player } from '../types/game';
import { GameButton } from '../components/GameButton';
import { audioManager } from '../game/AudioManager';
import styles from '../styles/screens.module.css';

interface WinScreenProps {
  winner: Player;
  loser: Player;
  raceTarget: number;
  onPlayAgain: () => void;
  onChangeBook: () => void;
  onMainMenu: () => void;
}

export const WinScreen: React.FC<WinScreenProps> = ({
  winner,
  loser,
  raceTarget,
  onPlayAgain,
  onChangeBook,
  onMainMenu,
}) => {
  const accuracy =
    winner.shotsTaken > 0
      ? Math.round((winner.hits / winner.shotsTaken) * 100)
      : 0;

  const handleAction = (cb: () => void) => {
    audioManager.playClick();
    cb();
  };

  return (
    <div className={`${styles.win} screen-enter`}>
      <div className={styles.winTrophy} role="img" aria-label="Trophy">
        🏆
      </div>
      <h1 className={styles.winTitle}>Victory!</h1>
      <p className={styles.winnerName}>{winner.name} Wins the Match</p>

      <div className={styles.winStats}>
        <span className={styles.winStatLabel}>Final Page</span>
        <span className={styles.winStatValue}>
          {winner.currentPage} / {raceTarget}
        </span>

        <span className={styles.winStatLabel}>Strikes (Hits)</span>
        <span className={styles.winStatValue} style={{ color: 'var(--color-success)' }}>
          {winner.hits}
        </span>

        <span className={styles.winStatLabel}>Misses</span>
        <span className={styles.winStatValue} style={{ color: 'var(--color-accent)' }}>
          {winner.misses}
        </span>

        <span className={styles.winStatLabel}>Strike Accuracy</span>
        <span className={styles.winStatValue}>{accuracy}%</span>

        <span className={styles.winStatLabel}>Total Shots</span>
        <span className={styles.winStatValue}>{winner.shotsTaken}</span>

        <span className={styles.winStatLabel}>Runner Up</span>
        <span className={styles.winStatValue}>
          {loser.name} (Page {loser.currentPage})
        </span>
      </div>

      <div className={styles.winActions}>
        <GameButton
          variant="primary"
          size="md"
          onClick={() => handleAction(onPlayAgain)}
          aria-label="Rematch"
        >
          Rematch (Play Again)
        </GameButton>
        <GameButton
          variant="secondary"
          size="md"
          onClick={() => handleAction(onChangeBook)}
          aria-label="Change Textbook"
        >
          Change Textbook
        </GameButton>
        <GameButton
          variant="secondary"
          size="md"
          onClick={() => handleAction(onMainMenu)}
          aria-label="Main Menu"
        >
          Main Menu
        </GameButton>
      </div>
    </div>
  );
};

export default WinScreen;
