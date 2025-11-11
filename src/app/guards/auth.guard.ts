import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Store } from '@ngrx/store';
import { map, take, filter, timeout, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { AppState } from '../store';
import * as AuthSelectors from '../store/auth/auth.selectors';
import * as AuthActions from '../store/auth/auth.actions';

export const authGuard: CanActivateFn = (route, state) => {
  const store = inject(Store<AppState>);
  const router = inject(Router);

  // Ensure auth check has been dispatched
  store.dispatch(AuthActions.checkAuth());

  return store.select(AuthSelectors.selectIsAuthenticated).pipe(
    filter((isAuth) => isAuth !== undefined), // Wait for initial state
    take(1),
    timeout(5000), // 5 second timeout
    map(isAuthenticated => {
      if (isAuthenticated) {
        return true;
      }
      router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }),
    catchError(() => {
      // On timeout or error, redirect to login
      router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return of(false);
    })
  );
};

export const loginGuard: CanActivateFn = (route, state) => {
  const store = inject(Store<AppState>);
  const router = inject(Router);

  // Ensure auth check has been dispatched
  store.dispatch(AuthActions.checkAuth());

  return store.select(AuthSelectors.selectIsAuthenticated).pipe(
    filter((isAuth) => isAuth !== undefined), // Wait for initial state
    take(1),
    timeout(5000), // 5 second timeout
    map(isAuthenticated => {
      if (!isAuthenticated) {
        return true;
      }
      router.navigate(['/tasks']);
      return false;
    }),
    catchError(() => {
      // On timeout or error, allow access to login
      return of(true);
    })
  );
};

