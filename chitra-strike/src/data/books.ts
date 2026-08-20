import { Book } from '../types/book';

export const BOOKS: Book[] = [
  {
    id: 'science',
    name: 'Science',
    pdfPath: '/books/science.pdf',
    coverColor: '#4CAF50',
    coverEmoji: '🔬',
    pageCount: 50,
  },
  {
    id: 'evs',
    name: 'EVS',
    pdfPath: '/books/evs.pdf',
    coverColor: '#2196F3',
    coverEmoji: '🌍',
    pageCount: 50,
  },
  {
    id: 'maths',
    name: 'Maths',
    pdfPath: '/books/maths.pdf',
    coverColor: '#FF9800',
    coverEmoji: '📐',
    pageCount: 50,
  },
  {
    id: 'hindi',
    name: 'Hindi',
    pdfPath: '/books/hindi.pdf',
    coverColor: '#E91E63',
    coverEmoji: '📖',
    pageCount: 50,
  },
  {
    id: 'english',
    name: 'English',
    pdfPath: '/books/english.pdf',
    coverColor: '#9C27B0',
    coverEmoji: '📚',
    pageCount: 50,
  },
];

export function getBook(id: string): Book | undefined {
  return BOOKS.find((b) => b.id === id);
}

export function getBookIds(): string[] {
  return BOOKS.map((b) => b.id);
}
