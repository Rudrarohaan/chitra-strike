import React from 'react';
import { GameButton } from '../components/GameButton';
import { audioManager } from '../game/AudioManager';
import styles from '../styles/screens.module.css';

interface LandingScreenProps {
  onPlay: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onPlay }) => {
  const handlePlayClick = () => {
    audioManager.playClick();
    onPlay();
  };

  return (
    <div className={`${styles.landing} screen-enter`}>
      <div className={styles.landingIcons} aria-hidden="true">
        <span role="img" aria-label="notebook">📖</span>
        <span role="img" aria-label="pencil">✏️</span>
        <span role="img" aria-label="sharpener">📐</span>
        <span role="img" aria-label="bullseye">🎯</span>
      </div>

      <h1 className={styles.landingTitle}>
        Chitra<br />Strike
      </h1>

      <p className={styles.landingSubtitle}>
        The classic textbook sharpener-flicking game. Where every illustration is your target.
      </p>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '36px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span style={{ padding: '6px 14px', borderRadius: '20px', background: 'var(--color-paper)', border: '1px solid var(--color-ink-lighter)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-ink-light)', boxShadow: 'var(--shadow-sm)' }}>
          📚 5 School Textbooks
        </span>
        <span style={{ padding: '6px 14px', borderRadius: '20px', background: 'var(--color-paper)', border: '1px solid var(--color-ink-lighter)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-ink-light)', boxShadow: 'var(--shadow-sm)' }}>
          👥 2-Player Turn Based
        </span>
        <span style={{ padding: '6px 14px', borderRadius: '20px', background: 'var(--color-paper)', border: '1px solid var(--color-ink-lighter)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-ink-light)', boxShadow: 'var(--shadow-sm)' }}>
          ⚡ Realistic Physics
        </span>
      </div>

      <GameButton
        variant="primary"
        size="lg"
        onClick={handlePlayClick}
        aria-label="Start playing Chitra Strike"
      >
        Play Game
      </GameButton>
    </div>
  );
};

export default LandingScreen;
