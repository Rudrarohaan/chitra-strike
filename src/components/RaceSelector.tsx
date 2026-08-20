import React from 'react';
import styles from '../styles/screens.module.css';

export interface RaceSelectorProps {
  options?: number[];
  selectedTarget: number;
  onSelectTarget: (target: number) => void;
}

export const RaceSelector: React.FC<RaceSelectorProps> = ({
  options = [5, 10, 15, 20, 25, 30, 40, 50],
  selectedTarget,
  onSelectTarget,
}) => {
  return (
    <div className={styles.raceOptions} role="radiogroup" aria-label="Race target pages">
      {options.map((opt) => {
        const isSelected = selectedTarget === opt;
        return (
          <button
            key={opt}
            type="button"
            className={`${styles.raceOption} ${
              isSelected ? styles.raceOptionSelected : ''
            }`}
            onClick={() => onSelectTarget(opt)}
            aria-label={`Race to ${opt} pages`}
            aria-pressed={isSelected}
            role="radio"
            aria-checked={isSelected}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
};

export default RaceSelector;
