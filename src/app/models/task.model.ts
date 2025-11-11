export enum TaskStatus {
  TODO = 'todo',
  COMPLETED = 'completed'
}

export interface Task {
  id: number;
  todo: string; // title from API
  completed: boolean; // status from API
  userId: number;
  // Additional fields for our app
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// API response structure
export interface TodoApiResponse {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

export interface TodosApiResponse {
  todos: TodoApiResponse[];
  total: number;
  skip: number;
  limit: number;
}

export type TaskSortField = 'todo' | 'createdAt' | 'updatedAt' | 'priority' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

