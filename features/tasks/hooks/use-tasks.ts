"use client";

import * as React from "react";

import { useAuth } from "@/components/auth-provider";

import { subscribeToTasks } from "../services/task-service";
import { Task } from "../types";

type TasksSnapshot = {
  tasks: Task[];
  loading: boolean;
  error: Error | null;
};

export function useTasks() {
  const { user, loading: authLoading } = useAuth();

  const store = React.useMemo(() => {
    const snapshotRef: React.RefObject<TasksSnapshot | null> = {
      current: {
        tasks: [],
        loading: !!user,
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

      if (user && !unsubscribeRef.current) {
        unsubscribeRef.current = subscribeToTasks(
          user.uid,
          (tasks) => {
            snapshotRef.current = { tasks, loading: false, error: null };
            emit();
          },
          (error) => {
            snapshotRef.current = {
              tasks: snapshotRef.current?.tasks ?? [],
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
      return snapshotRef.current ?? { tasks: [], loading: false, error: null };
    }

    return { subscribe, getSnapshot };
  }, [user]);

  const snapshot = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );

  return {
    ...snapshot,
    loading: authLoading || snapshot.loading,
  };
}
