import React from 'react';
import { PlayerId } from '../types/game';
import styles from '../styles/screens.module.css';

export interface TurnIndicatorProps {
  text: string;
  subtext?: string;
  activePlayer?: PlayerId;
}

export const TurnIndicator: React.FC<TurnIndicatorProps> = ({
  text,
  subtext,
  activePlayer,
}) => {
  const playerColor =
    activePlayer === 'player1'
      ? 'var(--color-player1)'
      : activePlayer === 'player2'
      ? 'var(--color-player2)'
      : 'var(--color-ink)';

  return (
    <div className={styles.turnIndicator} role="status" aria-live="polite">
      <span className={styles.turnText} style={{ color: playerColor }}>
        {text}
      </span>
      {subtext && (
        <span
          style={{
            display: 'block',
            fontSize: '0.8rem',
            color: 'var(--color-ink-light)',
            marginTop: '2px',
          }}
        >
          {subtext}
        </span>
      )}
    </div>
  );
};

export default TurnIndicator;
