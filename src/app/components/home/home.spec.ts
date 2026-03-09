import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { HomeComponent } from './home';
import { BookService } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { Book } from '../../models/book.model';
import { Member } from '../../models/member.model';
import { Transaction } from '../../models/transaction.model';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  const mockBooks: Book[] = [
    { id: '1', title: 'Book A', author: 'Author A', genre: 'Classic', isAvailable: true, isbn: '111' },
    { id: '2', title: 'Book B', author: 'Author B', genre: 'Fantasy', isAvailable: false, borrowDate: '2026-02-01', dueDate: '2026-02-15', memberId: '101' },
    { id: '3', title: 'Book C', author: 'Author C', genre: 'Mystery', isAvailable: false, borrowDate: '2026-02-20', dueDate: '2026-03-06', memberId: '102' },
    { id: '4', title: 'Book D', author: 'Author D', genre: 'Sci-Fi', isAvailable: true, isbn: '444' },
  ];

  const mockMembers: Member[] = [
    { id: '101', name: 'John', email: 'john@test.com', membershipDate: '2025-01-01', borrowedBooks: ['2'] },
    { id: '102', name: 'Jane', email: 'jane@test.com', membershipDate: '2025-06-01', borrowedBooks: ['3'] },
  ];

  const mockTransactions: Transaction[] = [
    { id: 't1', bookId: '2', memberId: '101', date: '2026-02-01', type: 'borrow' },
    { id: 't2', bookId: '3', memberId: '102', date: '2026-02-20', type: 'borrow' },
    { id: 't3', bookId: '5', memberId: '101', date: '2026-01-10', type: 'return', returnDate: '2026-01-10' },
  ];

  const mockBookService = {
    getBooks: () => of(mockBooks),
  };

  const mockMemberService = {
    getMembers: () => of(mockMembers),
    getIsLoggedIn: () => of(false),
    getCurrentMember: () => of(null),
  };

  const mockTransactionService = {
    getTransactions: () => of(mockTransactions),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: BookService, useValue: mockBookService },
        { provide: MemberService, useValue: mockMemberService },
        { provide: TransactionService, useValue: mockTransactionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a stats$ observable after init', () => {
    expect(component.stats$).toBeDefined();
  });

  it('should compute correct total books count', async () => {
    const stats = await new Promise<any>((resolve) => {
      component.stats$.subscribe((s) => resolve(s));
    });
    expect(stats.totalBooks).toBe(4);
  });

  it('should compute correct available books count', async () => {
    const stats = await new Promise<any>((resolve) => {
      component.stats$.subscribe((s) => resolve(s));
    });
    expect(stats.availableBooks).toBe(2);
  });

  it('should compute correct borrowed books count', async () => {
    const stats = await new Promise<any>((resolve) => {
      component.stats$.subscribe((s) => resolve(s));
    });
    expect(stats.borrowedBooks).toBe(2);
  });

  it('should compute correct total members count', async () => {
    const stats = await new Promise<any>((resolve) => {
      component.stats$.subscribe((s) => resolve(s));
    });
    expect(stats.totalMembers).toBe(2);
  });

  it('should compute correct total transactions count', async () => {
    const stats = await new Promise<any>((resolve) => {
      component.stats$.subscribe((s) => resolve(s));
    });
    expect(stats.totalTransactions).toBe(3);
  });

  it('should detect overdue books (dueDate in the past)', async () => {
    const stats = await new Promise<any>((resolve) => {
      component.stats$.subscribe((s) => resolve(s));
    });
    // Book B has dueDate 2026-02-15 which is in the past (today is Feb 28, 2026)
    // Book C has dueDate 2026-03-06 which is in the future
    expect(stats.overdueBooks).toBe(1);
  });

  it('should render stat cards in the template', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('mat-card');
    expect(cards.length).toBeGreaterThan(0);
  });
});
