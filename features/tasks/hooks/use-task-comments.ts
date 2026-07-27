"use client";

import * as React from "react";

import { subscribeToComments } from "../services/task-service";
import { TaskComment } from "../types";

type CommentsSnapshot = {
  comments: TaskComment[];
  loading: boolean;
  error: Error | null;
};

export function useTaskComments(taskId: string | null) {
  const store = React.useMemo(() => {
    const snapshotRef: React.RefObject<CommentsSnapshot | null> = {
      current: {
        comments: [],
        loading: !!taskId,
        error: null,
      },
    };
    const listenersRef: React.RefObject<Set<() => void> | null> = {
      current: new Set(),
    };
    const unsubscribeRef: React.RefObject<(() => void) | null> = {
      current: null,
    };

    function emit() {
      listenersRef.current?.forEach((listener) => listener());
    }

    function subscribe(listener: () => void) {
      listenersRef.current?.add(listener);

      if (taskId && !unsubscribeRef.current) {
        unsubscribeRef.current = subscribeToComments(
          taskId,
          (comments) => {
            snapshotRef.current = { comments, loading: false, error: null };
            emit();
          },
          (error) => {
            snapshotRef.current = {
              comments: snapshotRef.current?.comments ?? [],
              loading: false,
              error,
            };
            emit();
          },
        );
      }

      return () => {
        listenersRef.current?.delete(listener);
        if (listenersRef.current?.size === 0 && unsubscribeRef.current) {
          unsubscribeRef.current();
          unsubscribeRef.current = null;
        }
      };
    }

    function getSnapshot() {
      return (
        snapshotRef.current ?? { comments: [], loading: false, error: null }
      );
    }

    return { subscribe, getSnapshot };
  }, [taskId]);

  const snapshot = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );

  return snapshot;
}
