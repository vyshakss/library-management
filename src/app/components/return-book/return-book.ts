import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BookService } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { NotificationService } from '../../services/notification';
import { Book } from '../../models/book.model';
import { Transaction } from '../../models/transaction.model';
import { Observable, map } from 'rxjs';
import { HighlightOverdueDirective } from '../../directives/highlight-overdue.directive';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-return-book',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatTableModule,
    MatIconModule,
    MatDialogModule,
    HighlightOverdueDirective,
  ],
  templateUrl: './return-book.html',
  styleUrl: './return-book.css',
  standalone: true,
})
export class ReturnBookComponent implements OnInit {
  borrowedBooks$!: Observable<Book[]>;
  filteredBooks$!: Observable<Book[]>;
  searchTerm = '';
  displayedColumns: string[] = ['title', 'author', 'memberId', 'dueDate', 'actions'];

  constructor(
    private bookService: BookService,
    private memberService: MemberService,
    private transactionService: TransactionService,
    private dialog: MatDialog,
    private notificationService: NotificationService,
  ) {}

  ngOnInit(): void {
    this.borrowedBooks$ = this.bookService.getBorrowedBooks();
    this.filteredBooks$ = this.borrowedBooks$;
  }

  filterBooks(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredBooks$ = this.borrowedBooks$;
    } else {
      this.filteredBooks$ = this.borrowedBooks$.pipe(
        map((books) =>
          books.filter(
            (b) =>
              b.title.toLowerCase().includes(term) ||
              b.author.toLowerCase().includes(term) ||
              (b.memberId && b.memberId.toLowerCase().includes(term))
          )
        )
      );
    }
  }

  returnBook(book: Book): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirm Return',
        message: `Are you sure you want to return "${book.title}"?`,
        confirmText: 'Return Book',
        color: 'primary',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.performReturn(book);
      }
    });
  }

  private performReturn(book: Book): void {
    this.bookService.returnBook(book.id).subscribe((success) => {
      if (success) {
        if (book.memberId) {
          this.memberService.removeBorrowedBook(book.memberId, book.id);
        }

        const transaction: Transaction = {
          id: Date.now().toString(),
          bookId: book.id,
          memberId: book.memberId || '',
          bookTitle: book.title,
          date: new Date().toISOString(),
          type: 'return',
        };
        this.transactionService.addTransaction(transaction).subscribe();

        this.notificationService.showSuccess(`"${book.title}" has been returned successfully!`);
      } else {
        this.notificationService.showError('Failed to return book. Please try again.');
      }
    });
  }

  isOverdue(dueDate: Date | string | undefined): boolean {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  }

  getDaysOverdue(dueDate: Date | string | undefined): number {
    if (!dueDate) return 0;
    const due = new Date(dueDate);
    const now = new Date();
    const diff = now.getTime() - due.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }
}
