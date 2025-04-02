import { format, isToday, isTomorrow, isYesterday, formatDistanceToNow, addDays } from 'date-fns';

/**
 * Formats a date in a human-readable way
 * @param date - The date to format
 * @param includeTime - Whether to include the time in the formatted string
 * @returns A formatted date string
 */
export function formatDate(date: Date | string | null, includeTime = false): string {
  if (!date) return 'No date set';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isToday(dateObj)) {
    return includeTime ? `Today at ${format(dateObj, 'h:mm a')}` : 'Today';
  }
  
  if (isTomorrow(dateObj)) {
    return includeTime ? `Tomorrow at ${format(dateObj, 'h:mm a')}` : 'Tomorrow';
  }
  
  if (isYesterday(dateObj)) {
    return includeTime ? `Yesterday at ${format(dateObj, 'h:mm a')}` : 'Yesterday';
  }
  
  return includeTime
    ? format(dateObj, 'MMM d, yyyy \'at\' h:mm a')
    : format(dateObj, 'MMM d, yyyy');
}

/**
 * Formats a due date with relative time indicators
 * @param date - The due date
 * @returns A formatted due date string with relative indicators
 */
export function formatDueDate(date: Date | string | null): string {
  if (!date) return 'No due date';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isToday(dateObj)) {
    return `Due today at ${format(dateObj, 'h:mm a')}`;
  }
  
  if (isTomorrow(dateObj)) {
    return `Due tomorrow at ${format(dateObj, 'h:mm a')}`;
  }
  
  const today = new Date();
  const isPast = dateObj < today && !isToday(dateObj);
  
  if (isPast) {
    return `Overdue by ${formatDistanceToNow(dateObj)}`;
  }
  
  // Future date
  return `Due ${format(dateObj, 'MMM d')} at ${format(dateObj, 'h:mm a')}`;
}

/**
 * Formats a duration in seconds to hours and minutes
 * @param seconds - The duration in seconds
 * @returns An object with hours and minutes
 */
export function formatDuration(seconds: number): { hours: number, minutes: number } {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  return { hours, minutes };
}

/**
 * Formats a duration in seconds to a string
 * @param seconds - The duration in seconds
 * @returns A formatted duration string (e.g., "2h 30m")
 */
export function formatDurationString(seconds: number): string {
  const { hours, minutes } = formatDuration(seconds);
  
  if (hours === 0) {
    return `${minutes}m`;
  }
  
  return `${hours}h${minutes > 0 ? ` ${minutes}m` : ''}`;
}

/**
 * Formats time in seconds to MM:SS format
 * @param seconds - The time in seconds
 * @returns A formatted time string (e.g., "05:30")
 */
export function formatTimeMMSS(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
