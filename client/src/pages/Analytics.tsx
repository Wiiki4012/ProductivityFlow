import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  startOfWeek,
  endOfWeek,
  subWeeks,
  addWeeks,
  format,
  isSameDay,
  eachDayOfInterval
} from "date-fns";
import { useAnalytics } from "@/hooks/useAnalytics";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CompletionRate from "@/components/analytics/CompletionRate";
import FocusTime from "@/components/analytics/FocusTime";
import TaskCategories from "@/components/analytics/TaskCategories";
import {
  ChevronLeft,
  ChevronRight,
  BarChart,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  Activity
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const Analytics = () => {
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [view, setView] = useState<"week" | "month">("week");
  
  const currentWeekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
  
  // Format dates for display
  const dateRangeText = `${format(currentWeekStart, "MMM d")} - ${format(
    currentWeekEnd,
    "MMM d, yyyy"
  )}`;
  
  // Format dates for API
  const startDateParam = format(currentWeekStart, "yyyy-MM-dd");
  const endDateParam = format(currentWeekEnd, "yyyy-MM-dd");
  
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ["/api/analytics", { startDate: startDateParam, endDate: endDateParam }],
  });
  
  const { data: tasks } = useQuery({
    queryKey: ["/api/tasks"],
  });
  
  const {
    completionRate,
    totalTasksCompleted,
    totalTasksRescheduled,
    totalTasksDeleted,
    totalTasks,
    focusTimeStats,
    categoriesBreakdown,
    dailyCompletionData,
    dailyFocusTimeData
  } = useAnalytics(analyticsData, tasks);
  
  // Handle date navigation
  const navigateToPreviousWeek = () => {
    setCurrentWeekStart(subWeeks(currentWeekStart, 1));
  };
  
  const navigateToNextWeek = () => {
    const nextWeek = addWeeks(currentWeekStart, 1);
    // Don't allow navigating beyond current week
    if (nextWeek <= startOfWeek(new Date(), { weekStartsOn: 1 })) {
      setCurrentWeekStart(nextWeek);
    }
  };
  
  const navigateToCurrentWeek = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };
  
  return (
    <div className="py-6">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        <div className="flex flex-col space-y-2 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
          <h1 className="text-2xl font-semibold text-[#3D4852]">Analytics</h1>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={navigateToPreviousWeek}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <span className="text-sm font-medium">{dateRangeText}</span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={navigateToNextWeek}
              disabled={isSameDay(
                currentWeekStart,
                startOfWeek(new Date(), { weekStartsOn: 1 })
              )}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={navigateToCurrentWeek}
              disabled={isSameDay(
                currentWeekStart,
                startOfWeek(new Date(), { weekStartsOn: 1 })
              )}
            >
              Today
            </Button>
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-60">
            <Activity className="w-8 h-8 text-[#2C4BFF] animate-spin" />
            <span className="ml-2 text-[#6B7C93]">Loading analytics...</span>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid gap-4 mt-6 md:grid-cols-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#6B7C93]">Completion Rate</p>
                      <p className="text-2xl font-bold text-[#3D4852]">{completionRate}%</p>
                    </div>
                    <div className="p-2 bg-[#2C4BFF]/10 rounded-full">
                      <CheckCircle className="w-5 h-5 text-[#2C4BFF]" />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#6B7C93]">
                    {totalTasksCompleted} of {totalTasks} tasks completed
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#6B7C93]">Rescheduled Tasks</p>
                      <p className="text-2xl font-bold text-[#3D4852]">{totalTasksRescheduled}</p>
                    </div>
                    <div className="p-2 bg-[#FFAB00]/10 rounded-full">
                      <Calendar className="w-5 h-5 text-[#FFAB00]" />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#6B7C93]">
                    {totalTasks > 0 ? Math.round((totalTasksRescheduled / totalTasks) * 100) : 0}% of tasks rescheduled
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#6B7C93]">Deleted Tasks</p>
                      <p className="text-2xl font-bold text-[#3D4852]">{totalTasksDeleted}</p>
                    </div>
                    <div className="p-2 bg-[#FF5630]/10 rounded-full">
                      <XCircle className="w-5 h-5 text-[#FF5630]" />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#6B7C93]">
                    {totalTasks > 0 ? Math.round((totalTasksDeleted / totalTasks) * 100) : 0}% of tasks deleted
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#6B7C93]">Focus Time</p>
                      <p className="text-2xl font-bold text-[#3D4852]">
                        {focusTimeStats.hours}h {focusTimeStats.minutes}m
                      </p>
                    </div>
                    <div className="p-2 bg-[#00CF92]/10 rounded-full">
                      <Clock className="w-5 h-5 text-[#00CF92]" />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#6B7C93]">
                    Avg. {focusTimeStats.dailyAvgHours}h {focusTimeStats.dailyAvgMinutes}m per day
                  </p>
                </CardContent>
              </Card>
            </div>
            
            {/* Charts */}
            <div className="grid gap-6 mt-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Task Completion</CardTitle>
                  <CardDescription>Daily tasks completed, rescheduled, and deleted</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart
                        data={dailyCompletionData}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar name="Completed" dataKey="completed" stackId="a" fill="#2C4BFF" />
                        <Bar name="Rescheduled" dataKey="rescheduled" stackId="a" fill="#FFAB00" />
                        <Bar name="Deleted" dataKey="deleted" stackId="a" fill="#FF5630" />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Focus Time Trend</CardTitle>
                  <CardDescription>Daily focus time in hours</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={dailyFocusTimeData}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          name="Focus Time (hours)"
                          dataKey="hours"
                          stroke="#00CF92"
                          activeDot={{ r: 8 }}
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Task Categories */}
            <div className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Task Categories</CardTitle>
                  <CardDescription>Distribution of tasks by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <TaskCategories categoriesBreakdown={categoriesBreakdown} />
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {(!analyticsData || analyticsData.length === 0) && (
              <div className="mt-6 p-6 text-center border rounded-lg border-[#E5E9F2]">
                <AlertCircle className="mx-auto w-10 h-10 text-[#6B7C93]" />
                <h3 className="mt-4 text-lg font-medium text-[#3D4852]">No analytics data available</h3>
                <p className="mt-2 text-[#6B7C93]">
                  Start completing tasks and using the Pomodoro timer to see your analytics.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Analytics;
