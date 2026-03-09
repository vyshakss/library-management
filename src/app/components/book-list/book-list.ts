import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Book } from '../../models/book.model';
import { BookService, PaginatedResult } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { NotificationService } from '../../services/notification';
import { Transaction } from '../../models/transaction.model';
import { Observable, map, BehaviorSubject } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookFilterPipe } from '../../pipes/book-filter.pipe';
import { HighlightOverdueDirective } from '../../directives/highlight-overdue.directive';
import { HighlightPopularDirective } from '../../directives/highlight-popular.directive';
import { BOOK_GENRES, BookGenre } from '../../models/book.model';
import { BorrowBookComponent } from '../borrow-book/borrow-book';

@Component({
  selector: 'app-book-list',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatPaginatorModule,
    MatDialogModule,
    MatTooltipModule,
    RouterModule,
    BookFilterPipe,
    HighlightOverdueDirective,
    HighlightPopularDirective,
  ],
  templateUrl: './book-list.html',
  styleUrl: './book-list.css',
  standalone: true,
})
export class BookListComponent implements OnInit {
  books$!: Observable<Book[]>;
  isLoggedIn$!: Observable<boolean>;
  genres: BookGenre[] = BOOK_GENRES;

  // Mode: 'browse' or 'borrow'
  isBorrowMode = false;

  // Filter state
  selectedGenre = 'all';
  searchAuthor = '';
  searchTitle = '';
  selectedAvailability = 'all';

  // Sort state
  sortBy = 'title';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Pagination state
  pageSize = 6;
  pageIndex = 0;
  totalBooks = 0;

  // Server-side pagination state
  useServerPagination = true;
  serverBooks$ = new BehaviorSubject<Book[]>([]);

  // Popular books (books borrowed frequently)
  popularBookIds = ['1', '3', '8'];

  constructor(
    private bookService: BookService,
    private memberService: MemberService,
    private transactionService: TransactionService,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.books$ = this.bookService.getBooks();
    this.isLoggedIn$ = this.memberService.getIsLoggedIn().pipe(map((v) => v));
    this.isBorrowMode = this.route.snapshot.data['mode'] === 'borrow';
    if (this.isBorrowMode) {
      this.selectedAvailability = 'available';
      this.useServerPagination = false;
    }
    this.loadPage();
  }

  /** Returns true if any client-side filter is active */
  get hasActiveFilters(): boolean {
    return (
      this.selectedGenre !== 'all' ||
      this.searchAuthor !== '' ||
      this.searchTitle !== '' ||
      (this.selectedAvailability !== 'all' && !this.isBorrowMode)
    );
  }

  /** Load books from server (paginated) or fall back to client-side */
  loadPage(): void {
    if (this.hasActiveFilters || this.isBorrowMode) {
      // Filters are active — use client-side filtering from full list
      this.useServerPagination = false;
      return;
    }

    this.useServerPagination = true;
    // json-server pages are 1-indexed
    this.bookService
      .getBooksPaginated(this.pageIndex + 1, this.pageSize)
      .subscribe((result) => {
        this.serverBooks$.next(result.data);
        this.totalBooks = result.totalCount;
      });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadPage();
  }

  /** Called when filters change — switches to client-side mode */
  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadPage();
  }

  getPagedBooks(books: Book[]): Book[] {
    const sorted = this.sortBooks(books);
    if (this.useServerPagination) {
      // Server already paginated — just sort the page we got
      return this.sortBooks(this.serverBooks$.value);
    }
    const start = this.pageIndex * this.pageSize;
    return sorted.slice(start, start + this.pageSize);
  }

  sortBooks(books: Book[]): Book[] {
    return [...books].sort((a, b) => {
      const isAsc = this.sortDirection === 'asc';
      switch (this.sortBy) {
        case 'title':
          return this.compare(a.title.toLowerCase(), b.title.toLowerCase(), isAsc);
        case 'author':
          return this.compare(a.author.toLowerCase(), b.author.toLowerCase(), isAsc);
        case 'year':
          return this.compare(a.publishedYear || 0, b.publishedYear || 0, isAsc);
        case 'genre':
          return this.compare(a.genre.toLowerCase(), b.genre.toLowerCase(), isAsc);
        case 'status':
          return this.compare(a.isAvailable ? 0 : 1, b.isAvailable ? 0 : 1, isAsc);
        default:
          return 0;
      }
    });
  }

  private compare(a: string | number, b: string | number, isAsc: boolean): number {
    return (a < b ? -1 : a > b ? 1 : 0) * (isAsc ? 1 : -1);
  }

  toggleSortDirection(): void {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.pageIndex = 0;
  }

  onSortChange(): void {
    this.pageIndex = 0;
  }

  isPopular(bookId: string): boolean {
    return this.popularBookIds.includes(bookId);
  }

  onCoverError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== window.location.origin + '/no-cover.svg') {
      img.src = '/no-cover.svg';
    }
  }

  onCoverLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src.includes('no-cover.svg')) return;
    if (img.naturalWidth <= 1 && img.naturalHeight <= 1) {
      img.src = '/no-cover.svg';
    }
  }

  clearFilters(): void {
    this.selectedGenre = 'all';
    this.searchAuthor = '';
    this.searchTitle = '';
    this.selectedAvailability = this.isBorrowMode ? 'available' : 'all';
    this.sortBy = 'title';
    this.sortDirection = 'asc';
    this.pageIndex = 0;
    this.loadPage();
  }

  borrowBook(book: Book): void {
    const dialogRef = this.dialog.open(BorrowBookComponent, {
      width: '450px',
      data: { bookId: book.id, bookTitle: book.title },
    });

    dialogRef.afterClosed().subscribe((memberId) => {
      if (memberId) {
        this.bookService.borrowBook(book.id, memberId).subscribe((success) => {
          if (success) {
            this.memberService.addBorrowedBook(memberId, book.id);
            const transaction: Transaction = {
              id: Date.now().toString(),
              bookId: book.id,
              memberId: memberId,
              bookTitle: book.title,
              date: new Date().toISOString(),
              type: 'borrow',
            };
            this.transactionService.addTransaction(transaction).subscribe();
            this.notificationService.showSuccess(`"${book.title}" has been borrowed successfully!`);
          } else {
            this.notificationService.showError('Failed to borrow book. It may no longer be available.');
          }
        });
      }
    });
  }
}
