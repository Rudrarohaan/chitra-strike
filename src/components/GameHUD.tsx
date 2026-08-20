import React from 'react';
import { Player, PlayerId } from '../types/game';
import styles from '../styles/screens.module.css';

export interface GameHUDProps {
  players: { player1: Player; player2: Player };
  activePlayer: PlayerId;
  raceTarget: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  debugMode?: boolean;
  onToggleDebug?: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  players,
  activePlayer,
  raceTarget,
  soundEnabled,
  onToggleSound,
  debugMode,
  onToggleDebug,
}) => {
  const p1Progress = Math.min(100, Math.max(0, (players.player1.currentPage / raceTarget) * 100));
  const p2Progress = Math.min(100, Math.max(0, (players.player2.currentPage / raceTarget) * 100));

  return (
    <div className={styles.gameHud} role="region" aria-label="Game Status Bar">
      {/* Player 1 Info */}
      <div className={styles.hudPlayer}>
        <span
          className={`${styles.hudPlayerName} ${
            activePlayer === 'player1' ? styles.active : ''
          }`}
          style={{ color: activePlayer === 'player1' ? 'var(--color-player1)' : undefined }}
        >
          {players.player1.name} {activePlayer === 'player1' ? '🎯' : ''}
        </span>
        <span className={styles.hudPlayerPage}>
          Page {players.player1.currentPage} / {raceTarget}
        </span>
        <div
          className={styles.hudProgress}
          role="progressbar"
          aria-valuenow={players.player1.currentPage}
          aria-valuemin={1}
          aria-valuemax={raceTarget}
        >
          <div
            className={styles.hudProgressFill}
            style={{
              width: `${p1Progress}%`,
              backgroundColor: 'var(--color-player1)',
            }}
          />
        </div>
      </div>

      {/* Center Controls */}
      <div className={styles.hudCenter}>
        <button
          onClick={onToggleSound}
          type="button"
          style={{
            minWidth: '36px',
            minHeight: '36px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            opacity: soundEnabled ? 1 : 0.4,
            transition: 'opacity 150ms ease, transform 150ms ease',
            touchAction: 'manipulation',
            padding: '4px',
          }}
          aria-label={soundEnabled ? 'Mute sound (M)' : 'Unmute sound (M)'}
          title={soundEnabled ? 'Mute sound (M)' : 'Unmute sound (M)'}
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
        {onToggleDebug && (
          <button
            onClick={onToggleDebug}
            type="button"
            style={{
              marginLeft: 4,
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '3px 6px',
              minHeight: '28px',
              borderRadius: '4px',
              border: '1px solid var(--color-ink-lighter)',
              background: debugMode ? 'var(--color-ink)' : 'transparent',
              color: debugMode ? '#00ff00' : 'var(--color-ink-light)',
              cursor: 'pointer',
              touchAction: 'manipulation',
            }}
            aria-label="Toggle Debug Overlay (D)"
            title="Toggle Debug Overlay (D)"
          >
            DBG
          </button>
        )}
      </div>

      {/* Player 2 Info */}
      <div className={`${styles.hudPlayer} ${styles.right}`}>
        <span
          className={`${styles.hudPlayerName} ${
            activePlayer === 'player2' ? styles.active : ''
          }`}
          style={{ color: activePlayer === 'player2' ? 'var(--color-player2)' : undefined }}
        >
          {activePlayer === 'player2' ? '🎯 ' : ''}{players.player2.name}
        </span>
        <span className={styles.hudPlayerPage}>
          Page {players.player2.currentPage} / {raceTarget}
        </span>
        <div
          className={styles.hudProgress}
          role="progressbar"
          aria-valuenow={players.player2.currentPage}
          aria-valuemin={1}
          aria-valuemax={raceTarget}
        >
          <div
            className={styles.hudProgressFill}
            style={{
              width: `${p2Progress}%`,
              backgroundColor: 'var(--color-player2)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default GameHUD;
