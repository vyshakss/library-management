import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MemberService } from '../services/member';
import { map, take } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const memberService = inject(MemberService);
  const router = inject(Router);

  return memberService.getIsLoggedIn().pipe(
    take(1),
    map((isLoggedIn) => {
      if (!isLoggedIn) {
        router.navigate(['/login']);
        return false;
      }
      return true;
    })
  );
};
