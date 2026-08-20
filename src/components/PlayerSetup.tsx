import React from 'react';
import styles from '../styles/screens.module.css';

export interface PlayerSetupProps {
  player1Name: string;
  player2Name: string;
  onPlayer1NameChange: (name: string) => void;
  onPlayer2NameChange: (name: string) => void;
}

export const PlayerSetup: React.FC<PlayerSetupProps> = ({
  player1Name,
  player2Name,
  onPlayer1NameChange,
  onPlayer2NameChange,
}) => {
  return (
    <div className={styles.playerInputGroup}>
      <label htmlFor="p1-input" className={`${styles.playerLabel} ${styles.player1}`}>
        Player 1 (Blue)
      </label>
      <input
        id="p1-input"
        className={styles.playerInput}
        type="text"
        placeholder="Enter name (e.g. Player 1)"
        value={player1Name}
        onChange={(e) => onPlayer1NameChange(e.target.value)}
        maxLength={20}
        aria-label="Player 1 name"
      />

      <span className={styles.vsText} aria-hidden="true">VS</span>

      <label htmlFor="p2-input" className={`${styles.playerLabel} ${styles.player2}`}>
        Player 2 (Red)
      </label>
      <input
        id="p2-input"
        className={styles.playerInput}
        type="text"
        placeholder="Enter name (e.g. Player 2)"
        value={player2Name}
        onChange={(e) => onPlayer2NameChange(e.target.value)}
        maxLength={20}
        aria-label="Player 2 name"
      />
    </div>
  );
};

export default PlayerSetup;
