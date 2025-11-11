import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TaskState } from './task.reducer';
import { Task, TaskStatus } from '../../models/task.model';
import * as AuthSelectors from '../auth/auth.selectors';

export const selectTaskState = createFeatureSelector<TaskState>('tasks');

export const selectAllTasks = createSelector(
  selectTaskState,
  (state: TaskState) => state.tasks
);

export const selectTasksLoading = createSelector(
  selectTaskState,
  (state: TaskState) => state.isLoading
);

export const selectTasksError = createSelector(
  selectTaskState,
  (state: TaskState) => state.error
);

export const selectUserTasks = createSelector(
  selectAllTasks,
  AuthSelectors.selectUser,
  (tasks: Task[], user) => {
    if (!user) return [];
    return tasks.filter(task => task.userId === user.id);
  }
);

export const selectTodoTasks = createSelector(
  selectUserTasks,
  (tasks: Task[]) => tasks.filter(task => !task.completed)
);

export const selectCompletedTasks = createSelector(
  selectUserTasks,
  (tasks: Task[]) => tasks.filter(task => task.completed)
);

export const selectTaskById = (id: number) => createSelector(
  selectAllTasks,
  (tasks: Task[]) => tasks.find(task => task.id === id)
);

