import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, startOfWeek, endOfWeek, subWeeks, addWeeks } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CompletionRate from "./CompletionRate";
import FocusTime from "./FocusTime";
import TaskCategories from "./TaskCategories";
import { Button } from "@/components/ui/button";
import { BarChart2Icon } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

const WeeklySummary = () => {
  const [selectedWeek, setSelectedWeek] = useState<string>("current");
  
  // Determine date range based on selected week
  const getDateRange = () => {
    const today = new Date();
    let weekDate = today;
    
    if (selectedWeek === "last") {
      weekDate = subWeeks(today, 1);
    } else if (selectedWeek === "previous") {
      weekDate = subWeeks(today, 2);
    }
    
    const start = startOfWeek(weekDate, { weekStartsOn: 1 }); // Start on Monday
    const end = endOfWeek(weekDate, { weekStartsOn: 1 }); // End on Sunday
    
    return { start, end };
  };
  
  const { start, end } = getDateRange();
  
  // Format date range for display and query
  const startStr = format(start, "yyyy-MM-dd");
  const endStr = format(end, "yyyy-MM-dd");
  
  // Fetch analytics data for the selected week
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ["/api/analytics", { startDate: startStr, endDate: endStr }],
  });
  
  // Fetch tasks
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks"],
  });
  
  // Process analytics data
  const processAnalyticsData = () => {
    if (!analyticsData || !tasks) return null;
    
    // Combine all analytics for the week
    const totalTasksCompleted = analyticsData.reduce((sum, day) => sum + day.tasksCompleted, 0);
    const totalTasksRescheduled = analyticsData.reduce((sum, day) => sum + day.tasksRescheduled, 0);
    const totalTasksDeleted = analyticsData.reduce((sum, day) => sum + day.tasksDeleted, 0);
    const totalFocusTimeInSeconds = analyticsData.reduce((sum, day) => sum + day.focusTimeInSeconds, 0);
    
    // Calculate completion rate
    const totalTasks = totalTasksCompleted + totalTasksRescheduled + totalTasksDeleted;
    const completionRate = totalTasks > 0 ? Math.round((totalTasksCompleted / totalTasks) * 100) : 0;
    
    // Calculate daily focus times (in hours)
    const dailyFocusTimes = Array(7).fill(0);
    
    analyticsData.forEach(day => {
      const dayOfWeek = new Date(day.date).getDay(); // 0 = Sunday, 1 = Monday, etc.
      const dayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to 0 = Monday, ..., 6 = Sunday
      dailyFocusTimes[dayIndex] += day.focusTimeInSeconds / 3600; // Convert seconds to hours
    });
    
    // Combine categories from all days
    const categoriesMap: Record<string, number> = {};
    
    analyticsData.forEach(day => {
      Object.entries(day.categoriesBreakdown).forEach(([category, count]) => {
        categoriesMap[category] = (categoriesMap[category] || 0) + count;
      });
    });
    
    return {
      completionRate,
      totalTasksCompleted,
      totalTasks,
      totalFocusTimeInSeconds,
      dailyFocusTimes,
      categoriesBreakdown: categoriesMap
    };
  };
  
  const analyticsProcessed = processAnalyticsData();
  
  const handleWeekChange = (value: string) => {
    setSelectedWeek(value);
  };
  
  if (isLoading || tasksLoading) {
    return (
      <div className="p-6 bg-white rounded-xl shadow-md">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="space-y-6">
          <div>
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-10 w-full mb-2" />
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          
          <div>
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
          
          <div>
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
          
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[#3D4852]">Weekly Summary</h2>
        <Select defaultValue={selectedWeek} onValueChange={handleWeekChange}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="This Week" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">This Week</SelectItem>
            <SelectItem value="last">Last Week</SelectItem>
            <SelectItem value="previous">2 Weeks Ago</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {analyticsProcessed ? (
        <>
          <CompletionRate
            rate={analyticsProcessed.completionRate}
            tasksCompleted={analyticsProcessed.totalTasksCompleted}
            totalTasks={analyticsProcessed.totalTasks}
          />
          
          <FocusTime
            totalTimeInSeconds={analyticsProcessed.totalFocusTimeInSeconds}
            dailyHours={analyticsProcessed.dailyFocusTimes}
          />
          
          <TaskCategories
            categoriesBreakdown={analyticsProcessed.categoriesBreakdown}
          />
          
          <Link href="/analytics">
            <Button className="flex items-center justify-center w-full px-4 py-3 mt-6 text-sm font-medium text-white transition-all rounded-lg bg-[#2C4BFF] hover:bg-opacity-90">
              <BarChart2Icon className="w-4 h-4 mr-2" />
              View Detailed Analytics
            </Button>
          </Link>
        </>
      ) : (
        <div className="p-6 text-center border rounded-lg border-[#E5E9F2]">
          <h3 className="mb-2 text-base font-medium text-[#3D4852]">No data available</h3>
          <p className="text-sm text-[#6B7C93]">
            Complete tasks to see your productivity analytics for this week.
          </p>
        </div>
      )}
    </div>
  );
};

export default WeeklySummary;
