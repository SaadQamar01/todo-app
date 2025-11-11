import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import * as TaskActions from './task.actions';
import * as AuthSelectors from '../auth/auth.selectors';
import { Task, TodoApiResponse, TodosApiResponse } from '../../models/task.model';
import { AppState } from '../index';

const API_BASE_URL = 'https://dummyjson.com';

@Injectable()
export class TaskEffects {
  private actions$ = inject(Actions);
  private http = inject(HttpClient);
  private store = inject(Store<AppState>);

  loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.loadTasks),
      withLatestFrom(this.store.select(AuthSelectors.selectUser)),
      switchMap(([action, user]) => {
        // Load from localStorage first
        const localTasks = this.loadTasksFromLocalStorage(user?.id);
        
        // If we have local tasks, use them and skip API call to avoid overwriting
        // Only call API if we have no local tasks
        if (localTasks.length > 0 && user) {
          // Use local tasks directly - they are the source of truth
          return of(TaskActions.loadTasksSuccess({ tasks: localTasks }));
        }

        // Only call API if no local tasks exist
        return this.http.get<TodosApiResponse>(`${API_BASE_URL}/todos`).pipe(
          map((response) => {
            const apiTasks = response.todos.map(this.mapApiTaskToTask);
            
            // Merge with any existing local tasks (shouldn't happen, but safety check)
            if (user && localTasks.length > 0) {
              const taskMap = new Map<number, Task>();
              // Prioritize local tasks for user's tasks
              localTasks.forEach(task => {
                if (task.userId === user.id) {
                  taskMap.set(task.id, task);
                }
              });
              // Add API tasks that don't conflict with local user tasks
              apiTasks.forEach(task => {
                if (!taskMap.has(task.id) || task.userId !== user.id) {
                  taskMap.set(task.id, task);
                }
              });
              const mergedTasks = Array.from(taskMap.values());
              this.saveTasksToLocalStorage(mergedTasks, user.id);
              return TaskActions.loadTasksSuccess({ tasks: mergedTasks });
            }
            
            // Save API tasks to localStorage
            this.saveTasksToLocalStorage(apiTasks, user?.id);
            return TaskActions.loadTasksSuccess({ tasks: apiTasks });
          }),
          catchError((error) => {
            // Use local tasks on error
            if (localTasks.length === 0) {
              const freshLocalTasks = this.loadTasksFromLocalStorage(user?.id);
              return of(TaskActions.loadTasksSuccess({ tasks: freshLocalTasks }));
            }
            return of(TaskActions.loadTasksSuccess({ tasks: localTasks }));
          })
        );
      })
    )
  );

  createTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.createTask),
      withLatestFrom(this.store.select(AuthSelectors.selectUser)),
      switchMap(([action, user]) => {
        if (!user) {
          return of(TaskActions.createTaskFailure({ error: 'User not authenticated' }));
        }

        // Create task locally first (since dummyjson.com /todos/add endpoint may not work)
        // This ensures the task is always created successfully
        const localId = Date.now() + Math.floor(Math.random() * 1000);
        const newTask: Task = {
          id: localId,
          todo: action.task.todo || action.task.description || '',
          completed: false,
          userId: user.id,
          description: action.task.description,
          priority: action.task.priority,
          dueDate: action.task.dueDate,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        // Save to localStorage immediately
        this.saveTaskToLocalStorage(newTask, user.id);
        
        // Try API call, but don't fail if it errors (since we already saved locally)
        const apiTask = {
          todo: action.task.todo || action.task.description || '',
          completed: false,
          userId: user.id
        };

        return this.http.post<TodoApiResponse>(`${API_BASE_URL}/todos/add`, apiTask).pipe(
          map((response) => {
            // If API succeeds, update task with API response ID (but keep our local data)
            const apiTask: Task = {
              ...newTask,
              id: response.id, // Use API ID if available
              todo: response.todo || newTask.todo
            };
            this.saveTaskToLocalStorage(apiTask, user.id);
            return TaskActions.createTaskSuccess({ task: apiTask });
          }),
          catchError((error) => {
            // API failed, but we already created locally - just use local task
            // Silently handle the error since we have a working fallback
            return of(TaskActions.createTaskSuccess({ task: newTask }));
          })
        );
      })
    )
  );

  updateTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.updateTask),
      withLatestFrom(this.store.select(AuthSelectors.selectUser)),
      switchMap(([action, user]) => {
        if (!user) {
          return of(TaskActions.updateTaskFailure({ error: 'User not authenticated' }));
        }

        const apiUpdates: any = {};
        if (action.updates.todo !== undefined) apiUpdates.todo = action.updates.todo;
        if (action.updates.completed !== undefined) apiUpdates.completed = action.updates.completed;

        // Update locally first
        const existingTasks = this.loadTasksFromLocalStorage(user.id);
        const existingTask = existingTasks.find(t => t.id === action.id);
        if (!existingTask) {
          return of(TaskActions.updateTaskFailure({ error: 'Task not found' }));
        }

        const localUpdatedTask: Task = {
          ...existingTask,
          ...action.updates,
          id: action.id,
          updatedAt: new Date()
        };
        this.updateTaskInLocalStorage(localUpdatedTask, user.id);

        // Try API call, but don't fail if it errors (since we already updated locally)
        return this.http.put<TodoApiResponse>(`${API_BASE_URL}/todos/${action.id}`, apiUpdates).pipe(
          map((response) => {
            // If API succeeds, merge API response with our local updates
            const updatedTask: Task = {
              ...localUpdatedTask,
              todo: response.todo || localUpdatedTask.todo,
              completed: response.completed !== undefined ? response.completed : localUpdatedTask.completed
            };
            this.updateTaskInLocalStorage(updatedTask, user.id);
            return TaskActions.updateTaskSuccess({ task: updatedTask });
          }),
          catchError((error) => {
            // API failed, but we already updated locally - just use local update
            // Silently handle the error since we have a working fallback
            return of(TaskActions.updateTaskSuccess({ task: localUpdatedTask }));
          })
        );
      })
    )
  );

  deleteTask$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.deleteTask),
      withLatestFrom(this.store.select(AuthSelectors.selectUser)),
      switchMap(([action, user]) => {
        if (!user) {
          return of(TaskActions.deleteTaskFailure({ error: 'User not authenticated' }));
        }

        // Delete locally first
        this.removeTaskFromLocalStorage(action.id, user.id);

        // Try API call, but don't fail if it errors (since we already deleted locally)
        return this.http.delete<TodoApiResponse>(`${API_BASE_URL}/todos/${action.id}`).pipe(
          map(() => {
            // API succeeded, task already deleted locally
            return TaskActions.deleteTaskSuccess({ id: action.id });
          }),
          catchError((error) => {
            // API failed, but we already deleted locally - just return success
            // Silently handle the error since we have a working fallback
            return of(TaskActions.deleteTaskSuccess({ id: action.id }));
          })
        );
      })
    )
  );

  updateTaskStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.updateTaskStatus),
      switchMap(({ id, status }) => {
        const completed = status === 'completed';
        return of(TaskActions.updateTask({ id, updates: { completed } }));
      })
    )
  );

  private mapApiTaskToTask(apiTask: TodoApiResponse): Task {
    return {
      id: apiTask.id,
      todo: apiTask.todo,
      completed: apiTask.completed,
      userId: apiTask.userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private loadTasksFromLocalStorage(userId?: number): Task[] {
    if (!userId) return [];
    try {
      const key = `todo_app_tasks_${userId}`;
      const stored = localStorage.getItem(key);
      if (stored) {
        const tasks = JSON.parse(stored);
        return tasks.map((task: any) => ({
          ...task,
          createdAt: task.createdAt ? new Date(task.createdAt) : new Date(),
          updatedAt: task.updatedAt ? new Date(task.updatedAt) : new Date(),
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined
        }));
      }
    } catch (error) {
      console.warn('Failed to load tasks from localStorage:', error);
    }
    return [];
  }

  private saveTasksToLocalStorage(tasks: Task[], userId?: number): void {
    if (!userId) return;
    try {
      const key = `todo_app_tasks_${userId}`;
      localStorage.setItem(key, JSON.stringify(tasks));
    } catch (error) {
      console.warn('Failed to save tasks to localStorage:', error);
    }
  }

  private saveTaskToLocalStorage(task: Task, userId: number): void {
    const tasks = this.loadTasksFromLocalStorage(userId);
    tasks.push(task);
    this.saveTasksToLocalStorage(tasks, userId);
  }

  private updateTaskInLocalStorage(task: Task, userId: number): void {
    const tasks = this.loadTasksFromLocalStorage(userId);
    const index = tasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      tasks[index] = task;
      this.saveTasksToLocalStorage(tasks, userId);
    }
  }

  private removeTaskFromLocalStorage(taskId: number, userId: number): void {
    const tasks = this.loadTasksFromLocalStorage(userId);
    const filtered = tasks.filter(t => t.id !== taskId);
    this.saveTasksToLocalStorage(filtered, userId);
  }

}

