import { format } from 'date-fns';

// Pomodoro session types
export type PomodoroSessionType = 'pomodoro' | 'shortBreak' | 'longBreak';

// Interface for session durations
export interface PomodoroSettings {
  pomodoroLength: number; // in seconds
  shortBreakLength: number; // in seconds
  longBreakLength: number; // in seconds
  longBreakInterval: number; // number of pomodoros before long break
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
}

// Default pomodoro settings
export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  pomodoroLength: 25 * 60, // 25 minutes in seconds
  shortBreakLength: 5 * 60, // 5 minutes in seconds
  longBreakLength: 15 * 60, // 15 minutes in seconds
  longBreakInterval: 4, // Every 4 pomodoros
  autoStartBreaks: true,
  autoStartPomodoros: false,
};

/**
 * Get the duration for a specific session type
 * @param type - The type of pomodoro session
 * @param settings - The pomodoro settings
 * @returns The duration in seconds
 */
export function getSessionDuration(
  type: PomodoroSessionType,
  settings: PomodoroSettings = DEFAULT_POMODORO_SETTINGS
): number {
  switch (type) {
    case 'pomodoro':
      return settings.pomodoroLength;
    case 'shortBreak':
      return settings.shortBreakLength;
    case 'longBreak':
      return settings.longBreakLength;
    default:
      return settings.pomodoroLength;
  }
}

/**
 * Calculate the progress of a pomodoro session
 * @param elapsed - Elapsed time in seconds
 * @param total - Total duration in seconds
 * @returns Progress percentage (0-100)
 */
export function calculateProgress(elapsed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, (elapsed / total) * 100);
}

/**
 * Format time in seconds to MM:SS format
 * @param seconds - The time in seconds
 * @returns A formatted time string (e.g., "25:00")
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculate the stroke dash offset for circular progress
 * @param percent - The progress percentage (0-100)
 * @param circumference - The circle circumference
 * @returns The stroke dash offset value
 */
export function calculateStrokeDashoffset(percent: number, circumference: number = 283): number {
  return circumference - (percent / 100) * circumference;
}

/**
 * Determine if a long break should be taken
 * @param completedPomodoros - Number of completed pomodoros
 * @param settings - The pomodoro settings
 * @returns True if it's time for a long break
 */
export function shouldTakeLongBreak(
  completedPomodoros: number,
  settings: PomodoroSettings = DEFAULT_POMODORO_SETTINGS
): boolean {
  return completedPomodoros % settings.longBreakInterval === 0;
}

/**
 * Get formatted time left text
 * @param seconds - Seconds remaining
 * @param isPaused - Whether the timer is paused
 * @returns Formatted text
 */
export function getTimeLeftText(seconds: number, isPaused: boolean): string {
  if (isPaused) return 'Paused';
  if (seconds <= 0) return 'Completed';
  return 'remaining';
}

/**
 * Get the color for a session type
 * @param type - The pomodoro session type
 * @returns The color hex code
 */
export function getSessionColor(type: PomodoroSessionType): string {
  switch (type) {
    case 'pomodoro':
      return '#2C4BFF'; // Primary blue
    case 'shortBreak':
      return '#00CF92'; // Mint green
    case 'longBreak':
      return '#FFAB00'; // Warning/amber
    default:
      return '#2C4BFF';
  }
}

/**
 * Get the next session type based on current session and completed pomodoros
 * @param currentType - Current session type
 * @param completedPomodoros - Number of completed pomodoros
 * @param settings - The pomodoro settings
 * @returns The next session type
 */
export function getNextSessionType(
  currentType: PomodoroSessionType,
  completedPomodoros: number,
  settings: PomodoroSettings = DEFAULT_POMODORO_SETTINGS
): PomodoroSessionType {
  if (currentType === 'pomodoro') {
    // After a pomodoro, determine break type
    return shouldTakeLongBreak(completedPomodoros, settings) ? 'longBreak' : 'shortBreak';
  } else {
    // After any break, return to pomodoro
    return 'pomodoro';
  }
}

/**
 * Calculate the number of seconds elapsed since a given start time
 * @param startTime - The start time as a ISO string or Date
 * @returns Elapsed seconds
 */
export function calculateElapsedSeconds(startTime: string | Date): number {
  const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
  const now = new Date();
  return Math.floor((now.getTime() - start.getTime()) / 1000);
}
