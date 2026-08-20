export interface Book {
  id: string;
  name: string;
  pdfPath: string;
  coverColor: string;
  coverEmoji: string;
  pageCount: number;
}

export interface BookRegistry {
  books: Book[];
  getBook: (id: string) => Book | undefined;
  getBookIds: () => string[];
}
