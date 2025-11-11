import { Component, computed, signal, OnInit, OnDestroy, effect } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { toSignal } from '@angular/core/rxjs-interop';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { Task, TaskStatus, TaskSortField, SortDirection } from '../../models/task.model';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    DragDropModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatToolbarModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatTooltipModule,
    DatePipe
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.css'
})
export class TaskListComponent implements OnInit, OnDestroy {
  sortField = signal<TaskSortField>('createdAt');
  sortDirection = signal<SortDirection>('desc');
  searchQuery = signal('');
  private routerSubscription?: Subscription;

  // Convert observables to signals for reactive updates
  private todoTasksSignal;
  private completedTasksSignal;
  private userSignal;
  private loadingSignal;

  todoTasks = computed(() => {
    const tasks = this.todoTasksSignal() || [];
    const sorted = this.taskService.getSortedTasks(tasks, this.sortField(), this.sortDirection());
    return this.filterTasks(sorted);
  });

  completedTasks = computed(() => {
    const tasks = this.completedTasksSignal() || [];
    const sorted = this.taskService.getSortedTasks(tasks, this.sortField(), this.sortDirection());
    return this.filterTasks(sorted);
  });

  user = computed(() => this.userSignal());
  isLoading = computed(() => {
    // Only show loading if there are no tasks yet
    const todo = this.todoTasksSignal() || [];
    const completed = this.completedTasksSignal() || [];
    return this.loadingSignal() && todo.length === 0 && completed.length === 0;
  });

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    public router: Router
  ) {
    // Initialize signals after constructor dependencies are available
    this.todoTasksSignal = toSignal(this.taskService.todoTasks$, { initialValue: [] });
    this.completedTasksSignal = toSignal(this.taskService.completedTasks$, { initialValue: [] });
    this.userSignal = toSignal(this.authService.user$, { initialValue: null });
    this.loadingSignal = toSignal(this.taskService.loading$, { initialValue: false });
  }

  ngOnInit(): void {
    // Load tasks when component initializes if authenticated
    // Only load if we don't have tasks already (to avoid overwriting newly created tasks)
    if (this.authService.isAuthenticated) {
      const currentTasks = this.todoTasksSignal() || [];
      const completedTasks = this.completedTasksSignal() || [];
      if (currentTasks.length === 0 && completedTasks.length === 0) {
        this.taskService.loadTasks();
      }
    }

    // Reload tasks when navigating back to this route
    // But only if we don't have tasks (to preserve newly created tasks)
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url === '/tasks' && this.authService.isAuthenticated) {
          // Only reload if we have no tasks - otherwise use existing store state
          const currentTasks = this.todoTasksSignal() || [];
          const completedTasks = this.completedTasksSignal() || [];
          if (currentTasks.length === 0 && completedTasks.length === 0) {
            this.taskService.loadTasks();
          }
        }
      });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  filterTasks(tasks: Task[]): Task[] {
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return tasks;
    return tasks.filter(task => 
      task.todo?.toLowerCase().includes(query) ||
      (task.description && task.description.toLowerCase().includes(query))
    );
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  onSortFieldChange(field: TaskSortField): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  onDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      // Reordering within the same list - no need to update status
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      // Moving between lists (changing status)
      const task = event.previousContainer.data[event.previousIndex];
      const newStatus = event.container.id === 'todo-list' 
        ? TaskStatus.TODO 
        : TaskStatus.COMPLETED;
      
      // Update status in backend via NgRx first (reducer will update state)
      this.taskService.updateTaskStatus(task.id, newStatus);
      
      // Note: UI will update automatically via reactive signals when store updates
    }
  }

  onDragEnter(event: any): void {
    // Visual feedback when dragging over a drop zone
    const dropList = event.container.element.nativeElement;
    dropList.classList.add('cdk-drop-list-receiving');
  }

  onDragExit(event: any): void {
    // Remove visual feedback when leaving drop zone
    const dropList = event.container.element.nativeElement;
    dropList.classList.remove('cdk-drop-list-receiving');
  }

      deleteTask(id: number, event: Event): void {
        event.stopPropagation();
        if (confirm('Are you sure you want to delete this task?')) {
          this.taskService.deleteTask(id);
        }
      }

  logout(): void {
    this.authService.logout();
  }

  getSortIcon(field: TaskSortField): string {
    if (this.sortField() !== field) return '⇅';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }
  
  getSortIconName(field: TaskSortField): string {
    if (this.sortField() !== field) return 'swap_vert';
    return this.sortDirection() === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }
}

