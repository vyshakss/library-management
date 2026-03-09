import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, tap } from 'rxjs';
import { Transaction } from '../models/transaction.model';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private apiUrl = '/api/transactions';
  private transactionsSubject = new BehaviorSubject<Transaction[]>([]);

  constructor(private http: HttpClient) {
    this.loadTransactions();
  }

  private loadTransactions(): void {
    this.http
      .get<Transaction[]>(this.apiUrl)
      .pipe(catchError(() => of([])))
      .subscribe((transactions) => this.transactionsSubject.next(transactions));
  }

  getTransactions(): Observable<Transaction[]> {
    return this.transactionsSubject.asObservable();
  }

  addTransaction(transaction: Transaction): Observable<Transaction> {
    return this.http.post<Transaction>(this.apiUrl, transaction).pipe(
      tap((newTransaction) => {
        const current = this.transactionsSubject.value;
        this.transactionsSubject.next([...current, newTransaction]);
      }),
      catchError(() => {
        const current = this.transactionsSubject.value;
        this.transactionsSubject.next([...current, transaction]);
        return of(transaction);
      })
    );
  }
}
