import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';

import { HeaderComponent } from './header';
import { MemberService } from '../../services/member';
import { Member } from '../../models/member.model';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let isLoggedIn$: BehaviorSubject<boolean>;
  let currentMember$: BehaviorSubject<Member | null>;

  const mockMember: Member = {
    id: '101',
    name: 'John Doe',
    email: 'john@test.com',
    membershipDate: '2025-01-01',
    borrowedBooks: [],
  };

  beforeEach(async () => {
    isLoggedIn$ = new BehaviorSubject<boolean>(false);
    currentMember$ = new BehaviorSubject<Member | null>(null);

    const mockMemberService = {
      getIsLoggedIn: () => isLoggedIn$.asObservable(),
      getCurrentMember: () => currentMember$.asObservable(),
      logout: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        { provide: MemberService, useValue: mockMemberService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have isLoggedIn$ observable after init', () => {
    expect(component.isLoggedIn$).toBeDefined();
  });

  it('should have currentMember$ observable after init', () => {
    expect(component.currentMember$).toBeDefined();
  });

  it('should start with mobile menu closed', () => {
    expect(component.mobileMenuOpen).toBe(false);
  });

  it('should toggle mobile menu', () => {
    expect(component.mobileMenuOpen).toBe(false);
    component.toggleMobileMenu();
    expect(component.mobileMenuOpen).toBe(true);
    component.toggleMobileMenu();
    expect(component.mobileMenuOpen).toBe(false);
  });

  it('should close mobile menu', () => {
    component.mobileMenuOpen = true;
    component.closeMobileMenu();
    expect(component.mobileMenuOpen).toBe(false);
  });

  it('should call memberService.logout and close mobile menu on logout', () => {
    const memberService = TestBed.inject(MemberService);
    component.mobileMenuOpen = true;
    component.logout();
    expect(memberService.logout).toHaveBeenCalled();
    expect(component.mobileMenuOpen).toBe(false);
  });

  it('should render toolbar with navigation links', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const toolbar = compiled.querySelector('mat-toolbar');
    expect(toolbar).toBeTruthy();
  });

  it('should show login link when not logged in', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const text = compiled.textContent || '';
    expect(text).toContain('Login');
  });
});
