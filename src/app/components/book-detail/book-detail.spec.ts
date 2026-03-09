import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of, BehaviorSubject } from 'rxjs';

import { BookDetailComponent } from './book-detail';
import { BookService } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { NotificationService } from '../../services/notification';
import { Book } from '../../models/book.model';
import { Member } from '../../models/member.model';

describe('BookDetailComponent', () => {
  let component: BookDetailComponent;
  let fixture: ComponentFixture<BookDetailComponent>;

  const availableBook: Book = {
    id: '1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    genre: 'Classic',
    isAvailable: true,
    isbn: '978-0-7432-7356-5',
    publishedYear: 1925,
    description: 'A classic novel',
  };

  const borrowedBook: Book = {
    id: '2',
    title: '1984',
    author: 'George Orwell',
    genre: 'Dystopian',
    isAvailable: false,
    memberId: '101',
    borrowDate: '2026-02-01',
    dueDate: '2026-02-15',
  };

  const mockMember: Member = {
    id: '101',
    name: 'John Doe',
    email: 'john@test.com',
    membershipDate: '2025-01-01',
    borrowedBooks: ['2'],
  };

  function setupComponent(book: Book) {
    const bookSubject = new BehaviorSubject<Book | undefined>(book);

    const mockBookService = {
      getBookById: vi.fn().mockReturnValue(bookSubject.asObservable()),
      borrowBook: vi.fn().mockReturnValue(of(true)),
      returnBook: vi.fn().mockReturnValue(of(true)),
      deleteBook: vi.fn().mockReturnValue(of(void 0)),
    };

    const mockMemberService = {
      getMemberById: vi.fn().mockReturnValue(of(mockMember)),
      addBorrowedBook: vi.fn(),
      removeBorrowedBook: vi.fn(),
      getIsLoggedIn: () => of(true),
    };

    const mockTransactionService = {
      addTransaction: vi.fn().mockReturnValue(of({})),
    };

    const mockNotificationService = {
      showSuccess: vi.fn(),
      showError: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [BookDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: () => book.id } },
          },
        },
        { provide: BookService, useValue: mockBookService },
        { provide: MemberService, useValue: mockMemberService },
        { provide: TransactionService, useValue: mockTransactionService },
        { provide: NotificationService, useValue: mockNotificationService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return {
      bookService: mockBookService,
      memberService: mockMemberService,
      transactionService: mockTransactionService,
      notificationService: mockNotificationService,
    };
  }

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    setupComponent(availableBook);
    expect(component).toBeTruthy();
  });

  it('should set book$ observable on init', () => {
    setupComponent(availableBook);
    expect(component.book$).toBeDefined();
  });

  it('should resolve member name for borrowed book', async () => {
    const mocks = setupComponent(borrowedBook);
    await fixture.whenStable();
    expect(mocks.memberService.getMemberById).toHaveBeenCalledWith('101');
    expect(component.memberName).toBe('John Doe');
  });

  it('should not resolve member name for available book', () => {
    const mocks = setupComponent(availableBook);
    expect(mocks.memberService.getMemberById).not.toHaveBeenCalled();
    expect(component.memberName).toBe('');
  });

  it('should detect overdue books', () => {
    setupComponent(borrowedBook);
    // dueDate is 2026-02-15, today is Feb 28, 2026 => overdue
    expect(component.isOverdue(borrowedBook.dueDate)).toBe(true);
  });

  it('should not flag future due dates as overdue', () => {
    setupComponent(availableBook);
    expect(component.isOverdue('2099-12-31')).toBe(false);
  });

  it('should return false for undefined dueDate', () => {
    setupComponent(availableBook);
    expect(component.isOverdue(undefined)).toBe(false);
  });

  it('should calculate days overdue correctly', () => {
    setupComponent(borrowedBook);
    const days = component.getDaysOverdue('2026-02-15');
    // Feb 28 - Feb 15 = 13-14 days depending on time of day (Math.ceil)
    expect(days).toBeGreaterThanOrEqual(13);
    expect(days).toBeLessThanOrEqual(14);
  });

  it('should return 0 days overdue for future date', () => {
    setupComponent(availableBook);
    const days = component.getDaysOverdue('2099-12-31');
    expect(days).toBe(0);
  });

  it('should return 0 days overdue for undefined date', () => {
    setupComponent(availableBook);
    expect(component.getDaysOverdue(undefined)).toBe(0);
  });
});
