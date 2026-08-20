import React from 'react';
import styles from '../styles/screens.module.css';

export interface PowerMeterProps {
  power: number; // 0 to 1
  visible?: boolean;
}

export const PowerMeter: React.FC<PowerMeterProps> = ({ power, visible = true }) => {
  if (!visible || power <= 0) return null;

  const percentage = Math.min(100, Math.round(power * 100));

  return (
    <div className={styles.powerMeter} role="meter" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Shot Power">
      <span className={styles.powerLabel}>
        POWER {percentage}%
      </span>
      <div className={styles.powerBar}>
        <div
          className={styles.powerFill}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default PowerMeter;
