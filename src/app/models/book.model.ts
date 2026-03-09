export interface BaseEntity {
  id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Book extends BaseEntity {
  title: string;
  author: string;
  genre: string;
  isbn?: string;
  publishedYear?: number;
  description?: string;
  isAvailable: boolean;
  borrowDate?: Date | string;
  dueDate?: Date | string;
  memberId?: string;
  coverImage?: string;
}

export type BookGenre =
  | 'Classic'
  | 'Dystopian'
  | 'Fantasy'
  | 'Romance'
  | 'Science Fiction'
  | 'Mystery'
  | 'Thriller'
  | 'Non-Fiction';

export const BOOK_GENRES: BookGenre[] = [
  'Classic',
  'Dystopian',
  'Fantasy',
  'Romance',
  'Science Fiction',
  'Mystery',
  'Thriller',
  'Non-Fiction',
];
