import React, { useState } from 'react';
import { BOOKS } from '../data/books';
import { PlayerSetup } from '../components/PlayerSetup';
import { BookCard } from '../components/BookCard';
import { RaceSelector } from '../components/RaceSelector';
import { GameButton } from '../components/GameButton';
import { audioManager } from '../game/AudioManager';
import styles from '../styles/screens.module.css';

interface GameConfig {
  player1Name: string;
  player2Name: string;
  bookId: string;
  raceTarget: number;
}

interface SetupScreenProps {
  initialConfig: GameConfig;
  onStart: (config: GameConfig) => void;
}

const RACE_OPTIONS = [5, 10, 15, 20, 25, 30, 40, 50];

export const SetupScreen: React.FC<SetupScreenProps> = ({ initialConfig, onStart }) => {
  const [p1Name, setP1Name] = useState(
    initialConfig.player1Name === 'Player 1' ? '' : initialConfig.player1Name
  );
  const [p2Name, setP2Name] = useState(
    initialConfig.player2Name === 'Player 2' ? '' : initialConfig.player2Name
  );
  const [selectedBook, setSelectedBook] = useState(initialConfig.bookId);
  const [raceTarget, setRaceTarget] = useState(initialConfig.raceTarget);

  const handleBookSelect = (bookId: string) => {
    audioManager.playClick();
    setSelectedBook(bookId);
  };

  const handleTargetSelect = (target: number) => {
    audioManager.playClick();
    setRaceTarget(target);
  };

  const handleStart = () => {
    audioManager.playClick();
    onStart({
      player1Name: p1Name.trim() || 'Player 1',
      player2Name: p2Name.trim() || 'Player 2',
      bookId: selectedBook,
      raceTarget,
    });
  };

  return (
    <div className={`${styles.setup} screen-enter`}>
      <h1 className={styles.setupTitle}>Game Setup</h1>

      {/* Player Names */}
      <div className={styles.setupSection}>
        <h2 className={styles.setupSectionTitle}>Players</h2>
        <PlayerSetup
          player1Name={p1Name}
          player2Name={p2Name}
          onPlayer1NameChange={setP1Name}
          onPlayer2NameChange={setP2Name}
        />
      </div>

      {/* Book Selection */}
      <div className={styles.setupSection}>
        <h2 className={styles.setupSectionTitle}>Choose Textbook</h2>
        <div className={styles.bookGrid}>
          {BOOKS.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isSelected={selectedBook === book.id}
              onSelect={handleBookSelect}
            />
          ))}
        </div>
      </div>

      {/* Race Target */}
      <div className={styles.setupSection}>
        <h2 className={styles.setupSectionTitle}>Race To (Pages)</h2>
        <RaceSelector
          options={RACE_OPTIONS}
          selectedTarget={raceTarget}
          onSelectTarget={handleTargetSelect}
        />
      </div>

      {/* Start Button */}
      <GameButton
        variant="primary"
        size="lg"
        onClick={handleStart}
        aria-label="Proceed to Coin Toss"
        className={styles.startButton}
      >
        Proceed to Coin Toss 🪙
      </GameButton>
    </div>
  );
};

export default SetupScreen;
