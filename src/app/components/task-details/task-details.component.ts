import { Component, computed, effect } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { TaskService } from '../../services/task.service';
import { Task, TaskStatus } from '../../models/task.model';

@Component({
  selector: 'app-task-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDialogModule
  ],
  templateUrl: './task-details.component.html',
  styleUrl: './task-details.component.css'
})
export class TaskDetailsComponent {
  task = computed(() => {
    const taskId = this.route.snapshot.paramMap.get('id');
    if (!taskId) return null;
    const id = parseInt(taskId, 10);
    if (isNaN(id)) return null;
    return this.taskService.getTaskById(id);
  });

  constructor(
    private taskService: TaskService,
    public router: Router,
    private route: ActivatedRoute
  ) {
    effect(() => {
      if (this.task() === undefined) {
        this.router.navigate(['/tasks']);
      }
    });
  }

  toggleStatus(): void {
    const currentTask = this.task();
    if (!currentTask) return;

    const newStatus = currentTask.completed
      ? TaskStatus.TODO
      : TaskStatus.COMPLETED;

    this.taskService.updateTaskStatus(currentTask.id, newStatus);
  }

  deleteTask(): void {
    const currentTask = this.task();
    if (!currentTask) return;

    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(currentTask.id);
      // Navigate after a short delay to allow state update
      setTimeout(() => {
        this.router.navigate(['/tasks']);
      }, 100);
    }
  }

  getTaskId(): number | null {
    const currentTask = this.task();
    return currentTask?.id || null;
  }

  getUserId(): number | null {
    const currentTask = this.task();
    return currentTask?.userId || null;
  }

  editTask(): void {
    const currentTask = this.task();
    if (!currentTask) return;
    this.router.navigate(['/tasks', currentTask.id, 'edit']);
  }

  getStatusClass(): string {
    const currentTask = this.task();
    return currentTask?.completed ? 'completed' : 'todo';
  }

  getPriorityClass(): string {
    const currentTask = this.task();
    return currentTask?.priority ? `priority-${currentTask.priority}` : '';
  }

  isOverdue(): boolean {
    const currentTask = this.task();
    if (!currentTask?.dueDate) return false;
    return new Date(currentTask.dueDate) < new Date() && !currentTask.completed;
  }
}

