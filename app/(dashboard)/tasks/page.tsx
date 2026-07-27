"use client";

import * as React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AddTaskDialog } from "@/features/tasks/components/add-task-dialog";
import { DeleteTaskDialog } from "@/features/tasks/components/delete-task-dialog";
import { FilterBar } from "@/features/tasks/components/filter-bar";
import { TaskDetailDialog } from "@/features/tasks/components/task-detail-dialog";
import { TasksTable } from "@/features/tasks/components/tasks-table";
import { UpdateTaskDialog } from "@/features/tasks/components/update-task-dialog";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import {
  Task,
  SortField,
  SortDirection,
  TaskFilters,
} from "@/features/tasks/types";

const defaultFilters: TaskFilters = {
  search: "",
  status: "all",
  priority: "all",
};

const defaultSort = {
  field: "dueDate" as SortField,
  direction: "desc" as SortDirection,
};

export default function TasksPage() {
  const { tasks, loading } = useTasks();
  const [filters, setFilters] = React.useState<TaskFilters>(defaultFilters);
  const [sort, setSort] = React.useState(defaultSort);
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  function handleSortChange(field: SortField) {
    setSort((current) => {
      if (current.field === field) {
        return {
          field,
          direction: current.direction === "asc" ? "desc" : "asc",
        };
      }
      return { field, direction: "asc" };
    });
  }

  function handleView(task: Task) {
    setSelectedTask(task);
    setDetailOpen(true);
  }

  function handleEdit(task: Task) {
    setSelectedTask(task);
    setEditOpen(true);
  }

  function handleDelete(task: Task) {
    setSelectedTask(task);
    setDeleteOpen(true);
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Tasks</h1>
          <p className="text-sm text-muted-foreground">
            Manage your tasks and track progress.
          </p>
        </div>
        <AddTaskDialog />
      </div>

      <FilterBar filters={filters} onFiltersChange={setFilters} />

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <TasksTable
          tasks={tasks}
          filters={filters}
          sort={sort}
          onSortChange={handleSortChange}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <TaskDetailDialog
        task={selectedTask}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      <UpdateTaskDialog
        task={selectedTask}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <DeleteTaskDialog
        task={selectedTask}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  );
}
