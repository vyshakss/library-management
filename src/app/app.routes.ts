import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { BookListComponent } from './components/book-list/book-list';
import { MemberListComponent } from './components/member-list/member-list';
import { MemberDetailComponent } from './components/member-detail/member-detail';
import { BookDetailComponent } from './components/book-detail/book-detail';
import { ReturnBookComponent } from './components/return-book/return-book';
import { AddBookComponent } from './components/add-book/add-book';
import { AddMemberComponent } from './components/add-member/add-member';
import { LoginComponent } from './components/login/login';
import { TransactionHistoryComponent } from './components/transaction-history/transaction-history';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'books', component: BookListComponent },
  { path: 'books/add', component: AddBookComponent, canActivate: [authGuard] },
  { path: 'books/:id/edit', component: AddBookComponent, canActivate: [authGuard] },
  { path: 'books/:id', component: BookDetailComponent },
  { path: 'members', component: MemberListComponent },
  { path: 'members/add', component: AddMemberComponent, canActivate: [authGuard] },
  { path: 'members/:id/edit', component: AddMemberComponent, canActivate: [authGuard] },
  { path: 'members/:id', component: MemberDetailComponent },
  { path: 'borrow', component: BookListComponent, canActivate: [authGuard], data: { mode: 'borrow' } },
  { path: 'return', component: ReturnBookComponent, canActivate: [authGuard] },
  { path: 'transactions', component: TransactionHistoryComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: '' },
];
