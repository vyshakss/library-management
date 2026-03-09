import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { authGuard } from './auth.guard';
import { MemberService } from '../services/member';

describe('authGuard', () => {
  let memberService: MemberService;
  let router: Router;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'login', component: {} as any },
          { path: 'protected', component: {} as any, canActivate: [authGuard] },
        ]),
      ],
    });
    memberService = TestBed.inject(MemberService);
    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);

    // Handle initial member load
    const req = httpMock.expectOne('/api/members');
    req.flush([
      { id: '101', name: 'John', email: 'john@test.com', membershipDate: '2023-01-01', borrowedBooks: [] },
    ]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should redirect to /login when not logged in', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const result = await firstValueFrom(
      TestBed.runInInjectionContext(() => authGuard({} as any, {} as any) as any)
    );
    expect(result).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('should allow access when logged in', async () => {
    await firstValueFrom(memberService.login('101'));

    const result = await firstValueFrom(
      TestBed.runInInjectionContext(() => authGuard({} as any, {} as any) as any)
    );
    expect(result).toBe(true);
  });
});
