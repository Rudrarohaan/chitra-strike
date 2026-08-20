import React from 'react';
import { Book } from '../types/book';
import styles from '../styles/screens.module.css';

export interface BookCardProps {
  book: Book;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isSelected,
  onSelect,
}) => {
  return (
    <button
      className={`${styles.bookCard} ${isSelected ? styles.bookCardSelected : ''}`}
      onClick={() => onSelect(book.id)}
      aria-label={`Select ${book.name} book`}
      aria-pressed={isSelected}
      type="button"
    >
      <div
        className={styles.bookCover}
        style={{ backgroundColor: book.coverColor }}
      >
        {isSelected && <span className={styles.bookCheckmark}>✓</span>}
        <span className={styles.bookEmoji} role="img" aria-hidden="true">
          {book.coverEmoji}
        </span>
      </div>
      <span className={styles.bookName}>{book.name}</span>
    </button>
  );
};

export default BookCard;
