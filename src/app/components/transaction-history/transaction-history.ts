import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../services/transaction';
import { Transaction } from '../../models/transaction.model';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-transaction-history',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    FormsModule,
  ],
  templateUrl: './transaction-history.html',
  styleUrl: './transaction-history.css',
  standalone: true,
})
export class TransactionHistoryComponent implements OnInit {
  transactions$!: Observable<Transaction[]>;
  filteredTransactions$!: Observable<Transaction[]>;
  displayedColumns: string[] = ['type', 'bookTitle', 'memberId', 'date', 'returnDate'];

  filterType = 'all';
  pageSize = 10;
  pageIndex = 0;

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.transactions$ = this.transactionService.getTransactions();
    this.applyFilter();
  }

  applyFilter(): void {
    this.filteredTransactions$ = this.transactionService.getTransactions().pipe(
      map((transactions) => {
        let filtered = [...transactions].reverse(); // newest first
        if (this.filterType !== 'all') {
          filtered = filtered.filter((t) => t.type === this.filterType);
        }
        return filtered;
      })
    );
    this.pageIndex = 0;
  }

  getPagedTransactions(transactions: Transaction[]): Transaction[] {
    const start = this.pageIndex * this.pageSize;
    return transactions.slice(start, start + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }
}
