"use client";

import * as React from "react";
import { format } from "date-fns";
import { SendIcon } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/auth-provider";

import { useTaskComments } from "../hooks/use-task-comments";
import { addComment } from "../services/task-service";
import { Task } from "../types";
import { PRIORITY_LABELS, STATUS_LABELS } from "../lib/constants";
import { buildCommentTree } from "../lib/comments";
import { CommentItem } from "./comment-item";

interface TaskDetailDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetailDialog({
  task,
  open,
  onOpenChange,
}: TaskDetailDialogProps) {
  const { user } = useAuth();
  const { comments } = useTaskComments(task?.id ?? null);
  const [newComment, setNewComment] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);

  const commentTree = React.useMemo(
    () => buildCommentTree(comments),
    [comments],
  );

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!task || !user || !newComment.trim()) return;

    setIsSending(true);
    try {
      await addComment(task.id, user.uid, { content: newComment.trim() });
      setNewComment("");
    } catch (error) {
      toast.error("Failed to add comment");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  }

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task.name}</DialogTitle>
          <DialogDescription>
            Created on {format(task.createdAt, "MMM d, yyyy")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Status</p>
              <Badge variant={getStatusBadgeVariant(task.status)}>
                {STATUS_LABELS[task.status]}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Priority</p>
              <Badge variant={getPriorityBadgeVariant(task.priority)}>
                {PRIORITY_LABELS[task.priority]}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Start Date</p>
              <p className="font-medium">{formatDate(task.startDate)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Due Date</p>
              <p className="font-medium">{formatDate(task.dueDate)}</p>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Description</p>
            <p className="text-sm whitespace-pre-wrap">
              {task.description || "No description provided."}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">Comments</p>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <Field className="flex-1">
                <FieldLabel htmlFor="new-comment" className="sr-only">
                  New comment
                </FieldLabel>
                <FieldContent>
                  <Textarea
                    id="new-comment"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={2}
                    className="min-h-0"
                  />
                </FieldContent>
              </Field>
              <Button
                type="submit"
                size="icon"
                disabled={isSending || !newComment.trim()}
              >
                <SendIcon className="size-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>

            <div className="space-y-2">
              {commentTree.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No comments yet.
                </p>
              )}
              {commentTree.map((node) => (
                <CommentItem key={node.id} task={task} node={node} />
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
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
