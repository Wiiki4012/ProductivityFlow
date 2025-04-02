import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  taskValidationSchema,
  completeTaskSchema,
  rescheduleTaskSchema,
  deleteTaskSchema,
  updatePomodoroSessionSchema,
  updateUserPreferencesSchema,
  insertTaskSchema,
  insertPomodoroSessionSchema,
  insertUserPreferencesSchema,
  insertAnalyticsDataSchema
} from "@shared/schema";
import { format, startOfWeek, endOfWeek, parse } from "date-fns";

export async function registerRoutes(app: Express): Promise<Server> {
  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Error fetching tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const task = await storage.getTaskById(id);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Error fetching task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedData = taskValidationSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ message: "Invalid task data", error });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = taskValidationSchema.partial().parse(req.body);
      
      const updatedTask = await storage.updateTask(id, validatedData);
      
      if (!updatedTask) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.json(updatedTask);
    } catch (error) {
      res.status(400).json({ message: "Invalid task data", error });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteTask(id);
      
      if (!success) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Error deleting task" });
    }
  });

  // Task completion endpoint
  app.post("/api/tasks/:id/complete", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = completeTaskSchema.parse(req.body);
      
      const task = await storage.getTaskById(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      const updatedTask = await storage.updateTask(id, {
        status: "completed",
        reflection: validatedData.reflection || null
      });
      
      // Update analytics if we have data for today
      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");
      
      const analyticsEntries = await storage.getAnalyticsData();
      const todayEntry = analyticsEntries.find(entry => {
        return format(new Date(entry.date), "yyyy-MM-dd") === todayStr;
      });
      
      if (todayEntry) {
        await storage.updateAnalyticsData(todayEntry.id, {
          tasksCompleted: todayEntry.tasksCompleted + 1,
          categoriesBreakdown: {
            ...todayEntry.categoriesBreakdown,
            [task.category || "uncategorized"]: (todayEntry.categoriesBreakdown[task.category || "uncategorized"] || 0) + 1
          }
        });
      } else {
        // Create a new analytics entry for today
        const categoriesBreakdown: Record<string, number> = {};
        categoriesBreakdown[task.category || "uncategorized"] = 1;
        
        await storage.createAnalyticsData({
          date: today,
          tasksCompleted: 1,
          tasksRescheduled: 0,
          tasksDeleted: 0,
          focusTimeInSeconds: 0,
          categoriesBreakdown
        });
      }
      
      res.json(updatedTask);
    } catch (error) {
      res.status(400).json({ message: "Invalid completion data", error });
    }
  });

  // Task reschedule endpoint
  app.post("/api/tasks/:id/reschedule", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = rescheduleTaskSchema.parse(req.body);
      
      const task = await storage.getTaskById(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      const updatedTask = await storage.updateTask(id, {
        status: "rescheduled",
        dueDate: new Date(validatedData.newDueDate),
        rescheduleReason: validatedData.rescheduleReason
      });
      
      // Update analytics
      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");
      
      const analyticsEntries = await storage.getAnalyticsData();
      const todayEntry = analyticsEntries.find(entry => {
        return format(new Date(entry.date), "yyyy-MM-dd") === todayStr;
      });
      
      if (todayEntry) {
        await storage.updateAnalyticsData(todayEntry.id, {
          tasksRescheduled: todayEntry.tasksRescheduled + 1
        });
      } else {
        // Create a new analytics entry for today
        await storage.createAnalyticsData({
          date: today,
          tasksCompleted: 0,
          tasksRescheduled: 1,
          tasksDeleted: 0,
          focusTimeInSeconds: 0,
          categoriesBreakdown: {}
        });
      }
      
      res.json(updatedTask);
    } catch (error) {
      res.status(400).json({ message: "Invalid reschedule data", error });
    }
  });

  // Task deletion endpoint with reason
  app.post("/api/tasks/:id/delete-with-reason", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = deleteTaskSchema.parse(req.body);
      
      const task = await storage.getTaskById(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      const updatedTask = await storage.updateTask(id, {
        status: "deleted",
        deleteReason: validatedData.deleteReason
      });
      
      // Update analytics
      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");
      
      const analyticsEntries = await storage.getAnalyticsData();
      const todayEntry = analyticsEntries.find(entry => {
        return format(new Date(entry.date), "yyyy-MM-dd") === todayStr;
      });
      
      if (todayEntry) {
        await storage.updateAnalyticsData(todayEntry.id, {
          tasksDeleted: todayEntry.tasksDeleted + 1
        });
      } else {
        // Create a new analytics entry for today
        await storage.createAnalyticsData({
          date: today,
          tasksCompleted: 0,
          tasksRescheduled: 0,
          tasksDeleted: 1,
          focusTimeInSeconds: 0,
          categoriesBreakdown: {}
        });
      }
      
      res.json(updatedTask);
    } catch (error) {
      res.status(400).json({ message: "Invalid deletion data", error });
    }
  });

  // Pomodoro session routes
  app.get("/api/pomodoro-sessions", async (req, res) => {
    try {
      const taskId = req.query.taskId ? parseInt(req.query.taskId as string) : undefined;
      
      let sessions;
      if (taskId) {
        sessions = await storage.getPomodoroSessionsByTaskId(taskId);
      } else {
        sessions = await storage.getPomodoroSessions();
      }
      
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Error fetching pomodoro sessions" });
    }
  });

  app.post("/api/pomodoro-sessions", async (req, res) => {
    try {
      const validatedData = insertPomodoroSessionSchema.parse(req.body);
      const session = await storage.createPomodoroSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid pomodoro session data", error });
    }
  });

  app.patch("/api/pomodoro-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = updatePomodoroSessionSchema.parse(req.body);
      
      const session = await storage.getPomodoroSessionById(id);
      if (!session) {
        return res.status(404).json({ message: "Pomodoro session not found" });
      }
      
      const endTime = new Date(validatedData.endTime);
      const startTime = new Date(session.startTime);
      
      // Calculate actual duration in seconds
      const actualDuration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
      
      const updatedSession = await storage.updatePomodoroSession(id, {
        endTime,
        completed: validatedData.completed,
        interrupted: validatedData.interrupted || false
      });
      
      // If completed successfully, increment pomodoro count for the task
      if (validatedData.completed && session.taskId) {
        const task = await storage.getTaskById(session.taskId);
        if (task) {
          await storage.updateTask(task.id, {
            pomodoroCompleted: (task.pomodoroCompleted || 0) + 1
          });
        }
      }
      
      // Update focus time in analytics
      if (validatedData.completed) {
        const today = new Date();
        const todayStr = format(today, "yyyy-MM-dd");
        
        const analyticsEntries = await storage.getAnalyticsData();
        const todayEntry = analyticsEntries.find(entry => {
          return format(new Date(entry.date), "yyyy-MM-dd") === todayStr;
        });
        
        if (todayEntry) {
          await storage.updateAnalyticsData(todayEntry.id, {
            focusTimeInSeconds: todayEntry.focusTimeInSeconds + actualDuration
          });
        } else {
          // Create a new analytics entry for today
          await storage.createAnalyticsData({
            date: today,
            tasksCompleted: 0,
            tasksRescheduled: 0,
            tasksDeleted: 0,
            focusTimeInSeconds: actualDuration,
            categoriesBreakdown: {}
          });
        }
      }
      
      res.json(updatedSession);
    } catch (error) {
      res.status(400).json({ message: "Invalid pomodoro session update", error });
    }
  });

  // User preferences routes
  app.get("/api/user-preferences", async (req, res) => {
    try {
      let preferences = await storage.getUserPreferences();
      
      // Create default preferences if none exist
      if (!preferences) {
        preferences = await storage.createUserPreferences({
          pomodoroLength: 25 * 60, // 25 minutes in seconds
          shortBreakLength: 5 * 60, // 5 minutes in seconds
          longBreakLength: 15 * 60, // 15 minutes in seconds
          longBreakInterval: 4, // Every 4 pomodoros
          autoStartBreaks: true,
          autoStartPomodoros: false
        });
      }
      
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ message: "Error fetching user preferences" });
    }
  });

  app.patch("/api/user-preferences", async (req, res) => {
    try {
      const validatedData = updateUserPreferencesSchema.partial().parse(req.body);
      
      let preferences = await storage.getUserPreferences();
      
      if (!preferences) {
        // Create new preferences if none exist
        preferences = await storage.createUserPreferences({
          ...validatedData,
          pomodoroLength: validatedData.pomodoroLength || 25 * 60,
          shortBreakLength: validatedData.shortBreakLength || 5 * 60,
          longBreakLength: validatedData.longBreakLength || 15 * 60,
          longBreakInterval: validatedData.longBreakInterval || 4,
          autoStartBreaks: validatedData.autoStartBreaks ?? true,
          autoStartPomodoros: validatedData.autoStartPomodoros ?? false
        });
      } else {
        preferences = await storage.updateUserPreferences(validatedData);
      }
      
      res.json(preferences);
    } catch (error) {
      res.status(400).json({ message: "Invalid user preferences data", error });
    }
  });

  // Analytics routes
  app.get("/api/analytics", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      let analyticsData;
      
      if (startDate && endDate) {
        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        analyticsData = await storage.getAnalyticsDataByDateRange(start, end);
      } else if (req.query.week) {
        // Get analytics for a specific week
        const weekDate = req.query.week === 'current' 
          ? new Date() 
          : parse(req.query.week as string, 'yyyy-MM-dd', new Date());
        
        const start = startOfWeek(weekDate, { weekStartsOn: 1 }); // Start on Monday
        const end = endOfWeek(weekDate, { weekStartsOn: 1 }); // End on Sunday
        
        analyticsData = await storage.getAnalyticsDataByDateRange(start, end);
      } else {
        analyticsData = await storage.getAnalyticsData();
      }
      
      res.json(analyticsData);
    } catch (error) {
      res.status(500).json({ message: "Error fetching analytics data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
