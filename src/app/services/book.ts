import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, of, map } from 'rxjs';
import { Book } from '../models/book.model';

export interface PaginatedResult<T> {
  data: T[];
  totalCount: number;
}

@Injectable({
  providedIn: 'root',
})
export class BookService {
  private apiUrl = '/api/books';
  private booksSubject = new BehaviorSubject<Book[]>([]);

  constructor(private http: HttpClient) {
    this.loadBooks();
  }

  private loadBooks(): void {
    this.http
      .get<Book[]>(this.apiUrl)
      .pipe(catchError(() => of(this.getFallbackBooks())))
      .subscribe((books) => this.booksSubject.next(books));
  }

  getBooks(): Observable<Book[]> {
    return this.booksSubject.asObservable();
  }

  /**
   * Fetch books from the server with pagination.
   * json-server returns total count in the X-Total-Count header.
   */
  getBooksPaginated(page: number, limit: number): Observable<PaginatedResult<Book>> {
    return this.http
      .get<Book[]>(`${this.apiUrl}?_page=${page}&_limit=${limit}`, { observe: 'response' })
      .pipe(
        map((response: HttpResponse<Book[]>) => {
          const totalCount = parseInt(response.headers.get('X-Total-Count') || '0', 10);
          return {
            data: response.body || [],
            totalCount,
          };
        }),
        catchError(() => {
          // Fallback to client-side pagination from cached data
          const allBooks = this.booksSubject.value;
          const start = (page - 1) * limit;
          return of({
            data: allBooks.slice(start, start + limit),
            totalCount: allBooks.length,
          });
        })
      );
  }

  getBookById(id: string): Observable<Book | undefined> {
    return this.booksSubject.pipe(map((books) => books.find((b) => b.id === id)));
  }

  getBorrowedBooks(): Observable<Book[]> {
    return this.booksSubject.pipe(map((books) => books.filter((b) => !b.isAvailable)));
  }

  addBook(book: Book): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book).pipe(
      tap((newBook) => {
        const current = this.booksSubject.value;
        this.booksSubject.next([...current, newBook]);
      }),
      catchError(() => {
        const current = this.booksSubject.value;
        this.booksSubject.next([...current, book]);
        return of(book);
      })
    );
  }

  updateBook(book: Book): Observable<Book> {
    return this.http.put<Book>(`${this.apiUrl}/${book.id}`, book).pipe(
      tap((updatedBook) => {
        const current = this.booksSubject.value;
        const index = current.findIndex((b) => b.id === updatedBook.id);
        if (index !== -1) {
          current[index] = updatedBook;
          this.booksSubject.next([...current]);
        }
      }),
      catchError(() => {
        const current = this.booksSubject.value;
        const index = current.findIndex((b) => b.id === book.id);
        if (index !== -1) {
          current[index] = book;
          this.booksSubject.next([...current]);
        }
        return of(book);
      })
    );
  }

  deleteBook(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const current = this.booksSubject.value.filter((b) => b.id !== id);
        this.booksSubject.next(current);
      }),
      catchError((error) => {
        // HTTP failed — do NOT update local state
        throw error;
      })
    );
  }

  borrowBook(bookId: string, memberId: string): Observable<boolean> {
    const books = [...this.booksSubject.value];
    const bookIndex = books.findIndex((b) => b.id === bookId);
    if (bookIndex === -1 || !books[bookIndex].isAvailable) {
      return of(false);
    }

    const updatedBook: Book = {
      ...books[bookIndex],
      isAvailable: false,
      memberId: memberId,
      borrowDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    };

    return this.http.put<Book>(`${this.apiUrl}/${bookId}`, updatedBook).pipe(
      map(() => {
        books[bookIndex] = updatedBook;
        this.booksSubject.next(books);
        return true;
      }),
      catchError(() => {
        // HTTP failed — do NOT update local state, report failure
        return of(false);
      })
    );
  }

  returnBook(bookId: string): Observable<boolean> {
    const books = [...this.booksSubject.value];
    const bookIndex = books.findIndex((b) => b.id === bookId);
    if (bookIndex === -1 || books[bookIndex].isAvailable) {
      return of(false);
    }

    const updatedBook: Book = {
      ...books[bookIndex],
      isAvailable: true,
      memberId: undefined,
      borrowDate: undefined,
      dueDate: undefined,
    };

    return this.http.put<Book>(`${this.apiUrl}/${bookId}`, updatedBook).pipe(
      map(() => {
        books[bookIndex] = updatedBook;
        this.booksSubject.next(books);
        return true;
      }),
      catchError(() => {
        // HTTP failed — do NOT update local state, report failure
        return of(false);
      })
    );
  }

  private getFallbackBooks(): Book[] {
    return [
      {
        id: '1',
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        genre: 'Classic',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg',
        isbn: '978-0743273565',
        publishedYear: 1925,
        description:
          'A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.',
      },
      {
        id: '2',
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        genre: 'Classic',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
        isbn: '978-0061120084',
        publishedYear: 1960,
        description:
          'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.',
      },
      {
        id: '3',
        title: '1984',
        author: 'George Orwell',
        genre: 'Dystopian',
        isAvailable: false,
        memberId: '101',
        borrowDate: '2026-02-10T00:00:00.000Z',
        dueDate: '2026-02-24T00:00:00.000Z',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
        isbn: '978-0451524935',
        publishedYear: 1949,
        description: 'A dystopian novel set in a totalitarian society ruled by Big Brother.',
      },
      {
        id: '4',
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
        isbn: '978-0547928227',
        publishedYear: 1937,
        description:
          'Bilbo Baggins is a hobbit who enjoys a comfortable life, until the wizard Gandalf shows up.',
      },
      {
        id: '5',
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        genre: 'Romance',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg',
        isbn: '978-0141439518',
        publishedYear: 1813,
        description:
          'A romantic novel of manners that satirizes issues of marriage, morality, and misconceptions.',
      },
      {
        id: '6',
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        genre: 'Classic',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780316769488-L.jpg',
        isbn: '978-0316769488',
        publishedYear: 1951,
        description:
          "The story of Holden Caulfield's experiences in New York City after being expelled from prep school.",
      },
      {
        id: '7',
        title: 'Brave New World',
        author: 'Aldous Huxley',
        genre: 'Dystopian',
        isAvailable: false,
        memberId: '102',
        borrowDate: '2026-02-01T00:00:00.000Z',
        dueDate: '2026-02-15T00:00:00.000Z',
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg',
        isbn: '978-0060850524',
        publishedYear: 1932,
        description:
          'A dystopian novel set in a futuristic World State of genetically modified citizens.',
      },
      {
        id: '8',
        title: "Harry Potter and the Sorcerer's Stone",
        author: 'J.K. Rowling',
        genre: 'Fantasy',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg',
        isbn: '978-0590353427',
        publishedYear: 1997,
        description: 'Harry Potter discovers he is a wizard on his eleventh birthday.',
      },
      {
        id: '9',
        title: 'The Lord of the Rings',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780618640157-L.jpg',
        isbn: '978-0618640157',
        publishedYear: 1954,
        description: 'An epic high-fantasy novel about the quest to destroy the One Ring.',
      },
      {
        id: '10',
        title: 'Jane Eyre',
        author: 'Charlotte Bronte',
        genre: 'Romance',
        isAvailable: true,
        coverImage: 'https://covers.openlibrary.org/b/isbn/9780141441146-L.jpg',
        isbn: '978-0141441146',
        publishedYear: 1847,
        description:
          "The story of a young woman's growth to adulthood and her love for Mr. Rochester.",
      },
    ];
  }
}
