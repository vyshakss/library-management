import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MemberService } from '../../services/member';
import { BookService } from '../../services/book';
import { Member } from '../../models/member.model';
import { Book } from '../../models/book.model';
import { Observable, of, combineLatest, map } from 'rxjs';

@Component({
  selector: 'app-member-detail',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatListModule,
    MatDividerModule,
  ],
  templateUrl: './member-detail.html',
  styleUrl: './member-detail.css',
  standalone: true,
})
export class MemberDetailComponent implements OnInit {
  member$!: Observable<Member | undefined>;
  borrowedBooks$!: Observable<Book[]>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private memberService: MemberService,
    private bookService: BookService
  ) {}

  ngOnInit(): void {
    const memberId = this.route.snapshot.paramMap.get('id');
    if (memberId) {
      this.member$ = this.memberService.getMemberById(memberId);
      this.borrowedBooks$ = combineLatest([
        this.memberService.getMemberById(memberId),
        this.bookService.getBooks(),
      ]).pipe(
        map(([member, books]) => {
          if (!member || !member.borrowedBooks.length) return [];
          return books.filter((b) => member.borrowedBooks.includes(b.id));
        })
      );
    } else {
      this.member$ = of(undefined);
      this.borrowedBooks$ = of([]);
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

  goBack(): void {
    this.router.navigate(['/members']);
  }
}
