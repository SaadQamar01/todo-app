import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as AuthActions from './auth.actions';
import { LoginResponse } from '../../models/user.model';

const API_BASE_URL = 'https://dummyjson.com';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private http = inject(HttpClient);
  private router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ credentials }) => {
        let loginUsername = credentials.username;

        if (credentials.username.includes('@')) {
          loginUsername = credentials.username.split('@')[0];
        }

        return this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login`, {
          username: loginUsername,
          password: credentials.password
        }).pipe(
          map((response) => {
            const user = {
              id: response.id,
              username: response.username,
              email: response.email,
              firstName: response.firstName,
              lastName: response.lastName,
              gender: response.gender,
              image: response.image
            };

            localStorage.setItem('todo_app_token', response.token);
            localStorage.setItem('todo_app_user', JSON.stringify(user));

            return AuthActions.loginSuccess({ user, token: response.token });
          }),
          catchError((error) => {
            const apiMessage = error?.error?.message;
            const status = error?.status;
            let message = 'Unable to sign in. Please check your credentials and try again.';

            if (status === 0) {
              message = 'Cannot reach authentication service. Check your network connection and retry.';
            } else if (status === 400 || status === 401) {
              message = apiMessage ?? 'Incorrect username or password.';
            } else if (apiMessage) {
              message = apiMessage;
            }

            localStorage.removeItem('todo_app_token');
            localStorage.removeItem('todo_app_user');

            return of(AuthActions.loginFailure({ error: message }));
          })
        );
      })
    )
  );

  loginSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess),
      tap(() => {
        this.router.navigate(['/tasks']);
      })
    ),
    { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      tap(() => {
        localStorage.removeItem('todo_app_token');
        localStorage.removeItem('todo_app_user');
        this.router.navigate(['/login']);
      }),
      map(() => AuthActions.logoutSuccess())
    )
  );

  checkAuth$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.checkAuth),
      map(() => {
        const stored = localStorage.getItem('todo_app_user');
        const token = localStorage.getItem('todo_app_token');

        if (stored && token) {
          try {
            const user = JSON.parse(stored);
            return AuthActions.setUser({ user });
          } catch {
            return AuthActions.setUser({ user: null });
          }
        }
        return AuthActions.setUser({ user: null });
      })
    )
  );

}

