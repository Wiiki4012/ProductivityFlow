import { useMemo } from "react";
import { format, eachDayOfInterval, startOfWeek, endOfWeek, isSameDay } from "date-fns";
import { formatDuration } from "@/utils/dateUtils";

interface AnalyticsData {
  id: number;
  date: string;
  tasksCompleted: number;
  tasksRescheduled: number;
  tasksDeleted: number;
  focusTimeInSeconds: number;
  categoriesBreakdown: Record<string, number>;
}

interface Task {
  id: number;
  status: string;
  category?: string;
}

export function useAnalytics(analyticsData?: AnalyticsData[], tasks?: Task[]) {
  return useMemo(() => {
    // Default empty state
    const emptyResult = {
      completionRate: 0,
      totalTasksCompleted: 0,
      totalTasksRescheduled: 0,
      totalTasksDeleted: 0,
      totalTasks: 0,
      focusTimeStats: {
        hours: 0,
        minutes: 0,
        totalInSeconds: 0,
        dailyAvgHours: 0,
        dailyAvgMinutes: 0,
      },
      categoriesBreakdown: {},
      dailyCompletionData: [],
      dailyFocusTimeData: [],
    };
    
    if (!analyticsData || analyticsData.length === 0) {
      return emptyResult;
    }
    
    // Calculate totals
    const totalTasksCompleted = analyticsData.reduce((sum, day) => sum + day.tasksCompleted, 0);
    const totalTasksRescheduled = analyticsData.reduce((sum, day) => sum + day.tasksRescheduled, 0);
    const totalTasksDeleted = analyticsData.reduce((sum, day) => sum + day.tasksDeleted, 0);
    const totalTasks = totalTasksCompleted + totalTasksRescheduled + totalTasksDeleted;
    
    // Calculate completion rate
    const completionRate = totalTasks > 0 ? Math.round((totalTasksCompleted / totalTasks) * 100) : 0;
    
    // Calculate focus time
    const totalFocusTimeInSeconds = analyticsData.reduce((sum, day) => sum + day.focusTimeInSeconds, 0);
    const { hours, minutes } = formatDuration(totalFocusTimeInSeconds);
    
    // Calculate daily average
    const activeDays = analyticsData.filter(day => day.focusTimeInSeconds > 0).length || 1;
    const dailyAvgSeconds = totalFocusTimeInSeconds / activeDays;
    const { hours: dailyAvgHours, minutes: dailyAvgMinutes } = formatDuration(dailyAvgSeconds);
    
    // Combine categories from all days
    const categoriesMap: Record<string, number> = {};
    
    analyticsData.forEach(day => {
      Object.entries(day.categoriesBreakdown).forEach(([category, count]) => {
        categoriesMap[category] = (categoriesMap[category] || 0) + count;
      });
    });
    
    // Get date range
    const dates = analyticsData.map(data => new Date(data.date));
    
    // Get the start and end of the week (from first to last date in the data)
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
    
    // Generate all days in the interval
    const startDate = startOfWeek(minDate, { weekStartsOn: 1 });
    const endDate = endOfWeek(maxDate, { weekStartsOn: 1 });
    
    const allDaysInRange = eachDayOfInterval({ start: startDate, end: endDate });
    
    // Create daily completion data
    const dailyCompletionData = allDaysInRange.map(date => {
      const dayData = analyticsData.find(d => isSameDay(new Date(d.date), date));
      
      return {
        day: format(date, 'dd/MM'),
        completed: dayData?.tasksCompleted || 0,
        rescheduled: dayData?.tasksRescheduled || 0,
        deleted: dayData?.tasksDeleted || 0,
      };
    });
    
    // Create daily focus time data
    const dailyFocusTimeData = allDaysInRange.map(date => {
      const dayData = analyticsData.find(d => isSameDay(new Date(d.date), date));
      const focusTimeInSeconds = dayData?.focusTimeInSeconds || 0;
      const hours = focusTimeInSeconds / 3600;
      
      return {
        day: format(date, 'dd/MM'),
        date: format(date, 'yyyy-MM-dd'),
        hours: parseFloat(hours.toFixed(1)),
        seconds: focusTimeInSeconds,
      };
    });
    
    return {
      completionRate,
      totalTasksCompleted,
      totalTasksRescheduled,
      totalTasksDeleted,
      totalTasks,
      focusTimeStats: {
        hours,
        minutes,
        totalInSeconds: totalFocusTimeInSeconds,
        dailyAvgHours,
        dailyAvgMinutes,
      },
      categoriesBreakdown: categoriesMap,
      dailyCompletionData,
      dailyFocusTimeData,
    };
  }, [analyticsData, tasks]);
}
