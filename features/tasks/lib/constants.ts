import {
  TaskPriority,
  TaskPriorityValue,
  TaskStatus,
  TaskStatusValue,
} from "../types";

export const STATUS_OPTIONS = [
  { value: TaskStatus.TODO, label: "To do" },
  { value: TaskStatus.IN_PROGRESS, label: "In progress" },
  { value: TaskStatus.DONE, label: "Done" },
];

export const PRIORITY_OPTIONS = [
  { value: TaskPriority.HIGH, label: "High" },
  { value: TaskPriority.NORMAL, label: "Normal" },
  { value: TaskPriority.LOW, label: "Low" },
];

export const STATUS_LABELS: Record<TaskStatusValue, string> = {
  [TaskStatus.TODO]: "To do",
  [TaskStatus.IN_PROGRESS]: "In progress",
  [TaskStatus.DONE]: "Done",
};

export const PRIORITY_LABELS: Record<TaskPriorityValue, string> = {
  [TaskPriority.HIGH]: "High",
  [TaskPriority.NORMAL]: "Normal",
  [TaskPriority.LOW]: "Low",
};
