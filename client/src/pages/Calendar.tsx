import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, addDays, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isBefore, isAfter } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";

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
}

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);
  const [isRandomizeOpen, setIsRandomizeOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
    start: new Date(),
    end: addDays(new Date(), 14)
  });
  
  const { toast } = useToast();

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
    mutationFn: async ({ taskId, dueDate }: { taskId: number; dueDate: string }) => {
      return apiRequest("PATCH", `/api/tasks/${taskId}`, { dueDate });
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

  // Function to randomly assign tasks to dates
  const randomizeTaskAssignment = () => {
    // Get available dates in range
    const datesInRange = eachDayOfInterval({ start: dateRange.start, end: dateRange.end });
    
    // Filter selected tasks that are pending (not completed)
    const tasksToAssign = pendingTasks.filter((task: Task) => selectedTasks.includes(task.id));
    
    // Shuffle dates to ensure randomness
    const shuffledDates = [...datesInRange].sort(() => Math.random() - 0.5);
    
    // Assign tasks to random dates
    tasksToAssign.forEach((task: Task, index: number) => {
      // Get a random date from shuffled array, or use index modulo to wrap around
      const randomDate = shuffledDates[index % shuffledDates.length];
      
      // Update the task with the new due date
      updateTaskMutation.mutate({
        taskId: task.id,
        dueDate: format(randomDate, "yyyy-MM-dd")
      });
    });
    
    // Close the dialog and clear selections
    setIsRandomizeOpen(false);
    setSelectedTasks([]);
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
    <div className="py-6">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        <div className="flex flex-col justify-between md:flex-row md:items-center mb-6">
          <h1 className="text-2xl font-semibold text-[#3D4852]">Calendar</h1>
          
          <div className="flex mt-4 space-x-2 md:mt-0">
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
              onClick={goToPreviousMonth}
              className="text-[#6B7C93]"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={goToNextMonth}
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
                    Select the tasks you want to randomly assign to dates within the specified range.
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
            {format(currentDate, "MMMM yyyy")}
          </h2>
        </div>

        <Card>
          <CardContent className="p-4">
            {/* Calendar grid */}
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
                          className={cn(
                            "text-xs p-1 rounded truncate",
                            task.priority === "high" && "bg-red-100 text-red-800",
                            task.priority === "medium" && "bg-yellow-100 text-yellow-800",
                            task.priority === "low" && "bg-green-100 text-green-800"
                          )}
                        >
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Calendar;