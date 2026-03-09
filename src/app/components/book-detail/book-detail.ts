import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BookService } from '../../services/book';
import { MemberService } from '../../services/member';
import { TransactionService } from '../../services/transaction';
import { NotificationService } from '../../services/notification';
import { Book } from '../../models/book.model';
import { Transaction } from '../../models/transaction.model';
import { Observable, tap } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BorrowBookComponent } from '../borrow-book/borrow-book';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog';
import { HighlightOverdueDirective } from '../../directives/highlight-overdue.directive';

@Component({
  selector: 'app-book-detail',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    HighlightOverdueDirective,
  ],
  templateUrl: './book-detail.html',
  styleUrl: './book-detail.css',
  standalone: true,
})
export class BookDetailComponent implements OnInit {
  book$!: Observable<Book | undefined>;
  memberName = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService,
    private memberService: MemberService,
    private transactionService: TransactionService,
    private notificationService: NotificationService,
    public dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    const bookId = this.route.snapshot.paramMap.get('id');
    if (bookId) {
      this.book$ = this.bookService.getBookById(bookId).pipe(
        tap((book) => {
          if (book && !book.isAvailable && book.memberId) {
            this.resolveMemberName(book.memberId);
          }
        })
      );
    }
  }

  resolveMemberName(memberId: string | undefined): void {
    if (memberId) {
      this.memberService.getMemberById(memberId).subscribe((member) => {
        this.memberName = member ? member.name : `Member #${memberId}`;
      });
    }
  }

  openBorrowDialog(book: Book): void {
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
            this.notificationService.showSuccess(`"${book.title}" has been returned!`);
          }
        });
      }
    });
  }

  deleteBook(book: Book): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Book',
        message: `Are you sure you want to delete "${book.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        color: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.bookService.deleteBook(book.id).subscribe(() => {
          this.notificationService.showSuccess(`"${book.title}" has been deleted.`);
          this.router.navigate(['/books']);
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/books']);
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
