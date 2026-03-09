import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';

import { TransactionHistoryComponent } from './transaction-history';

describe('TransactionHistoryComponent', () => {
  let component: TransactionHistoryComponent;
  let fixture: ComponentFixture<TransactionHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionHistoryComponent],
      providers: [provideHttpClient(), provideAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionHistoryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default filter and page settings', () => {
    expect(component.filterType).toBe('all');
    expect(component.pageSize).toBe(10);
    expect(component.pageIndex).toBe(0);
  });

  it('should reset page index on filter change', () => {
    component.pageIndex = 3;
    component.applyFilter();
    expect(component.pageIndex).toBe(0);
  });

  it('should return correct paged transactions', () => {
    const mockTransactions = Array.from({ length: 25 }, (_, i) => ({
      id: String(i),
      bookId: '1',
      memberId: 'm1',
      bookTitle: `Book ${i}`,
      date: new Date().toISOString(),
      type: 'borrow' as const,
    }));
    component.pageSize = 10;
    component.pageIndex = 1;
    const paged = component.getPagedTransactions(mockTransactions);
    expect(paged.length).toBe(10);
    expect(paged[0].id).toBe('10');
  });
});
