import { createAction, props } from '@ngrx/store';
import { User, LoginCredentials } from '../../models/user.model';

// Login Actions
export const login = createAction(
  '[Auth] Login',
  props<{ credentials: LoginCredentials }>()
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ user: User; token: string }>()
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: string }>()
);

// Logout Actions
export const logout = createAction('[Auth] Logout');

export const logoutSuccess = createAction('[Auth] Logout Success');

// Check Auth Status
export const checkAuth = createAction('[Auth] Check Auth Status');

export const setUser = createAction(
  '[Auth] Set User',
  props<{ user: User | null }>()
);

