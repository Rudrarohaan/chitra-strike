import React from 'react';
import styles from '../styles/screens.module.css';

export interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const GameButton: React.FC<GameButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const getButtonClass = () => {
    if (variant === 'secondary') {
      return `${styles.winButton} ${styles.winButtonSecondary}`;
    }
    return styles.playButton;
  };

  const sizeStyle: React.CSSProperties = {
    padding: size === 'sm' ? '8px 16px' : size === 'lg' ? '16px 36px' : undefined,
    fontSize: size === 'sm' ? '0.9rem' : size === 'lg' ? '1.4rem' : undefined,
  };

  return (
    <button
      className={`${getButtonClass()} ${className}`}
      style={sizeStyle}
      {...props}
    >
      {children}
    </button>
  );
};

export default GameButton;
