import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, addDays, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, 
  isSameMonth, isSameDay, isBefore, isAfter, parseISO, addHours, setHours, setMinutes, 
  startOfDay, endOfDay, getHours, getMinutes, getDay, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTaskActions } from "@/hooks/useTaskActions";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  Clock, 
  CheckCircle, 
  Calendar as CalendarIconOutline,
  Trash2,
  Play,
  Timer
} from "lucide-react";
import { cn } from "@/lib/utils";
import confetti from "@/utils/confetti";

interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate?: string | null;
  category?: string;
  pomodoroEstimate: number;
  pomodoroCompleted: number;
  scheduledTime?: string | null;
}

type CalendarViewType = "month" | "week" | "day";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);
  const [isRandomizeOpen, setIsRandomizeOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [view, setView] = useState<CalendarViewType>("month");
  const [timeRange, setTimeRange] = useState<{ start: number; end: number }>({
    start: 8, // 8 AM
    end: 22   // 10 PM
  });
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
    start: new Date(),
    end: addDays(new Date(), 14)
  });
  
  const { toast } = useToast();
  const { 
    setTaskToComplete, 
    setTaskToReschedule, 
    setTaskToDelete,
    handleStartPomodoro
  } = useTaskActions();

  // Fetch all tasks
  const { data: tasks, isLoading } = useQuery({
    queryKey: ["/api/tasks"],
  });

  // Get pending tasks (not completed, deleted, or rescheduled)
  const pendingTasks = (tasks as Task[] || []).filter(
    (task: Task) => task.status !== "completed" && task.status !== "deleted" && task.status !== "rescheduled"
  );

  // Function to get tasks for a specific day
  const getTasksForDay = (day: Date): Task[] => {
    if (!tasks) return [];
    return (tasks as Task[]).filter((task: Task) => {
      if (!task.dueDate) return false;
      return isSameDay(new Date(task.dueDate), day);
    });
  };

  // Get days for current month view
  const getDaysInMonthView = () => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    return eachDayOfInterval({ start, end });
  };

  // Update task due date mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ 
      taskId, 
      dueDate, 
      scheduledTime 
    }: { 
      taskId: number; 
      dueDate: string; 
      scheduledTime?: string 
    }) => {
      return apiRequest("PATCH", `/api/tasks/${taskId}`, { dueDate, scheduledTime });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Updated",
        description: "The task due date has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Functions for different calendar views
  const getDaysInWeekView = () => {
    const start = startOfWeek(currentDate);
    const end = endOfWeek(currentDate);
    return eachDayOfInterval({ start, end });
  };

  const getHoursInDayView = () => {
    const hours = [];
    for (let i = timeRange.start; i <= timeRange.end; i++) {
      hours.push(setHours(currentDate, i));
    }
    return hours;
  };

  // Get tasks for a specific hour
  const getTasksForHour = (date: Date, hour: number): Task[] => {
    if (!tasks) return [];
    return (tasks as Task[]).filter((task: Task) => {
      if (!task.dueDate || !task.scheduledTime) return false;
      const taskDate = new Date(task.dueDate);
      const [taskHour] = task.scheduledTime.split(':').map(Number);
      return isSameDay(taskDate, date) && taskHour === hour;
    });
  };
  
  // Format time in a consistent way (e.g., "9:30am")
  const formatTimeDisplay = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const period = hours < 12 ? 'am' : 'pm';
    const hour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${hour}:${minutes.toString().padStart(2, '0')}${period}`;
  };

  // Handle opening the task details modal
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  // Function to start pomodoro for a task
  const startPomodoroForTask = (task: Task) => {
    handleStartPomodoro(task.id);
    setIsTaskModalOpen(false);
    // Navigate to Pomodoro page - you can implement this navigation
    // using wouter's useLocation hook in a real implementation
  };

  // Function to handle task completion
  const completeTask = (task: Task) => {
    setTaskToComplete(task.id);
    setIsTaskModalOpen(false);
    
    // Trigger confetti animation for successful completion
    const container = document.getElementById('calendar-container');
    if (container) {
      confetti(container);
    }
  };

  // Function to randomly assign tasks to dates and times
  const randomizeTaskAssignment = () => {
    // Get available dates in range
    const datesInRange = eachDayOfInterval({ start: dateRange.start, end: dateRange.end });
    
    // Filter selected tasks that are pending (not completed)
    const tasksToAssign = pendingTasks.filter((task: Task) => selectedTasks.includes(task.id));
    
    // Shuffle dates to ensure randomness
    const shuffledDates = [...datesInRange].sort(() => Math.random() - 0.5);
    
    // Assign tasks to random dates and times
    tasksToAssign.forEach((task: Task, index: number) => {
      // Get a random date from shuffled array, or use index modulo to wrap around
      const randomDate = shuffledDates[index % shuffledDates.length];
      
      // Generate a random hour between 8am (8) and 10pm (22)
      const randomHour = Math.floor(Math.random() * (timeRange.end - timeRange.start + 1)) + timeRange.start;
      // Generate a random minute (0, 15, 30, or 45)
      const randomMinute = Math.floor(Math.random() * 4) * 15;
      
      // Format time as HH:MM
      const scheduledTime = `${randomHour.toString().padStart(2, '0')}:${randomMinute.toString().padStart(2, '0')}`;
      
      // Update the task with the new due date and scheduled time
      updateTaskMutation.mutate({
        taskId: task.id,
        dueDate: format(randomDate, "yyyy-MM-dd"),
        scheduledTime
      });
    });
    
    // Close the dialog and clear selections
    setIsRandomizeOpen(false);
    setSelectedTasks([]);
    
    toast({
      title: "Tasks Randomized",
      description: `${tasksToAssign.length} tasks have been randomly assigned to dates and times.`,
    });
  };

  // Navigation functions
  const goToPreviousMonth = () => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const goToNextMonth = () => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Toggle task selection for randomization
  const toggleTaskSelection = (taskId: number) => {
    setSelectedTasks(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
  };

  // Select or deselect all tasks
  const toggleSelectAll = () => {
    if (selectedTasks.length === pendingTasks.length) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(pendingTasks.map((task: Task) => task.id));
    }
  };

  return (
    <div className="py-6" id="calendar-container">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        <div className="flex flex-col justify-between md:flex-row md:items-center mb-6">
          <h1 className="text-2xl font-semibold text-[#3D4852]">Calendar</h1>
          
          <div className="flex flex-wrap mt-4 space-x-2 md:mt-0 items-center">
            <Tabs value={view} onValueChange={(value) => setView(value as CalendarViewType)} className="mr-2">
              <TabsList>
                <TabsTrigger value="month">Month</TabsTrigger>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="day">Day</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="text-[#6B7C93]"
            >
              Today
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (view === "month") goToPreviousMonth();
                else if (view === "week") setCurrentDate(subDays(currentDate, 7));
                else setCurrentDate(subDays(currentDate, 1));
              }}
              className="text-[#6B7C93]"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (view === "month") goToNextMonth();
                else if (view === "week") setCurrentDate(addDays(currentDate, 7));
                else setCurrentDate(addDays(currentDate, 1));
              }}
              className="text-[#6B7C93]"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            <Dialog open={isRandomizeOpen} onOpenChange={setIsRandomizeOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#2C4BFF] hover:bg-[#2C4BFF]/90">
                  <Shuffle className="w-4 h-4 mr-2" />
                  Randomize Tasks
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Randomly Assign Tasks</DialogTitle>
                  <DialogDescription>
                    Select the tasks you want to randomly assign to dates and times within the specified range.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="py-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium">Date Range</h3>
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setDateRange({
                          start: new Date(),
                          end: addDays(new Date(), 7)
                        })}
                      >
                        7 days
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setDateRange({
                          start: new Date(),
                          end: addDays(new Date(), 14)
                        })}
                      >
                        14 days
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setDateRange({
                          start: new Date(),
                          end: addDays(new Date(), 30)
                        })}
                      >
                        30 days
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 text-sm">
                    <span>From: {format(dateRange.start, "MMM dd, yyyy")}</span>
                    <span>To: {format(dateRange.end, "MMM dd, yyyy")}</span>
                  </div>
                  
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium">Time Range</h3>
                      <div className="flex space-x-2 items-center">
                        <Clock className="h-4 w-4 text-[#6B7C93] mr-1" />
                        <span className="text-sm text-[#6B7C93]">
                          {timeRange.start < 12 ? timeRange.start : timeRange.start > 12 ? timeRange.start - 12 : 12}{timeRange.start < 12 ? 'am' : 'pm'} - 
                          {timeRange.end < 12 ? timeRange.end : timeRange.end > 12 ? timeRange.end - 12 : 12}{timeRange.end < 12 ? 'am' : 'pm'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium">Select Tasks</h3>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={toggleSelectAll}
                      >
                        {selectedTasks.length === pendingTasks.length ? "Deselect All" : "Select All"}
                      </Button>
                    </div>
                    
                    <div className="max-h-60 overflow-y-auto border rounded-md p-2">
                      {pendingTasks.length === 0 ? (
                        <p className="text-center py-4 text-sm text-[#6B7C93]">No pending tasks available</p>
                      ) : (
                        pendingTasks.map((task: Task) => (
                          <div key={task.id} className="flex items-center space-x-2 py-2">
                            <Checkbox 
                              id={`task-${task.id}`} 
                              checked={selectedTasks.includes(task.id)}
                              onCheckedChange={() => toggleTaskSelection(task.id)}
                            />
                            <label 
                              htmlFor={`task-${task.id}`}
                              className="text-sm flex-1 cursor-pointer"
                            >
                              <div className="font-medium">{task.title}</div>
                              <div className="text-xs text-[#6B7C93]">
                                Priority: {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                {task.dueDate && ` • Due: ${format(new Date(task.dueDate), "MMM dd")}`}
                              </div>
                            </label>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsRandomizeOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={randomizeTaskAssignment}
                    disabled={selectedTasks.length === 0}
                    className="bg-[#2C4BFF] hover:bg-[#2C4BFF]/90"
                  >
                    Randomize
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-medium text-center text-[#3D4852]">
            {view === "day" 
              ? format(currentDate, "EEEE, MMMM d, yyyy") 
              : view === "week" 
                ? `Week of ${format(startOfWeek(currentDate), "MMM d")} - ${format(endOfWeek(currentDate), "MMM d, yyyy")}`
                : format(currentDate, "MMMM yyyy")
            }
          </h2>
        </div>

        <Card>
          <CardContent className="p-4">
            <Tabs value={view} onValueChange={(value) => setView(value as CalendarViewType)}>
              <TabsContent value="month" className="mt-0">
                {/* Calendar grid - Month View */}
                <div className="grid grid-cols-7 gap-px bg-[#E5E9F2]">
                  {/* Day headers */}
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div
                      key={day}
                      className="p-2 text-sm font-medium text-center text-[#6B7C93] bg-white"
                    >
                      {day}
                    </div>
                  ))}
                  
                  {/* Calendar days */}
                  {getDaysInMonthView().map((day, i) => {
                    const dayTasks = getTasksForDay(day);
                    const isToday = isSameDay(day, new Date());
                    const isCurrentMonth = isSameMonth(day, currentDate);
                    const isPast = isBefore(day, new Date()) && !isToday;
                    
                    return (
                      <div
                        key={i}
                        className={cn(
                          "min-h-24 p-2 bg-white text-sm",
                          !isCurrentMonth && "opacity-40",
                          isPast && "bg-gray-50"
                        )}
                      >
                        <div className="flex justify-between mb-1">
                          <span
                            className={cn(
                              "flex items-center justify-center w-6 h-6 rounded-full",
                              isToday && "bg-[#2C4BFF] text-white"
                            )}
                          >
                            {format(day, "d")}
                          </span>
                          
                          {isCurrentMonth && !isPast && (
                            <button 
                              onClick={() => {
                                setSelectedDate(day);
                                // Here we could add logic to show a task creation modal
                              }}
                              className="text-[#6B7C93] hover:text-[#3D4852]"
                            >
                              <span className="sr-only">Add task</span>
                              <CalendarIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        
                        {/* Task list for this day */}
                        <div className="space-y-1 mt-1">
                          {dayTasks.slice(0, 3).map((task: Task) => (
                            <div
                              key={task.id}
                              onClick={() => handleTaskClick(task)}
                              className={cn(
                                "text-xs p-1 rounded truncate cursor-pointer hover:opacity-80",
                                task.priority === "high" && "bg-red-100 text-red-800",
                                task.priority === "medium" && "bg-yellow-100 text-yellow-800",
                                task.priority === "low" && "bg-green-100 text-green-800"
                              )}
                            >
                              {task.scheduledTime && (
                                <span className="mr-1 font-semibold">
                                  {formatTimeDisplay(task.scheduledTime)}
                                </span>
                              )}
                              {task.title}
                            </div>
                          ))}
                          
                          {dayTasks.length > 3 && (
                            <div className="text-xs text-[#6B7C93] pl-1">
                              +{dayTasks.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
              
              <TabsContent value="week" className="mt-0">
                {/* Calendar Week View with Time Slots */}
                <div className="bg-[#E5E9F2]">
                  {/* Day headers */}
                  <div className="grid grid-cols-8 gap-px">
                    <div className="p-2 text-sm font-medium text-center text-[#6B7C93] bg-white w-20">
                      Time
                    </div>
                    {getDaysInWeekView().map((day, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "p-2 text-sm font-medium text-center bg-white",
                          isSameDay(day, new Date()) ? "text-white bg-[#2C4BFF]" : "text-[#6B7C93]"
                        )}
                      >
                        <div>{format(day, "EEE")}</div>
                        <div className="text-lg">{format(day, "d")}</div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Time slots */}
                  {Array.from({ length: timeRange.end - timeRange.start + 1 }).map((_, index) => {
                    const hour = timeRange.start + index;
                    const hourFormatted = formatTimeDisplay(`${hour.toString().padStart(2, '0')}:00`);
                    
                    return (
                      <div key={hour} className="grid grid-cols-8 gap-px">
                        {/* Time column */}
                        <div className="p-2 text-xs font-medium text-[#6B7C93] bg-white w-20">
                          {hourFormatted}
                        </div>
                        
                        {/* Days columns */}
                        {getDaysInWeekView().map((day, dayIndex) => {
                          const dayHourTasks = (tasks as Task[] || []).filter((task: Task) => {
                            if (!task.dueDate || !task.scheduledTime) return false;
                            const taskDate = new Date(task.dueDate);
                            const [taskHour] = task.scheduledTime.split(':').map(Number);
                            return isSameDay(taskDate, day) && taskHour === hour;
                          });
                          
                          return (
                            <div key={dayIndex} className="bg-white p-1 min-h-16">
                              <div className="space-y-1">
                                {dayHourTasks.map((task: Task) => (
                                  <div
                                    key={task.id}
                                    onClick={() => handleTaskClick(task)}
                                    className={cn(
                                      "text-xs p-1 rounded cursor-pointer hover:opacity-80",
                                      task.priority === "high" && "bg-red-100 text-red-800",
                                      task.priority === "medium" && "bg-yellow-100 text-yellow-800",
                                      task.priority === "low" && "bg-green-100 text-green-800"
                                    )}
                                  >
                                    {task.scheduledTime && (
                                      <span className="inline-block mr-1 font-semibold">
                                        {formatTimeDisplay(task.scheduledTime)}
                                      </span>
                                    )}
                                    {task.title}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
              
              <TabsContent value="day" className="mt-0">
                {/* Calendar Day View */}
                <div className="space-y-4">
                  {getHoursInDayView().map((hour, i) => {
                    const hourTasks = getTasksForHour(currentDate, getHours(hour));
                    return (
                      <div key={i} className="border-b pb-2 last:border-b-0">
                        <div className="text-sm font-medium text-[#6B7C93] mb-2">
                          {formatTimeDisplay(`${getHours(hour).toString().padStart(2, '0')}:00`)}
                        </div>
                        
                        <div className="space-y-1 pl-4">
                          {hourTasks.length > 0 ? (
                            hourTasks.map((task: Task) => (
                              <div
                                key={task.id}
                                onClick={() => handleTaskClick(task)}
                                className={cn(
                                  "text-sm p-2 rounded cursor-pointer hover:opacity-80",
                                  task.priority === "high" && "bg-red-100 text-red-800",
                                  task.priority === "medium" && "bg-yellow-100 text-yellow-800",
                                  task.priority === "low" && "bg-green-100 text-green-800"
                                )}
                              >
                                <div className="font-medium">
                                  {task.scheduledTime && (
                                    <span className="inline-block mr-1 font-semibold">
                                      {formatTimeDisplay(task.scheduledTime)}
                                    </span>
                                  )}
                                  {task.title}
                                </div>
                                {task.description && (
                                  <div className="text-xs mt-1">{task.description}</div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="text-xs text-[#6B7C93] py-2">No tasks scheduled</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Task Detail Dialog */}
        <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Task Details</DialogTitle>
            </DialogHeader>
            
            {selectedTask && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">{selectedTask.title}</h3>
                  {selectedTask.description && (
                    <p className="text-sm text-[#6B7C93] mt-1">{selectedTask.description}</p>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="flex items-center gap-1">
                    <CalendarIconOutline className="h-3 w-3" />
                    {selectedTask.dueDate ? format(new Date(selectedTask.dueDate), "MMM d, yyyy") : "No due date"}
                  </Badge>
                  
                  {selectedTask.scheduledTime && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTimeDisplay(selectedTask.scheduledTime)}
                    </Badge>
                  )}
                  
                  <Badge 
                    className={cn(
                      "capitalize",
                      selectedTask.priority === "high" && "bg-red-100 text-red-800",
                      selectedTask.priority === "medium" && "bg-yellow-100 text-yellow-800",
                      selectedTask.priority === "low" && "bg-green-100 text-green-800"
                    )}
                  >
                    {selectedTask.priority}
                  </Badge>
                  
                  {selectedTask.category && (
                    <Badge variant="secondary">{selectedTask.category}</Badge>
                  )}
                </div>
                
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="default" 
                    className="flex-1 bg-[#2C4BFF] hover:bg-[#2C4BFF]/90"
                    onClick={() => startPomodoroForTask(selectedTask)}
                  >
                    <Timer className="mr-2 h-4 w-4" />
                    Start Pomodoro
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => completeTask(selectedTask)}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Complete
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      setTaskToReschedule(selectedTask.id);
                      setIsTaskModalOpen(false);
                    }}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    Reschedule
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="flex-1 text-red-600 hover:text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setTaskToDelete(selectedTask.id);
                      setIsTaskModalOpen(false);
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Calendar;