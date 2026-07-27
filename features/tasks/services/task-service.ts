import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import {
  CreateCommentInput,
  CreateTaskInput,
  Task,
  TaskComment,
  UpdateTaskInput,
} from "../types";

const TASKS_COLLECTION = "tasks";
const COMMENTS_SUBCOLLECTION = "comments";

function toTask(docId: string, data: unknown): Task {
  const d = data as Record<string, unknown>;
  return {
    id: docId,
    name: String(d.name ?? ""),
    startDate: String(d.startDate ?? ""),
    dueDate: String(d.dueDate ?? ""),
    status: d.status as Task["status"],
    priority: d.priority as Task["priority"],
    description: String(d.description ?? ""),
    createdAt:
      d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
    createdBy: String(d.createdBy ?? ""),
  };
}

function toComment(docId: string, data: unknown): TaskComment {
  const d = data as Record<string, unknown>;
  return {
    id: docId,
    content: String(d.content ?? ""),
    parentId: d.parentId ? String(d.parentId) : null,
    createdAt:
      d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
    createdBy: String(d.createdBy ?? ""),
  };
}

function taskCollectionRef() {
  return collection(db, TASKS_COLLECTION);
}

function taskDocRef(taskId: string) {
  return doc(db, TASKS_COLLECTION, taskId);
}

function commentsCollectionRef(taskId: string) {
  return collection(db, TASKS_COLLECTION, taskId, COMMENTS_SUBCOLLECTION);
}

function commentDocRef(taskId: string, commentId: string) {
  return doc(db, TASKS_COLLECTION, taskId, COMMENTS_SUBCOLLECTION, commentId);
}

export function subscribeToTasks(
  userId: string,
  callback: (tasks: Task[]) => void,
  onError?: (error: Error) => void,
) {
  const q = taskCollectionRef();

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs
        .map((d) => toTask(d.id, d.data()))
        .filter((task) => task.createdBy === userId);
      callback(tasks);
    },
    (error) => {
      onError?.(error);
    },
  );
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  const snapshot = await getDoc(taskDocRef(taskId));
  if (!snapshot.exists()) {
    return null;
  }
  return toTask(snapshot.id, snapshot.data());
}

export async function createTask(
  userId: string,
  input: CreateTaskInput,
): Promise<Task> {
  const docRef = await addDoc(taskCollectionRef(), {
    ...input,
    createdAt: serverTimestamp(),
    createdBy: userId,
  });
  return {
    id: docRef.id,
    ...input,
    createdAt: new Date(),
    createdBy: userId,
  };
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput,
): Promise<void> {
  await updateDoc(taskDocRef(taskId), {
    ...input,
  });
}

export async function deleteTask(taskId: string): Promise<void> {
  // Firestore requires deleting subcollections explicitly; batch delete comments first.
  const commentsSnapshot = await getDocs(commentsCollectionRef(taskId));
  const deleteComments = commentsSnapshot.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deleteComments);
  await deleteDoc(taskDocRef(taskId));
}

export function subscribeToComments(
  taskId: string,
  callback: (comments: TaskComment[]) => void,
  onError?: (error: Error) => void,
) {
  const q = commentsCollectionRef(taskId);

  return onSnapshot(
    q,
    (snapshot) => {
      const comments = snapshot.docs.map((d) => toComment(d.id, d.data()));
      callback(comments);
    },
    (error) => {
      onError?.(error);
    },
  );
}

export async function addComment(
  taskId: string,
  userId: string,
  input: CreateCommentInput,
): Promise<TaskComment> {
  const docRef = await addDoc(commentsCollectionRef(taskId), {
    content: input.content,
    parentId: input.parentId ?? null,
    createdAt: serverTimestamp(),
    createdBy: userId,
  });
  return {
    id: docRef.id,
    content: input.content,
    parentId: input.parentId ?? null,
    createdAt: new Date(),
    createdBy: userId,
  };
}

export async function deleteComment(
  taskId: string,
  commentId: string,
): Promise<void> {
  await deleteDoc(commentDocRef(taskId, commentId));
}
