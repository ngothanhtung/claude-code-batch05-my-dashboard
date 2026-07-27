import { TaskComment } from "../types";

export type CommentNode = TaskComment & {
  children: CommentNode[];
};

export function buildCommentTree(comments: TaskComment[]): CommentNode[] {
  const rootNodes: CommentNode[] = [];
  const nodeMap = new Map<string, CommentNode>();

  // First pass: create nodes
  comments.forEach((comment) => {
    nodeMap.set(comment.id, { ...comment, children: [] });
  });

  // Second pass: build tree
  comments.forEach((comment) => {
    const node = nodeMap.get(comment.id);
    if (!node) return;

    if (comment.parentId && nodeMap.has(comment.parentId)) {
      const parent = nodeMap.get(comment.parentId);
      parent?.children.push(node);
    } else {
      rootNodes.push(node);
    }
  });

  return rootNodes;
}
