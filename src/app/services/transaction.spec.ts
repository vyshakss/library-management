import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { TransactionService } from './transaction';
import { Transaction } from '../models/transaction.model';

describe('TransactionService', () => {
  let service: TransactionService;
  let httpMock: HttpTestingController;

  const mockTransactions: Transaction[] = [
    {
      id: '1',
      bookId: '3',
      memberId: '101',
      bookTitle: '1984',
      date: '2026-02-10T00:00:00.000Z',
      type: 'borrow',
    },
    {
      id: '2',
      bookId: '7',
      memberId: '102',
      bookTitle: 'Brave New World',
      date: '2026-02-01T00:00:00.000Z',
      type: 'borrow',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TransactionService);

    const req = httpMock.expectOne('/api/transactions');
    req.flush(mockTransactions);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load transactions from API', async () => {
    const transactions = await firstValueFrom(service.getTransactions());
    expect(transactions.length).toBe(2);
    expect(transactions[0].type).toBe('borrow');
  });

  it('should add a transaction via API', async () => {
    const newTransaction: Transaction = {
      id: '3',
      bookId: '1',
      memberId: '101',
      bookTitle: 'The Great Gatsby',
      date: new Date().toISOString(),
      type: 'borrow',
    };

    const addPromise = firstValueFrom(service.addTransaction(newTransaction));
    const req = httpMock.expectOne('/api/transactions');
    expect(req.request.method).toBe('POST');
    req.flush(newTransaction);

    const result = await addPromise;
    expect(result.bookTitle).toBe('The Great Gatsby');

    const transactions = await firstValueFrom(service.getTransactions());
    expect(transactions.length).toBe(3);
  });

  it('should add transaction to local state on API failure', async () => {
    const newTransaction: Transaction = {
      id: '4',
      bookId: '2',
      memberId: '102',
      date: new Date().toISOString(),
      type: 'return',
    };

    const addPromise = firstValueFrom(service.addTransaction(newTransaction));
    const req = httpMock.expectOne('/api/transactions');
    req.error(new ProgressEvent('error'), { status: 500 });

    const result = await addPromise;
    expect(result.type).toBe('return');

    const transactions = await firstValueFrom(service.getTransactions());
    expect(transactions.length).toBe(3);
  });

  it('should use empty array when initial load fails', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const freshHttpMock = TestBed.inject(HttpTestingController);
    const freshService = TestBed.inject(TransactionService);

    const req = freshHttpMock.expectOne('/api/transactions');
    req.error(new ProgressEvent('error'), { status: 0 });

    const transactions = await firstValueFrom(freshService.getTransactions());
    expect(transactions.length).toBe(0);

    freshHttpMock.verify();
  });
});
