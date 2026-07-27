"use client";

import { SearchIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { TaskFilters, TaskPriorityValue, TaskStatusValue } from "../types";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../lib/constants";

interface FilterBarProps {
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
}

const ALL_VALUE = "all";

export function FilterBar({ filters, onFiltersChange }: FilterBarProps) {
  const hasFilters =
    filters.search ||
    filters.status !== ALL_VALUE ||
    filters.priority !== ALL_VALUE;

  function update<K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) {
    onFiltersChange({ ...filters, [key]: value });
  }

  function clearFilters() {
    onFiltersChange({
      search: "",
      status: ALL_VALUE,
      priority: ALL_VALUE,
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="relative flex-1">
        <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name..."
          value={filters.search}
          onChange={(e) => update("search", e.target.value)}
          className="pl-8"
        />
      </div>

      <Select
        value={filters.status}
        onValueChange={(value) =>
          update("status", value as TaskStatusValue | typeof ALL_VALUE)
        }
      >
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority}
        onValueChange={(value) =>
          update("priority", value as TaskPriorityValue | typeof ALL_VALUE)
        }
      >
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="All priorities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>All priorities</SelectItem>
          {PRIORITY_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="gap-1"
        >
          <XIcon className="size-4" />
          Clear
        </Button>
      )}
    </div>
  );
}
