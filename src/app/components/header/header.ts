import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { RouterModule } from '@angular/router';
import { MemberService } from '../../services/member';
import { Member } from '../../models/member.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule,
    MatListModule,
    RouterModule,
  ],
  templateUrl: './header.html',
  styleUrl: './header.css',
  standalone: true,
})
export class HeaderComponent implements OnInit {
  isLoggedIn$!: Observable<boolean>;
  currentMember$!: Observable<Member | null>;
  mobileMenuOpen = false;

  constructor(private memberService: MemberService) {}

  ngOnInit(): void {
    this.isLoggedIn$ = this.memberService.getIsLoggedIn();
    this.currentMember$ = this.memberService.getCurrentMember();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  logout(): void {
    this.memberService.logout();
    this.closeMobileMenu();
  }
}
