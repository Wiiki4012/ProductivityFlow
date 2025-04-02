import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Task priorities
export const TASK_PRIORITIES = ["high", "medium", "low"] as const;

// Task statuses
export const TASK_STATUSES = ["pending", "in_progress", "completed", "rescheduled", "deleted"] as const;

// Task schema
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority").notNull(),
  status: text("status").notNull().default("pending"),
  dueDate: timestamp("due_date"),
  category: text("category"),
  pomodoroEstimate: integer("pomodoro_estimate").notNull().default(1),
  pomodoroCompleted: integer("pomodoro_completed").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  reflection: text("reflection"),
  rescheduleReason: text("reschedule_reason"),
  deleteReason: text("delete_reason"),
});

// Pomodoro session schema
export const pomodoroSessions = pgTable("pomodoro_sessions", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration").notNull(), // in seconds
  completed: boolean("completed").notNull().default(false),
  interrupted: boolean("interrupted").notNull().default(false),
});

// User preferences schema
export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  pomodoroLength: integer("pomodoro_length").notNull().default(25 * 60), // 25 minutes in seconds
  shortBreakLength: integer("short_break_length").notNull().default(5 * 60), // 5 minutes in seconds
  longBreakLength: integer("long_break_length").notNull().default(15 * 60), // 15 minutes in seconds
  longBreakInterval: integer("long_break_interval").notNull().default(4), // Every 4 pomodoros
  autoStartBreaks: boolean("auto_start_breaks").notNull().default(true),
  autoStartPomodoros: boolean("auto_start_pomodoros").notNull().default(false),
});

// Analytics data schema
export const analyticsData = pgTable("analytics_data", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull(),
  tasksCompleted: integer("tasks_completed").notNull().default(0),
  tasksRescheduled: integer("tasks_rescheduled").notNull().default(0),
  tasksDeleted: integer("tasks_deleted").notNull().default(0),
  focusTimeInSeconds: integer("focus_time_in_seconds").notNull().default(0),
  categoriesBreakdown: json("categories_breakdown").notNull().$type<Record<string, number>>(),
});

// Insert schemas
export const insertTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  description: true,
  priority: true,
  status: true,
  dueDate: true,
  category: true,
  pomodoroEstimate: true,
});

export const insertPomodoroSessionSchema = createInsertSchema(pomodoroSessions).pick({
  taskId: true,
  startTime: true,
  duration: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).pick({
  pomodoroLength: true,
  shortBreakLength: true,
  longBreakLength: true,
  longBreakInterval: true,
  autoStartBreaks: true,
  autoStartPomodoros: true,
});

export const insertAnalyticsDataSchema = createInsertSchema(analyticsData).pick({
  date: true,
  tasksCompleted: true,
  tasksRescheduled: true,
  tasksDeleted: true,
  focusTimeInSeconds: true,
  categoriesBreakdown: true,
});

// Types
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type PomodoroSession = typeof pomodoroSessions.$inferSelect;
export type InsertPomodoroSession = z.infer<typeof insertPomodoroSessionSchema>;

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;

export type AnalyticsData = typeof analyticsData.$inferSelect;
export type InsertAnalyticsData = z.infer<typeof insertAnalyticsDataSchema>;

// Validation schemas
export const taskValidationSchema = insertTaskSchema.extend({
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES).optional(),
  dueDate: z.string().nullable().optional(),
  reflection: z.string().optional(),
  rescheduleReason: z.string().optional(),
  deleteReason: z.string().optional(),
});

export const completeTaskSchema = z.object({
  reflection: z.string().optional(),
});

export const rescheduleTaskSchema = z.object({
  rescheduleReason: z.string().min(1, "Please provide a reason for rescheduling"),
  newDueDate: z.string().min(1, "Please select a new due date"),
});

export const deleteTaskSchema = z.object({
  deleteReason: z.string().min(1, "Please provide a reason for deletion"),
});

export const updatePomodoroSessionSchema = z.object({
  endTime: z.string(),
  completed: z.boolean(),
  interrupted: z.boolean().optional(),
});

export const updateUserPreferencesSchema = insertUserPreferencesSchema;
