import type { PillarId } from "@/lib/pillars";

export type TaskId = string;

export type Task = {
  id: TaskId;
  title: string;
  description: string | null;
  pillar: PillarId;
  date: string | null; // ISO YYYY-MM-DD (local)
  time: string | null; // HH:mm
  completed: boolean;
  reminderEnabled: boolean;
  recurring: "none" | "daily";
  notificationId: string | null;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type TaskDraft = {
  title: string;
  description?: string;
  pillar: PillarId;
  date?: string | null;
  time?: string | null;
  recurring?: "none" | "daily";
  reminderEnabled?: boolean;
};

