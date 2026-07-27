export const TaskStatus = {
  TODO: "to_do",
  IN_PROGRESS: "in_progress",
  DONE: "done",
} as const;

export const TaskPriority = {
  HIGH: "high",
  NORMAL: "normal",
  LOW: "low",
} as const;

export type TaskStatusValue = (typeof TaskStatus)[keyof typeof TaskStatus];
export type TaskPriorityValue =
  (typeof TaskPriority)[keyof typeof TaskPriority];

export interface TaskComment {
  id: string;
  content: string;
  parentId: string | null;
  createdAt: Date;
  createdBy: string;
}

export interface Task {
  id: string;
  name: string;
  startDate: string;
  dueDate: string;
  status: TaskStatusValue;
  priority: TaskPriorityValue;
  description: string;
  createdAt: Date;
  createdBy: string;
}

export interface CreateTaskInput {
  name: string;
  startDate: string;
  dueDate: string;
  status: TaskStatusValue;
  priority: TaskPriorityValue;
  description: string;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface CreateCommentInput {
  content: string;
  parentId?: string | null;
}

export interface TaskFilters {
  search: string;
  status: TaskStatusValue | "all";
  priority: TaskPriorityValue | "all";
}

export type SortField =
  "name" | "startDate" | "dueDate" | "status" | "priority";
export type SortDirection = "asc" | "desc";

export interface SortState {
  field: SortField;
  direction: SortDirection;
}
