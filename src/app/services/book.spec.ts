import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { BookService } from './book';
import { Book } from '../models/book.model';

describe('BookService', () => {
  let service: BookService;
  let httpMock: HttpTestingController;

  const mockBooks: Book[] = [
    {
      id: '1',
      title: 'Test Book 1',
      author: 'Author 1',
      genre: 'Classic',
      isAvailable: true,
      isbn: '978-0000000001',
    },
    {
      id: '2',
      title: 'Test Book 2',
      author: 'Author 2',
      genre: 'Fantasy',
      isAvailable: false,
      memberId: '101',
      borrowDate: '2026-02-10T00:00:00.000Z',
      dueDate: '2026-02-24T00:00:00.000Z',
    },
    {
      id: '3',
      title: 'Test Book 3',
      author: 'Author 3',
      genre: 'Romance',
      isAvailable: true,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(BookService);

    // Handle the initial loadBooks() call from constructor
    const req = httpMock.expectOne('/api/books');
    req.flush(mockBooks);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load books from API on creation', async () => {
    const books = await firstValueFrom(service.getBooks());
    expect(books.length).toBe(3);
    expect(books[0].title).toBe('Test Book 1');
  });

  it('should get a book by id', async () => {
    const book = await firstValueFrom(service.getBookById('2'));
    expect(book).toBeDefined();
    expect(book!.title).toBe('Test Book 2');
    expect(book!.isAvailable).toBe(false);
  });

  it('should return undefined for non-existent book id', async () => {
    const book = await firstValueFrom(service.getBookById('999'));
    expect(book).toBeUndefined();
  });

  it('should get borrowed books only', async () => {
    const books = await firstValueFrom(service.getBorrowedBooks());
    expect(books.length).toBe(1);
    expect(books[0].id).toBe('2');
    expect(books[0].isAvailable).toBe(false);
  });

  it('should add a book via API and update local state', async () => {
    const newBook: Book = {
      id: '4',
      title: 'New Book',
      author: 'New Author',
      genre: 'Mystery',
      isAvailable: true,
    };

    const addPromise = firstValueFrom(service.addBook(newBook));
    const req = httpMock.expectOne('/api/books');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.title).toBe('New Book');
    req.flush(newBook);

    const result = await addPromise;
    expect(result.title).toBe('New Book');

    const books = await firstValueFrom(service.getBooks());
    expect(books.length).toBe(4);
  });

  it('should add book to local state even on API failure', async () => {
    const newBook: Book = {
      id: '4',
      title: 'Fallback Book',
      author: 'Author',
      genre: 'Classic',
      isAvailable: true,
    };

    const addPromise = firstValueFrom(service.addBook(newBook));
    const req = httpMock.expectOne('/api/books');
    req.error(new ProgressEvent('error'), { status: 500 });

    const result = await addPromise;
    expect(result.title).toBe('Fallback Book');

    const books = await firstValueFrom(service.getBooks());
    expect(books.length).toBe(4);
  });

  it('should borrow a book successfully', async () => {
    const borrowPromise = firstValueFrom(service.borrowBook('1', '101'));

    const req = httpMock.expectOne('/api/books/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.isAvailable).toBe(false);
    expect(req.request.body.memberId).toBe('101');
    req.flush(req.request.body);

    const success = await borrowPromise;
    expect(success).toBe(true);

    const book = await firstValueFrom(service.getBookById('1'));
    expect(book!.isAvailable).toBe(false);
    expect(book!.memberId).toBe('101');
  });

  it('should return false when borrowing an already borrowed book', async () => {
    const success = await firstValueFrom(service.borrowBook('2', '103'));
    expect(success).toBe(false);
  });

  it('should return false when borrowing a non-existent book', async () => {
    const success = await firstValueFrom(service.borrowBook('999', '101'));
    expect(success).toBe(false);
  });

  it('should return false on borrow HTTP failure without mutating state', async () => {
    const borrowPromise = firstValueFrom(service.borrowBook('1', '101'));

    const req = httpMock.expectOne('/api/books/1');
    req.error(new ProgressEvent('error'), { status: 500 });

    const success = await borrowPromise;
    expect(success).toBe(false);

    // Book should still be available since HTTP failed
    const book = await firstValueFrom(service.getBookById('1'));
    expect(book!.isAvailable).toBe(true);
  });

  it('should return a book successfully', async () => {
    const returnPromise = firstValueFrom(service.returnBook('2'));

    const req = httpMock.expectOne('/api/books/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.isAvailable).toBe(true);
    expect(req.request.body.memberId).toBeUndefined();
    req.flush(req.request.body);

    const success = await returnPromise;
    expect(success).toBe(true);

    const book = await firstValueFrom(service.getBookById('2'));
    expect(book!.isAvailable).toBe(true);
    expect(book!.memberId).toBeUndefined();
  });

  it('should return false when returning an available book', async () => {
    const success = await firstValueFrom(service.returnBook('1'));
    expect(success).toBe(false);
  });

  it('should delete a book via API', async () => {
    const deletePromise = firstValueFrom(service.deleteBook('1'));

    const req = httpMock.expectOne('/api/books/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    await deletePromise;

    const books = await firstValueFrom(service.getBooks());
    expect(books.length).toBe(2);
    expect(books.find((b) => b.id === '1')).toBeUndefined();
  });

  it('should use fallback books when API fails on initial load', async () => {
    // Create a fresh service instance to test fallback
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const freshHttpMock = TestBed.inject(HttpTestingController);
    const freshService = TestBed.inject(BookService);

    const req = freshHttpMock.expectOne('/api/books');
    req.error(new ProgressEvent('error'), { status: 0 });

    const books = await firstValueFrom(freshService.getBooks());
    expect(books.length).toBeGreaterThan(0);
    expect(books[0].title).toBe('The Great Gatsby');

    freshHttpMock.verify();
  });
});
