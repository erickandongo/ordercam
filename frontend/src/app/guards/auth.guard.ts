import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.user$.pipe(
    filter(u => u !== undefined),
    take(1),
    map(u => {
      if (u) return true;
      router.navigateByUrl('/login', { replaceUrl: true });
      return false;
    }),
  );
};
