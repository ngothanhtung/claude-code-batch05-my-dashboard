"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/auth-provider";

import { createTask } from "../services/task-service";
import {
  defaultTaskFormValues,
  taskFormSchema,
  TaskFormData,
} from "../lib/validation";
import { TaskFormFields } from "./task-form-fields";

export function AddTaskDialog() {
  const { user } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: defaultTaskFormValues,
  });

  React.useEffect(() => {
    if (open) {
      reset(defaultTaskFormValues);
    }
  }, [open, reset]);

  async function onSubmit(data: TaskFormData) {
    if (!user) {
      toast.error("You must be signed in to add a task");
      return;
    }

    setIsSubmitting(true);
    try {
      await createTask(user.uid, data);
      toast.success("Task created successfully");
      setOpen(false);
    } catch (error) {
      toast.error("Failed to create task");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="gap-1" />}>
        <PlusIcon className="size-4" />
        Add Task
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add Task</DialogTitle>
            <DialogDescription>
              Create a new task with the details below.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <TaskFormFields control={control} errors={errors} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
