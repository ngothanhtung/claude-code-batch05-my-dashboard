"use client";

import { differenceInCalendarDays, format } from "date-fns";
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  EyeIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Task, SortDirection, SortField, TaskFilters } from "../types";
import { PRIORITY_LABELS, STATUS_LABELS } from "../lib/constants";

interface TasksTableProps {
  tasks: Task[];
  filters: TaskFilters;
  sort: { field: SortField; direction: SortDirection };
  onSortChange: (field: SortField) => void;
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const SORTABLE_COLUMNS: { field: SortField; label: string }[] = [
  { field: "name", label: "Name" },
  { field: "startDate", label: "Start Date" },
  { field: "dueDate", label: "Due Date" },
  { field: "status", label: "Status" },
  { field: "priority", label: "Priority" },
];

export function TasksTable({
  tasks,
  filters,
  sort,
  onSortChange,
  onView,
  onEdit,
  onDelete,
}: TasksTableProps) {
  const filteredTasks = getFilteredAndSortedTasks(tasks, filters, sort);

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-center">No.</TableHead>
            {SORTABLE_COLUMNS.map(({ field, label }) => (
              <TableHead key={field}>
                <SortableHeader
                  field={field}
                  label={label}
                  sort={sort}
                  onSort={() => onSortChange(field)}
                />
              </TableHead>
            ))}
            <TableHead className="text-center">Warning</TableHead>
            <TableHead className="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredTasks.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={SORTABLE_COLUMNS.length + 3}
                className="h-32 text-center text-muted-foreground"
              >
                No tasks found.
              </TableCell>
            </TableRow>
          )}
          {filteredTasks.map((task, index) => (
            <TableRow key={task.id}>
              <TableCell className="text-center font-medium">
                {index + 1}
              </TableCell>
              <TableCell className="max-w-50 truncate font-medium">
                {task.name}
              </TableCell>
              <TableCell>{formatDate(task.startDate)}</TableCell>
              <TableCell>{formatDate(task.dueDate)}</TableCell>
              <TableCell>
                <Badge variant={getStatusBadgeVariant(task.status)}>
                  {STATUS_LABELS[task.status]}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={getPriorityBadgeVariant(task.priority)}>
                  {PRIORITY_LABELS[task.priority]}
                </Badge>
              </TableCell>
              <TableCell className="text-center">
                <WarningBadge dueDate={task.dueDate} />
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-xs" />}
                  >
                    <MoreHorizontalIcon className="size-4" />
                    <span className="sr-only">Open actions</span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onView(task)}>
                      <EyeIcon className="mr-2 size-4" />
                      View details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(task)}>
                      <PencilIcon className="mr-2 size-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(task)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2Icon className="mr-2 size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SortableHeader({
  field,
  label,
  sort,
  onSort,
}: {
  field: SortField;
  label: string;
  sort: { field: SortField; direction: SortDirection };
  onSort: () => void;
}) {
  const active = sort.field === field;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onSort}
      className="-ml-2 h-auto gap-1 p-2 font-medium"
    >
      {label}
      {active ? (
        sort.direction === "asc" ? (
          <ArrowUpIcon className="size-3.5" />
        ) : (
          <ArrowDownIcon className="size-3.5" />
        )
      ) : (
        <ArrowUpDownIcon className="size-3.5 text-muted-foreground" />
      )}
    </Button>
  );
}

function getFilteredAndSortedTasks(
  tasks: Task[],
  filters: TaskFilters,
  sort: { field: SortField; direction: SortDirection },
): Task[] {
  const filtered = tasks.filter((task) => {
    const matchesSearch =
      !filters.search ||
      task.name.toLowerCase().includes(filters.search.toLowerCase());
    const matchesStatus =
      filters.status === "all" || task.status === filters.status;
    const matchesPriority =
      filters.priority === "all" || task.priority === filters.priority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return [...filtered].sort((a, b) => {
    const direction = sort.direction === "asc" ? 1 : -1;

    switch (sort.field) {
      case "name":
        return a.name.localeCompare(b.name) * direction;
      case "startDate":
        return compareDates(a.startDate, b.startDate) * direction;
      case "dueDate":
        return compareDates(a.dueDate, b.dueDate) * direction;
      case "status":
        return a.status.localeCompare(b.status) * direction;
      case "priority": {
        const priorityOrder = { high: 0, normal: 1, low: 2 };
        return (
          (priorityOrder[a.priority] - priorityOrder[b.priority]) * direction
        );
      }
      default:
        return 0;
    }
  });
}

function compareDates(a: string, b: string): number {
  return new Date(a).getTime() - new Date(b).getTime();
}

function formatDate(dateString: string) {
  if (!dateString) return "—";
  return format(new Date(dateString), "yyyy-MM-dd");
}

function getStatusBadgeVariant(
  status: Task["status"],
): React.ComponentProps<typeof Badge>["variant"] {
  switch (status) {
    case "done":
      return "default";
    case "in_progress":
      return "secondary";
    default:
      return "outline";
  }
}

function getPriorityBadgeVariant(
  priority: Task["priority"],
): React.ComponentProps<typeof Badge>["variant"] {
  switch (priority) {
    case "high":
      return "destructive";
    case "normal":
      return "secondary";
    default:
      return "outline";
  }
}

interface WarningBadgeProps {
  dueDate: string;
}

function WarningBadge({ dueDate }: WarningBadgeProps) {
  const warning = getDueDateWarning(dueDate);

  if (!warning) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <Badge
      variant="outline"
      className={
        warning.variant === "overdue"
          ? "border-destructive text-destructive"
          : "border-emerald-600 text-emerald-600"
      }
    >
      {warning.label}
    </Badge>
  );
}

function getDueDateWarning(dueDateString: string) {
  if (!dueDateString) return null;

  const dueDate = parseLocalDate(dueDateString);
  const today = startOfTodayLocal();
  const diff = differenceInCalendarDays(dueDate, today);

  if (diff < 0) {
    return {
      variant: "overdue" as const,
      label: `Quá hạn ${Math.abs(diff)} ngày`,
    };
  }

  if (diff > 0) {
    return {
      variant: "remaining" as const,
      label: `Còn ${diff} ngày`,
    };
  }

  return {
    variant: "due-today" as const,
    label: "Đến hạn hôm nay",
  };
}

function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function startOfTodayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
