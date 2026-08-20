import { Book } from '../types/book';

const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : './').replace(/\/$/, '') + '/';

export const BOOKS: Book[] = [
  {
    id: 'science',
    name: 'Science',
    pdfPath: `${base}books/science.pdf`,
    coverColor: '#4CAF50',
    coverEmoji: '🔬',
    pageCount: 50,
  },
  {
    id: 'evs',
    name: 'EVS',
    pdfPath: `${base}books/evs.pdf`,
    coverColor: '#2196F3',
    coverEmoji: '🌍',
    pageCount: 50,
  },
  {
    id: 'maths',
    name: 'Maths',
    pdfPath: `${base}books/maths.pdf`,
    coverColor: '#FF9800',
    coverEmoji: '📐',
    pageCount: 50,
  },
  {
    id: 'hindi',
    name: 'Hindi',
    pdfPath: `${base}books/hindi.pdf`,
    coverColor: '#E91E63',
    coverEmoji: '📖',
    pageCount: 50,
  },
  {
    id: 'english',
    name: 'English',
    pdfPath: `${base}books/english.pdf`,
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
