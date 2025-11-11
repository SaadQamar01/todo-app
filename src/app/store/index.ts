import { ActionReducerMap } from '@ngrx/store';
import { authReducer, AuthState } from './auth/auth.reducer';
import { taskReducer, TaskState } from './tasks/task.reducer';

export interface AppState {
  auth: AuthState;
  tasks: TaskState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  tasks: taskReducer
};

