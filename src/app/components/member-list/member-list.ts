import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Member } from '../../models/member.model';
import { MemberService } from '../../services/member';
import { Observable, BehaviorSubject } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService } from '../../services/notification';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-member-list',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  templateUrl: './member-list.html',
  styleUrl: './member-list.css',
  standalone: true,
})
export class MemberListComponent implements OnInit {
  members$!: Observable<Member[]>;
  displayedColumns: string[] = ['id', 'name', 'email', 'phone', 'membershipDate', 'borrowedBooks', 'actions'];

  pageSize = 10;
  pageIndex = 0;
  totalMembers = 0;

  // Sort state
  sortActive = 'name';
  sortDirection: 'asc' | 'desc' | '' = 'asc';

  // Server-side pagination
  useServerPagination = true;
  serverMembers$ = new BehaviorSubject<Member[]>([]);

  constructor(
    private memberService: MemberService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.members$ = this.memberService.getMembers();
    this.loadPage();
  }

  loadPage(): void {
    this.memberService
      .getMembersPaginated(this.pageIndex + 1, this.pageSize)
      .subscribe((result) => {
        this.serverMembers$.next(result.data);
        this.totalMembers = result.totalCount;
      });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadPage();
  }

  onSortChange(sort: Sort): void {
    this.sortActive = sort.active;
    this.sortDirection = sort.direction;
    this.pageIndex = 0; // Reset to first page on sort
  }

  getSortedMembers(members: Member[]): Member[] {
    return this.sortMembers(members);
  }

  private sortMembers(members: Member[]): Member[] {
    if (!this.sortActive || !this.sortDirection) {
      return members;
    }

    return [...members].sort((a, b) => {
      const isAsc = this.sortDirection === 'asc';
      switch (this.sortActive) {
        case 'id':
          return this.compare(a.id, b.id, isAsc);
        case 'name':
          return this.compare(a.name.toLowerCase(), b.name.toLowerCase(), isAsc);
        case 'email':
          return this.compare(a.email.toLowerCase(), b.email.toLowerCase(), isAsc);
        case 'phone':
          return this.compare(a.phone || '', b.phone || '', isAsc);
        case 'membershipDate':
          return this.compare(
            new Date(a.membershipDate).getTime(),
            new Date(b.membershipDate).getTime(),
            isAsc
          );
        case 'borrowedBooks':
          return this.compare(a.borrowedBooks.length, b.borrowedBooks.length, isAsc);
        default:
          return 0;
      }
    });
  }

  private compare(a: string | number, b: string | number, isAsc: boolean): number {
    return (a < b ? -1 : a > b ? 1 : 0) * (isAsc ? 1 : -1);
  }

  deleteMember(member: Member): void {
    if (member.borrowedBooks.length > 0) {
      this.notificationService.showError(
        `Cannot delete "${member.name}" - they still have ${member.borrowedBooks.length} borrowed book(s).`
      );
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Member',
        message: `Are you sure you want to delete "${member.name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        color: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.memberService.deleteMember(member.id).subscribe(() => {
          this.notificationService.showSuccess(`Member "${member.name}" has been deleted.`);
          this.loadPage(); // Reload current page after deletion
        });
      }
    });
  }
}
