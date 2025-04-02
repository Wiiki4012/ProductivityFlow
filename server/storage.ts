import { 
  Task, InsertTask, 
  PomodoroSession, InsertPomodoroSession,
  UserPreferences, InsertUserPreferences,
  AnalyticsData, InsertAnalyticsData,
  TASK_STATUSES
} from "@shared/schema";

// Define the storage interface
export interface IStorage {
  // Task methods
  getTasks(): Promise<Task[]>;
  getTaskById(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<boolean>;
  
  // Pomodoro session methods
  getPomodoroSessions(): Promise<PomodoroSession[]>;
  getPomodoroSessionById(id: number): Promise<PomodoroSession | undefined>;
  getPomodoroSessionsByTaskId(taskId: number): Promise<PomodoroSession[]>;
  createPomodoroSession(session: InsertPomodoroSession): Promise<PomodoroSession>;
  updatePomodoroSession(id: number, session: Partial<PomodoroSession>): Promise<PomodoroSession | undefined>;
  
  // User preferences methods
  getUserPreferences(): Promise<UserPreferences | undefined>;
  createUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences>;
  updateUserPreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences | undefined>;
  
  // Analytics methods
  getAnalyticsData(): Promise<AnalyticsData[]>;
  getAnalyticsDataByDateRange(startDate: Date, endDate: Date): Promise<AnalyticsData[]>;
  createAnalyticsData(data: InsertAnalyticsData): Promise<AnalyticsData>;
  updateAnalyticsData(id: number, data: Partial<AnalyticsData>): Promise<AnalyticsData | undefined>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private tasks: Map<number, Task>;
  private pomodoroSessions: Map<number, PomodoroSession>;
  private userPreferences: UserPreferences | undefined;
  private analyticsData: Map<number, AnalyticsData>;
  
  private taskCurrentId: number;
  private pomodoroSessionCurrentId: number;
  private analyticsDataCurrentId: number;
  
  constructor() {
    this.tasks = new Map();
    this.pomodoroSessions = new Map();
    this.analyticsData = new Map();
    
    this.taskCurrentId = 1;
    this.pomodoroSessionCurrentId = 1;
    this.analyticsDataCurrentId = 1;
  }
  
  // Task methods
  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }
  
  async getTaskById(id: number): Promise<Task | undefined> {
    return this.tasks.get(id);
  }
  
  async createTask(taskData: InsertTask): Promise<Task> {
    const id = this.taskCurrentId++;
    const now = new Date();
    
    const task: Task = {
      id,
      ...taskData,
      createdAt: now,
      status: taskData.status || "pending",
      pomodoroCompleted: 0,
      reflection: null,
      rescheduleReason: null,
      deleteReason: null
    };
    
    this.tasks.set(id, task);
    return task;
  }
  
  async updateTask(id: number, taskUpdate: Partial<Task>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) {
      return undefined;
    }
    
    const updatedTask = { ...task, ...taskUpdate };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }
  
  async deleteTask(id: number): Promise<boolean> {
    return this.tasks.delete(id);
  }
  
  // Pomodoro session methods
  async getPomodoroSessions(): Promise<PomodoroSession[]> {
    return Array.from(this.pomodoroSessions.values());
  }
  
  async getPomodoroSessionById(id: number): Promise<PomodoroSession | undefined> {
    return this.pomodoroSessions.get(id);
  }
  
  async getPomodoroSessionsByTaskId(taskId: number): Promise<PomodoroSession[]> {
    return Array.from(this.pomodoroSessions.values()).filter(
      session => session.taskId === taskId
    );
  }
  
  async createPomodoroSession(sessionData: InsertPomodoroSession): Promise<PomodoroSession> {
    const id = this.pomodoroSessionCurrentId++;
    
    const session: PomodoroSession = {
      id,
      ...sessionData,
      endTime: null,
      completed: false,
      interrupted: false
    };
    
    this.pomodoroSessions.set(id, session);
    return session;
  }
  
  async updatePomodoroSession(id: number, sessionUpdate: Partial<PomodoroSession>): Promise<PomodoroSession | undefined> {
    const session = this.pomodoroSessions.get(id);
    if (!session) {
      return undefined;
    }
    
    const updatedSession = { ...session, ...sessionUpdate };
    this.pomodoroSessions.set(id, updatedSession);
    return updatedSession;
  }
  
  // User preferences methods
  async getUserPreferences(): Promise<UserPreferences | undefined> {
    return this.userPreferences;
  }
  
  async createUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences> {
    const userPrefs: UserPreferences = {
      id: 1,
      ...preferences
    };
    
    this.userPreferences = userPrefs;
    return userPrefs;
  }
  
  async updateUserPreferences(preferencesUpdate: Partial<UserPreferences>): Promise<UserPreferences | undefined> {
    if (!this.userPreferences) {
      return undefined;
    }
    
    this.userPreferences = { ...this.userPreferences, ...preferencesUpdate };
    return this.userPreferences;
  }
  
  // Analytics methods
  async getAnalyticsData(): Promise<AnalyticsData[]> {
    return Array.from(this.analyticsData.values());
  }
  
  async getAnalyticsDataByDateRange(startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    return Array.from(this.analyticsData.values()).filter(
      data => {
        const dataDate = new Date(data.date);
        return dataDate >= startDate && dataDate <= endDate;
      }
    );
  }
  
  async createAnalyticsData(data: InsertAnalyticsData): Promise<AnalyticsData> {
    const id = this.analyticsDataCurrentId++;
    
    const analyticsEntry: AnalyticsData = {
      id,
      ...data
    };
    
    this.analyticsData.set(id, analyticsEntry);
    return analyticsEntry;
  }
  
  async updateAnalyticsData(id: number, dataUpdate: Partial<AnalyticsData>): Promise<AnalyticsData | undefined> {
    const data = this.analyticsData.get(id);
    if (!data) {
      return undefined;
    }
    
    const updatedData = { ...data, ...dataUpdate };
    this.analyticsData.set(id, updatedData);
    return updatedData;
  }
}

// Create and export storage instance
export const storage = new MemStorage();

// Initialize with default preferences if needed
(async () => {
  const preferences = await storage.getUserPreferences();
  if (!preferences) {
    await storage.createUserPreferences({
      pomodoroLength: 25 * 60, // 25 minutes in seconds
      shortBreakLength: 5 * 60, // 5 minutes in seconds  
      longBreakLength: 15 * 60, // 15 minutes in seconds
      longBreakInterval: 4, // Every 4 pomodoros
      autoStartBreaks: true,
      autoStartPomodoros: false
    });
  }
})();
