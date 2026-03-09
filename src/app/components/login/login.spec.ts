import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { LoginComponent } from './login';
import { MemberService } from '../../services/member';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockMemberService: any;
  let snackBarSpy: ReturnType<typeof vi.fn>;
  let router: Router;

  beforeEach(async () => {
    mockMemberService = {
      login: vi.fn(),
      getIsLoggedIn: () => of(false),
      getCurrentMember: () => of(null),
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([{ path: 'books', redirectTo: '' }]),
        provideAnimations(),
        { provide: MemberService, useValue: mockMemberService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    // Spy on the component's own snackBar instance
    snackBarSpy = vi.fn();
    (component as any).snackBar = { open: snackBarSpy };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with empty memberId', () => {
    expect(component.memberId).toBe('');
  });

  it('should show error when logging in with empty ID', () => {
    component.memberId = '';
    component.login();
    expect(snackBarSpy).toHaveBeenCalledWith(
      'Please enter a Member ID',
      'Close',
      expect.objectContaining({ duration: 3000 })
    );
    expect(mockMemberService.login).not.toHaveBeenCalled();
  });

  it('should show error when logging in with whitespace-only ID', () => {
    component.memberId = '   ';
    component.login();
    expect(snackBarSpy).toHaveBeenCalledWith(
      'Please enter a Member ID',
      'Close',
      expect.objectContaining({ duration: 3000 })
    );
  });

  it('should call memberService.login with the provided ID', () => {
    mockMemberService.login.mockReturnValue(of(true));
    component.memberId = '101';
    component.login();
    expect(mockMemberService.login).toHaveBeenCalledWith('101');
  });

  it('should navigate to /books on successful login', () => {
    mockMemberService.login.mockReturnValue(of(true));
    component.memberId = '101';
    component.login();
    expect(router.navigate).toHaveBeenCalledWith(['/books']);
  });

  it('should show success message on successful login', () => {
    mockMemberService.login.mockReturnValue(of(true));
    component.memberId = '101';
    component.login();
    expect(snackBarSpy).toHaveBeenCalledWith(
      'Login successful!',
      'Close',
      expect.objectContaining({ duration: 2000 })
    );
  });

  it('should show error message on failed login', () => {
    mockMemberService.login.mockReturnValue(of(false));
    component.memberId = '999';
    component.login();
    expect(snackBarSpy).toHaveBeenCalledWith(
      'Invalid Member ID. Please try again.',
      'Close',
      expect.objectContaining({ duration: 3000 })
    );
  });

  it('should not navigate on failed login', () => {
    mockMemberService.login.mockReturnValue(of(false));
    component.memberId = '999';
    component.login();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should render login form in template', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('form')).toBeTruthy();
    expect(compiled.querySelector('input')).toBeTruthy();
    expect(compiled.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('should show demo hints in template', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const text = compiled.textContent || '';
    expect(text).toContain('101');
  });
});
