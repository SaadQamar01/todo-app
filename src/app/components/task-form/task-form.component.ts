import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatError } from '@angular/material/form-field';
import { Store } from '@ngrx/store';
import { filter, take, skip } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { sanitizeInput, validateTaskText } from '../../utils/sanitize.util';
import { AppState } from '../../store';
import * as TaskSelectors from '../../store/tasks/task.selectors';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css'
})
export class TaskFormComponent implements OnInit, OnDestroy {
  taskForm!: FormGroup;
  isEditMode = signal(false);
  taskId = signal<number | null>(null);
  error = signal('');
  isLoading = signal(false);
  private createTaskSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private router: Router,
    private route: ActivatedRoute,
    private store: Store<AppState>
  ) {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    if (this.createTaskSubscription) {
      this.createTaskSubscription.unsubscribe();
    }
  }

  ngOnInit(): void {
    const taskId = this.route.snapshot.paramMap.get('id');
    if (taskId && this.route.snapshot.url.some(segment => segment.path === 'edit')) {
      this.isEditMode.set(true);
      const id = parseInt(taskId, 10);
      if (!isNaN(id)) {
        this.taskId.set(id);
        this.loadTask(id);
      }
    }
  }

  initializeForm(): void {
    this.taskForm = this.fb.group({
      todo: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(500)]],
      description: ['', [Validators.maxLength(2000)]],
      completed: [false],
      priority: [''],
      dueDate: [null]
    });
  }

  loadTask(id: number): void {
    const task = this.taskService.getTaskById(id);
    if (task) {
      this.taskForm.patchValue({
        todo: task.todo || '',
        description: task.description || '',
        completed: task.completed || false,
        priority: task.priority || '',
        dueDate: task.dueDate ? new Date(task.dueDate) : null
      });
    } else {
      this.router.navigate(['/tasks']);
    }
  }

  get todoControl() {
    return this.taskForm.get('todo');
  }

  get descriptionControl() {
    return this.taskForm.get('description');
  }

  get completedControl() {
    return this.taskForm.get('completed');
  }

  get priorityControl() {
    return this.taskForm.get('priority');
  }

  get dueDateControl() {
    return this.taskForm.get('dueDate');
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      this.error.set('Please fill in all required fields correctly.');
      return;
    }

    this.isLoading.set(true);
    this.error.set('');

    const formValue = this.taskForm.value;
    
    // Sanitize inputs
    const sanitizedTodo = sanitizeInput(formValue.todo?.trim() || '');
    const sanitizedDescription = formValue.description?.trim() 
      ? sanitizeInput(formValue.description.trim()) 
      : undefined;
    
    // Validate task text
    if (!validateTaskText(sanitizedTodo, 500)) {
      this.error.set('Task description must be between 1 and 500 characters.');
      this.isLoading.set(false);
      return;
    }
    
    if (sanitizedDescription && !validateTaskText(sanitizedDescription, 2000)) {
      this.error.set('Detailed description must be less than 2000 characters.');
      this.isLoading.set(false);
      return;
    }
    
    const taskData: Omit<Task, 'id' | 'userId'> = {
      todo: sanitizedTodo,
      completed: formValue.completed || false,
      description: sanitizedDescription,
      priority: formValue.priority || undefined,
      dueDate: formValue.dueDate ? new Date(formValue.dueDate) : undefined
    };

    if (this.isEditMode() && this.taskId()) {
      // Store initial task count
      const taskId = this.taskId()!;
      
      // Update the task
      this.taskService.updateTask(taskId, taskData);
      
      // Subscribe to tasks store to wait for task to be updated
      this.createTaskSubscription = this.store.select(TaskSelectors.selectAllTasks).pipe(
        skip(1), // Skip the current value
        filter(tasks => {
          const updatedTask = tasks.find(t => t.id === taskId);
          return updatedTask !== undefined && 
                 updatedTask.todo === taskData.todo &&
                 updatedTask.completed === taskData.completed;
        }),
        take(1)
      ).subscribe(() => {
        this.isLoading.set(false);
        this.router.navigate(['/tasks']);
      });
      
      // Fallback: navigate after 1.5 seconds
      setTimeout(() => {
        if (this.createTaskSubscription && !this.createTaskSubscription.closed) {
          this.createTaskSubscription.unsubscribe();
        }
        this.isLoading.set(false);
        this.router.navigate(['/tasks']);
      }, 1500);
    } else {
      // Store initial task count
      const initialTaskCount = this.taskService.allTasks.length;
      
      // Create the task
      this.taskService.createTask(taskData);
      
      // Subscribe to tasks store to wait for new task to be added
      this.createTaskSubscription = this.store.select(TaskSelectors.selectAllTasks).pipe(
        skip(1), // Skip the current value
        filter(tasks => tasks.length > initialTaskCount),
        take(1)
      ).subscribe(() => {
        this.isLoading.set(false);
        this.router.navigate(['/tasks']);
      });
      
      // Fallback: navigate after 1.5 seconds if task wasn't added
      setTimeout(() => {
        if (this.createTaskSubscription && !this.createTaskSubscription.closed) {
          this.createTaskSubscription.unsubscribe();
        }
        this.isLoading.set(false);
        this.router.navigate(['/tasks']);
      }, 1500);
    }
  }

  cancel(): void {
    if (this.isEditMode() && this.taskId()) {
      this.router.navigate(['/tasks', this.taskId()]);
    } else {
      this.router.navigate(['/tasks']);
    }
  }

  getErrorMessage(controlName: string): string {
    const control = this.taskForm.get(controlName);
    if (control?.hasError('required')) {
      return `${controlName === 'todo' ? 'Task description' : 'This field'} is required`;
    }
    if (control?.hasError('minlength')) {
      return `Minimum length is ${control.errors?.['minlength'].requiredLength} characters`;
    }
    if (control?.hasError('maxlength')) {
      return `Maximum length is ${control.errors?.['maxlength'].requiredLength} characters`;
    }
    return '';
  }
}

