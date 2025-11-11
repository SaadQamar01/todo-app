import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Task, TaskStatus, TaskSortField, SortDirection } from '../models/task.model';
import { AppState } from '../store';
import * as TaskActions from '../store/tasks/task.actions';
import * as TaskSelectors from '../store/tasks/task.selectors';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor(
    private store: Store<AppState>,
    private authService: AuthService
  ) {
    // Load tasks when service initializes if user is authenticated
    if (this.authService.isAuthenticated) {
      this.loadTasks();
    }
  }

  // Selectors as observables
  get allTasks$(): Observable<Task[]> {
    return this.store.select(TaskSelectors.selectAllTasks);
  }

  get loading$(): Observable<boolean> {
    return this.store.select(TaskSelectors.selectTasksLoading);
  }

  get userTasks$(): Observable<Task[]> {
    return this.store.select(TaskSelectors.selectUserTasks);
  }

  get todoTasks$(): Observable<Task[]> {
    return this.store.select(TaskSelectors.selectTodoTasks);
  }

  get completedTasks$(): Observable<Task[]> {
    return this.store.select(TaskSelectors.selectCompletedTasks);
  }

  // Synchronous getters for compatibility
  get allTasks(): Task[] {
    let tasks: Task[] = [];
    this.store.select(TaskSelectors.selectAllTasks).pipe(
      map(t => tasks = t)
    ).subscribe().unsubscribe();
    return tasks;
  }

  get loading(): boolean {
    let loading = false;
    this.store.select(TaskSelectors.selectTasksLoading).pipe(
      map(l => loading = l)
    ).subscribe().unsubscribe();
    return loading;
  }

  get userTasks(): Task[] {
    let tasks: Task[] = [];
    this.store.select(TaskSelectors.selectUserTasks).pipe(
      map(t => tasks = t)
    ).subscribe().unsubscribe();
    return tasks;
  }

  get todoTasks(): Task[] {
    let tasks: Task[] = [];
    this.store.select(TaskSelectors.selectTodoTasks).pipe(
      map(t => tasks = t)
    ).subscribe().unsubscribe();
    return tasks;
  }

  get completedTasks(): Task[] {
    let tasks: Task[] = [];
    this.store.select(TaskSelectors.selectCompletedTasks).pipe(
      map(t => tasks = t)
    ).subscribe().unsubscribe();
    return tasks;
  }

  loadTasks(): void {
    this.store.dispatch(TaskActions.loadTasks());
  }

  getTaskById(id: number): Task | undefined {
    return this.allTasks.find(task => task.id === id);
  }

  createTask(task: Omit<Task, 'id' | 'userId' | 'completed'>): void {
    this.store.dispatch(TaskActions.createTask({ task }));
  }

  updateTask(id: number, updates: Partial<Task>): void {
    this.store.dispatch(TaskActions.updateTask({ id, updates }));
  }

  deleteTask(id: number): void {
    this.store.dispatch(TaskActions.deleteTask({ id }));
  }

  updateTaskStatus(id: number, status: TaskStatus): void {
    this.store.dispatch(TaskActions.updateTaskStatus({ id, status }));
  }

  getSortedTasks(
    tasks: Task[],
    sortField: TaskSortField = 'createdAt',
    direction: SortDirection = 'desc'
  ): Task[] {
    const sorted = [...tasks].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (sortField === 'todo') {
        aValue = a.todo?.toLowerCase() || '';
        bValue = b.todo?.toLowerCase() || '';
      } else if (sortField === 'createdAt' || sortField === 'updatedAt' || sortField === 'dueDate') {
        aValue = a[sortField] ? new Date(a[sortField]!).getTime() : 0;
        bValue = b[sortField] ? new Date(b[sortField]!).getTime() : 0;
      } else if (sortField === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        aValue = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
        bValue = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
      } else {
        aValue = a[sortField] || '';
        bValue = b[sortField] || '';
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }
}
