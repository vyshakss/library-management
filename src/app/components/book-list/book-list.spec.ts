import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { BehaviorSubject, of } from 'rxjs';

import { BookListComponent } from './book-list';
import { BookService } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { NotificationService } from '../../services/notification';
import { Book } from '../../models/book.model';

describe('BookListComponent', () => {
  let component: BookListComponent;
  let fixture: ComponentFixture<BookListComponent>;

  const mockBooks: Book[] = [
    { id: '1', title: 'Zebra Tales', author: 'Author Z', genre: 'Classic', isAvailable: true, publishedYear: 2020 },
    { id: '2', title: 'Alpha Story', author: 'Author A', genre: 'Fantasy', isAvailable: false, publishedYear: 2018, memberId: '101', dueDate: '2026-02-10' },
    { id: '3', title: 'Middle Ground', author: 'Author M', genre: 'Mystery', isAvailable: true, publishedYear: 2022 },
  ];

  const books$ = new BehaviorSubject<Book[]>(mockBooks);

  const mockBookService = {
    getBooks: () => books$.asObservable(),
    getBooksPaginated: vi.fn().mockReturnValue(of({ data: mockBooks, totalCount: 3 })),
    borrowBook: vi.fn().mockReturnValue(of(true)),
  };

  const mockMemberService = {
    getIsLoggedIn: () => of(true),
    getMembers: () => of([]),
    addBorrowedBook: vi.fn(),
  };

  const mockTransactionService = {
    addTransaction: vi.fn().mockReturnValue(of({})),
  };

  const mockNotificationService = {
    showSuccess: vi.fn(),
    showError: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookListComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: BookService, useValue: mockBookService },
        { provide: MemberService, useValue: mockMemberService },
        { provide: TransactionService, useValue: mockTransactionService },
        { provide: NotificationService, useValue: mockNotificationService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to browse mode', () => {
    expect(component.isBorrowMode).toBe(false);
  });

  it('should initialize with default filter values', () => {
    expect(component.selectedGenre).toBe('all');
    expect(component.searchAuthor).toBe('');
    expect(component.searchTitle).toBe('');
    expect(component.pageIndex).toBe(0);
    expect(component.pageSize).toBe(6);
  });

  it('should report no active filters by default', () => {
    expect(component.hasActiveFilters).toBe(false);
  });

  it('should detect active filters when genre is set', () => {
    component.selectedGenre = 'Classic';
    expect(component.hasActiveFilters).toBe(true);
  });

  it('should detect active filters when author search is set', () => {
    component.searchAuthor = 'Orwell';
    expect(component.hasActiveFilters).toBe(true);
  });

  it('should detect active filters when title search is set', () => {
    component.searchTitle = 'Book';
    expect(component.hasActiveFilters).toBe(true);
  });

  it('should clear all filters', () => {
    component.selectedGenre = 'Fantasy';
    component.searchAuthor = 'Test';
    component.searchTitle = 'Test';
    component.selectedAvailability = 'available';
    component.sortBy = 'author';
    component.sortDirection = 'desc';
    component.pageIndex = 2;

    component.clearFilters();

    expect(component.selectedGenre).toBe('all');
    expect(component.searchAuthor).toBe('');
    expect(component.searchTitle).toBe('');
    expect(component.selectedAvailability).toBe('all');
    expect(component.sortBy).toBe('title');
    expect(component.sortDirection).toBe('asc');
    expect(component.pageIndex).toBe(0);
  });

  it('should sort books by title ascending', () => {
    component.sortBy = 'title';
    component.sortDirection = 'asc';
    const sorted = component.sortBooks(mockBooks);
    expect(sorted[0].title).toBe('Alpha Story');
    expect(sorted[1].title).toBe('Middle Ground');
    expect(sorted[2].title).toBe('Zebra Tales');
  });

  it('should sort books by title descending', () => {
    component.sortBy = 'title';
    component.sortDirection = 'desc';
    const sorted = component.sortBooks(mockBooks);
    expect(sorted[0].title).toBe('Zebra Tales');
    expect(sorted[2].title).toBe('Alpha Story');
  });

  it('should sort books by year', () => {
    component.sortBy = 'year';
    component.sortDirection = 'asc';
    const sorted = component.sortBooks(mockBooks);
    expect(sorted[0].publishedYear).toBe(2018);
    expect(sorted[2].publishedYear).toBe(2022);
  });

  it('should sort books by availability status', () => {
    component.sortBy = 'status';
    component.sortDirection = 'asc';
    const sorted = component.sortBooks(mockBooks);
    // Available (0) comes before Borrowed (1) in asc
    expect(sorted[0].isAvailable).toBe(true);
  });

  it('should toggle sort direction', () => {
    expect(component.sortDirection).toBe('asc');
    component.toggleSortDirection();
    expect(component.sortDirection).toBe('desc');
    component.toggleSortDirection();
    expect(component.sortDirection).toBe('asc');
  });

  it('should reset page index on sort change', () => {
    component.pageIndex = 3;
    component.onSortChange();
    expect(component.pageIndex).toBe(0);
  });

  it('should identify popular books', () => {
    expect(component.isPopular('1')).toBe(true);
    expect(component.isPopular('3')).toBe(true);
    expect(component.isPopular('8')).toBe(true);
    expect(component.isPopular('99')).toBe(false);
  });

  it('should handle page change events', () => {
    component.onPageChange({ pageIndex: 2, pageSize: 12, length: 100 });
    expect(component.pageIndex).toBe(2);
    expect(component.pageSize).toBe(12);
  });

  it('should switch to client-side pagination when filters are active', () => {
    component.searchTitle = 'Alpha';
    component.onFilterChange();
    expect(component.useServerPagination).toBe(false);
    expect(component.pageIndex).toBe(0);
  });

  it('should use server-side pagination when no filters are active', () => {
    component.selectedGenre = 'all';
    component.searchAuthor = '';
    component.searchTitle = '';
    component.selectedAvailability = 'all';
    component.loadPage();
    expect(component.useServerPagination).toBe(true);
  });

  it('should paginate books client-side correctly', () => {
    component.useServerPagination = false;
    component.pageSize = 2;
    component.pageIndex = 0;
    component.sortBy = 'title';
    component.sortDirection = 'asc';
    const paged = component.getPagedBooks(mockBooks);
    expect(paged.length).toBe(2);
    expect(paged[0].title).toBe('Alpha Story');
    expect(paged[1].title).toBe('Middle Ground');
  });

  it('should have the correct genres list', () => {
    expect(component.genres.length).toBeGreaterThan(0);
    expect(component.genres).toContain('Classic');
    expect(component.genres).toContain('Fantasy');
  });
});
