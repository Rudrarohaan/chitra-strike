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

      <div className={styles.landingBadges}>
        <span className={styles.landingBadge}>
          📚 5 School Textbooks
        </span>
        <span className={styles.landingBadge}>
          👥 2-Player Turn Based
        </span>
        <span className={styles.landingBadge}>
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
