"use client";

import * as React from "react";
import { format } from "date-fns";
import { MessageSquareIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/auth-provider";

import { addComment, deleteComment } from "../services/task-service";
import { Task } from "../types";
import { CommentNode } from "../lib/comments";

interface CommentItemProps {
  task: Task;
  node: CommentNode;
  depth?: number;
}

export function CommentItem({ task, node, depth = 0 }: CommentItemProps) {
  const { user } = useAuth();
  const [replying, setReplying] = React.useState(false);
  const [replyContent, setReplyContent] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !replyContent.trim()) return;

    setIsSending(true);
    try {
      await addComment(task.id, user.uid, {
        content: replyContent.trim(),
        parentId: node.id,
      });
      setReplyContent("");
      setReplying(false);
    } catch (error) {
      toast.error("Failed to add reply");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  }

  async function handleDelete() {
    try {
      await deleteComment(task.id, node.id);
      toast.success("Comment deleted");
    } catch (error) {
      toast.error("Failed to delete comment");
      console.error(error);
    }
  }

  return (
    <div
      className="space-y-2"
      style={{ marginLeft: depth > 0 ? `${depth * 24}px` : undefined }}
    >
      <div className="rounded-lg border p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-sm whitespace-pre-wrap">{node.content}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {format(node.createdAt, "MMM d, yyyy h:mm a")}
            </p>
          </div>
          {user?.uid === node.createdBy && (
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-destructive hover:text-destructive"
              onClick={handleDelete}
            >
              <Trash2Icon className="size-3.5" />
              <span className="sr-only">Delete comment</span>
            </Button>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-auto gap-1 px-1 py-1 text-xs"
            onClick={() => setReplying((prev) => !prev)}
          >
            {replying ? (
              <XIcon className="size-3.5" />
            ) : (
              <MessageSquareIcon className="size-3.5" />
            )}
            {replying ? "Cancel" : "Reply"}
          </Button>
        </div>

        {replying && (
          <form onSubmit={handleReply} className="mt-3 flex gap-2">
            <Field className="flex-1">
              <FieldLabel htmlFor={`reply-${node.id}`} className="sr-only">
                Reply to comment
              </FieldLabel>
              <FieldContent>
                <Textarea
                  id={`reply-${node.id}`}
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={2}
                  className="min-h-0"
                />
              </FieldContent>
            </Field>
            <Button
              type="submit"
              size="sm"
              disabled={isSending || !replyContent.trim()}
            >
              Reply
            </Button>
          </form>
        )}
      </div>

      {node.children.length > 0 && (
        <div className="space-y-2">
          {node.children.map((child) => (
            <CommentItem
              key={child.id}
              task={task}
              node={child}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
