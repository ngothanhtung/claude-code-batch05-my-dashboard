"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { updateTask } from "../services/task-service";
import { Task } from "../types";
import { taskFormSchema, TaskFormData } from "../lib/validation";
import { TaskFormFields } from "./task-form-fields";

interface UpdateTaskDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpdateTaskDialog({
  task,
  open,
  onOpenChange,
}: UpdateTaskDialogProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      name: "",
      startDate: "",
      dueDate: "",
      status: "to_do",
      priority: "normal",
      description: "",
    },
  });

  React.useEffect(() => {
    if (task) {
      reset({
        name: task.name,
        startDate: task.startDate,
        dueDate: task.dueDate,
        status: task.status,
        priority: task.priority,
        description: task.description,
      });
    }
  }, [task, reset]);

  async function onSubmit(data: TaskFormData) {
    if (!task) return;

    setIsSubmitting(true);
    try {
      await updateTask(task.id, data);
      toast.success("Task updated successfully");
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to update task");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Update the task details below.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <TaskFormFields control={control} errors={errors} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
