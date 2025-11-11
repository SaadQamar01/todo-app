import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AppState } from '../store';
import * as AuthActions from '../store/auth/auth.actions';
import * as AuthSelectors from '../store/auth/auth.selectors';
import { LoginCredentials } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private store: Store<AppState>) {
    // Check auth status on service initialization
    this.store.dispatch(AuthActions.checkAuth());
  }

  // Selectors as observables
  get user$(): Observable<any> {
    return this.store.select(AuthSelectors.selectUser);
  }

  get isAuthenticated$(): Observable<boolean> {
    return this.store.select(AuthSelectors.selectIsAuthenticated);
  }

  get isLoading$(): Observable<boolean> {
    return this.store.select(AuthSelectors.selectAuthLoading);
  }

  get error$(): Observable<string | null> {
    return this.store.select(AuthSelectors.selectAuthError);
  }

  // Synchronous getters for compatibility
  get user() {
    let user: any = null;
    this.store.select(AuthSelectors.selectUser).pipe(
      map(u => user = u)
    ).subscribe().unsubscribe();
    return user;
  }

  get isAuthenticated(): boolean {
    let authenticated = false;
    this.store.select(AuthSelectors.selectIsAuthenticated).pipe(
      map(auth => authenticated = auth)
    ).subscribe().unsubscribe();
    return authenticated;
  }

  login(credentials: LoginCredentials): void {
    this.store.dispatch(AuthActions.login({ credentials }));
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }

  getToken(): string | null {
    return localStorage.getItem('todo_app_token');
  }
}
