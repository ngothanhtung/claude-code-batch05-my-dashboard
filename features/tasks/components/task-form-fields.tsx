"use client";

import { Control, Controller, FieldErrors } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import { TaskFormData } from "../lib/validation";
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from "../lib/constants";
import { DatePickerField } from "./date-picker-field";

interface TaskFormFieldsProps {
  control: Control<TaskFormData>;
  errors: FieldErrors<TaskFormData>;
}

function RequiredMark() {
  return (
    <span className="text-destructive" aria-hidden="true">
      *
    </span>
  );
}

export function TaskFormFields({ control, errors }: TaskFormFieldsProps) {
  return (
    <div className="grid gap-4">
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="task-name">
              Name <RequiredMark />
            </FieldLabel>
            <FieldContent>
              <Input
                id="task-name"
                placeholder="Enter task name"
                aria-invalid={!!errors.name}
                {...field}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </FieldContent>
          </Field>
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="startDate"
          control={control}
          render={({ field }) => (
            <Field data-invalid={!!errors.startDate}>
              <FieldLabel htmlFor="task-start-date">
                Start Date <RequiredMark />
              </FieldLabel>
              <FieldContent>
                <DatePickerField
                  id="task-start-date"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.startDate}
                  placeholder="Pick start date"
                />
                <FieldError
                  errors={errors.startDate ? [errors.startDate] : undefined}
                />
              </FieldContent>
            </Field>
          )}
        />

        <Controller
          name="dueDate"
          control={control}
          render={({ field }) => (
            <Field data-invalid={!!errors.dueDate}>
              <FieldLabel htmlFor="task-due-date">
                Due Date <RequiredMark />
              </FieldLabel>
              <FieldContent>
                <DatePickerField
                  id="task-due-date"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.dueDate}
                  placeholder="Pick due date"
                />
                <FieldError
                  errors={errors.dueDate ? [errors.dueDate] : undefined}
                />
              </FieldContent>
            </Field>
          )}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Field data-invalid={!!errors.status}>
              <FieldLabel htmlFor="task-status">
                Status <RequiredMark />
              </FieldLabel>
              <FieldContent>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="task-status" className="w-full">
                    <SelectValue placeholder="Select status">
                      {(value: string | null) =>
                        value ? STATUS_LABELS[value as keyof typeof STATUS_LABELS] : null
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError
                  errors={errors.status ? [errors.status] : undefined}
                />
              </FieldContent>
            </Field>
          )}
        />

        <Controller
          name="priority"
          control={control}
          render={({ field }) => (
            <Field data-invalid={!!errors.priority}>
              <FieldLabel htmlFor="task-priority">
                Priority <RequiredMark />
              </FieldLabel>
              <FieldContent>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="task-priority" className="w-full">
                    <SelectValue placeholder="Select priority">
                      {(value: string | null) =>
                        value ? PRIORITY_LABELS[value as keyof typeof PRIORITY_LABELS] : null
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError
                  errors={errors.priority ? [errors.priority] : undefined}
                />
              </FieldContent>
            </Field>
          )}
        />
      </div>

      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <Field data-invalid={!!errors.description}>
            <FieldLabel htmlFor="task-description">Description</FieldLabel>
            <FieldContent>
              <Textarea
                id="task-description"
                placeholder="Enter task description"
                rows={4}
                aria-invalid={!!errors.description}
                {...field}
              />
              <FieldError
                errors={errors.description ? [errors.description] : undefined}
              />
            </FieldContent>
          </Field>
        )}
      />
    </div>
  );
}
