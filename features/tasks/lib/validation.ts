import { addDays, format } from "date-fns";
import { z } from "zod";

import { TaskPriority, TaskStatus } from "../types";

export const taskFormSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    startDate: z.string().min(1, "Start date is required"),
    dueDate: z.string().min(1, "Due date is required"),
    status: z.enum([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE]),
    priority: z.enum([
      TaskPriority.HIGH,
      TaskPriority.NORMAL,
      TaskPriority.LOW,
    ]),
    description: z.string(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true;
      return new Date(data.dueDate) > new Date(data.startDate);
    },
    {
      message: "Due date must be after start date",
      path: ["dueDate"],
    },
  );

export type TaskFormData = z.infer<typeof taskFormSchema>;

function formatDateString(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export const defaultTaskFormValues: TaskFormData = {
  name: "",
  startDate: formatDateString(new Date()),
  dueDate: formatDateString(addDays(new Date(), 2)),
  status: TaskStatus.TODO,
  priority: TaskPriority.NORMAL,
  description: "",
};
