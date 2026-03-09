import { BookFilterPipe } from './book-filter.pipe';
import { Book } from '../models/book.model';

describe('BookFilterPipe', () => {
  let pipe: BookFilterPipe;

  const mockBooks: Book[] = [
    { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Classic', isAvailable: true },
    { id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Classic', isAvailable: true },
    { id: '3', title: '1984', author: 'George Orwell', genre: 'Dystopian', isAvailable: false, memberId: '101' },
    { id: '4', title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', isAvailable: true },
    { id: '5', title: 'Brave New World', author: 'Aldous Huxley', genre: 'Dystopian', isAvailable: false, memberId: '102' },
  ];

  beforeEach(() => {
    pipe = new BookFilterPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return all books when filter value is empty', () => {
    const result = pipe.transform(mockBooks, 'genre', '');
    expect(result.length).toBe(5);
  });

  it('should return all books when filter value is "all"', () => {
    const result = pipe.transform(mockBooks, 'genre', 'all');
    expect(result.length).toBe(5);
  });

  it('should return empty array when books is null', () => {
    const result = pipe.transform(null, 'genre', 'Classic');
    expect(result).toEqual([]);
  });

  // Genre filtering
  it('should filter by genre (Classic)', () => {
    const result = pipe.transform(mockBooks, 'genre', 'Classic');
    expect(result.length).toBe(2);
    expect(result.every((b) => b.genre === 'Classic')).toBe(true);
  });

  it('should filter by genre case-insensitively', () => {
    const result = pipe.transform(mockBooks, 'genre', 'dystopian');
    expect(result.length).toBe(2);
  });

  it('should return empty for non-matching genre', () => {
    const result = pipe.transform(mockBooks, 'genre', 'Romance');
    expect(result.length).toBe(0);
  });

  // Author filtering
  it('should filter by author (partial match)', () => {
    const result = pipe.transform(mockBooks, 'author', 'Tolkien');
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('The Hobbit');
  });

  it('should filter by author case-insensitively', () => {
    const result = pipe.transform(mockBooks, 'author', 'orwell');
    expect(result.length).toBe(1);
  });

  // Title filtering
  it('should filter by title (partial match)', () => {
    const result = pipe.transform(mockBooks, 'title', 'great');
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('The Great Gatsby');
  });

  it('should filter by title with "the" matching multiple', () => {
    const result = pipe.transform(mockBooks, 'title', 'The');
    expect(result.length).toBe(2); // The Great Gatsby, The Hobbit
  });

  // Availability filtering
  it('should filter by availability (available)', () => {
    const result = pipe.transform(mockBooks, 'availability', 'available');
    expect(result.length).toBe(3);
    expect(result.every((b) => b.isAvailable)).toBe(true);
  });

  it('should filter by availability (borrowed)', () => {
    const result = pipe.transform(mockBooks, 'availability', 'borrowed');
    expect(result.length).toBe(2);
    expect(result.every((b) => !b.isAvailable)).toBe(true);
  });

  it('should return all for unknown availability value', () => {
    const result = pipe.transform(mockBooks, 'availability', 'unknown');
    expect(result.length).toBe(5);
  });

  // Unknown filter type
  it('should return all books for unknown filter type', () => {
    const result = pipe.transform(mockBooks, 'unknown', 'something');
    expect(result.length).toBe(5);
  });
});
