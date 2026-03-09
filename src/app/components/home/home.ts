import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BookService } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { Observable, map, combineLatest } from 'rxjs';

interface DashboardStats {
  totalBooks: number;
  availableBooks: number;
  borrowedBooks: number;
  totalMembers: number;
  totalTransactions: number;
  overdueBooks: number;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
  standalone: true,
})
export class HomeComponent implements OnInit {
  stats$!: Observable<DashboardStats>;

  constructor(
    private bookService: BookService,
    private memberService: MemberService,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    this.stats$ = combineLatest([
      this.bookService.getBooks(),
      this.memberService.getMembers(),
      this.transactionService.getTransactions(),
    ]).pipe(
      map(([books, members, transactions]) => {
        const now = new Date();
        return {
          totalBooks: books.length,
          availableBooks: books.filter((b) => b.isAvailable).length,
          borrowedBooks: books.filter((b) => !b.isAvailable).length,
          totalMembers: members.length,
          totalTransactions: transactions.length,
          overdueBooks: books.filter(
            (b) => !b.isAvailable && b.dueDate && new Date(b.dueDate) < now
          ).length,
        };
      })
    );
  }
}
