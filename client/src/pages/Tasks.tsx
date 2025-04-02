import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import TaskList from "@/components/tasks/TaskList";
import TaskForm from "@/components/tasks/TaskForm";
import TaskCompletionModal from "@/components/tasks/TaskCompletionModal";
import TaskRescheduleModal from "@/components/tasks/TaskRescheduleModal";
import TaskDeletionModal from "@/components/tasks/TaskDeletionModal";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Filter } from "lucide-react";
import { useTaskActions } from "@/hooks/useTaskActions";
import { format, isToday, isThisWeek, isPast, isFuture } from "date-fns";

const Tasks = () => {
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [tab, setTab] = useState("today");
  
  const { 
    taskToComplete, 
    taskToReschedule, 
    taskToDelete, 
    setTaskToComplete, 
    setTaskToReschedule, 
    setTaskToDelete,
    handleStartPomodoro
  } = useTaskActions();

  // Fetch tasks
  const { data: tasks, isLoading } = useQuery({
    queryKey: ["/api/tasks"],
  });

  // Filter and sort tasks
  const filterTasks = () => {
    if (!tasks) return [];

    // First filter by tab (today, upcoming, all)
    let filteredTasks = [...tasks].filter(task => {
      // Filter out completed and deleted tasks
      if (task.status === "completed" || task.status === "deleted") return false;

      if (tab === "today") {
        // Include tasks due today or overdue
        if (!task.dueDate) return false;
        return isToday(new Date(task.dueDate)) || (isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate)));
      } else if (tab === "upcoming") {
        // Include tasks due in the future (not today)
        if (!task.dueDate) return true; // Tasks with no due date also appear in upcoming
        return isFuture(new Date(task.dueDate));
      }
      
      return true; // "all" tab
    });

    // Then filter by category if applicable
    if (filter !== "all") {
      filteredTasks = filteredTasks.filter(task => task.category === filter);
    }

    // Then filter by priority if applicable
    if (priorityFilter !== "all") {
      filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
    }

    // Sort by priority and due date
    return filteredTasks.sort((a, b) => {
      // Priority order: high > medium > low
      const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      
      if (priorityDiff !== 0) return priorityDiff;
      
      // Then sort by due date (null dates at the end)
      if (!a.dueDate && b.dueDate) return 1;
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && !b.dueDate) return 0;
      
      return new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime();
    });
  };

  // Get unique categories from tasks
  const getCategories = () => {
    if (!tasks) return [];
    
    const categories = new Set<string>();
    tasks.forEach(task => {
      if (task.category) categories.add(task.category);
    });
    
    return Array.from(categories);
  };

  const filteredTasks = filterTasks();
  const categories = getCategories();

  return (
    <div className="py-6">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        <div className="flex flex-col justify-between md:flex-row md:items-center">
          <h1 className="text-2xl font-semibold text-[#3D4852]">Tasks</h1>
          
          <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 mt-2 md:mt-0">
            <Dialog open={isTaskFormOpen} onOpenChange={setIsTaskFormOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#2C4BFF] hover:bg-[#2C4BFF]/90">
                  <Plus className="w-4 h-4 mr-2" />
                  New Task
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <TaskForm onSuccess={() => setIsTaskFormOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <div className="mt-6">
          <Tabs defaultValue="today" value={tab} onValueChange={setTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <TabsList className="mb-4 md:mb-0">
                <TabsTrigger value="today">Today</TabsTrigger>
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="all">All Tasks</TabsTrigger>
              </TabsList>
              
              <div className="flex space-x-2">
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-[130px]">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="p-6 mt-4 bg-white rounded-xl shadow-md">
              <TabsContent value="today" className="mt-0">
                <TaskList
                  tasks={filteredTasks}
                  isLoading={isLoading}
                  onStartPomodoro={handleStartPomodoro}
                  onCompleteTask={setTaskToComplete}
                  onRescheduleTask={setTaskToReschedule}
                  onDeleteTask={setTaskToDelete}
                />
              </TabsContent>
              <TabsContent value="upcoming" className="mt-0">
                <TaskList
                  tasks={filteredTasks}
                  isLoading={isLoading}
                  onStartPomodoro={handleStartPomodoro}
                  onCompleteTask={setTaskToComplete}
                  onRescheduleTask={setTaskToReschedule}
                  onDeleteTask={setTaskToDelete}
                />
              </TabsContent>
              <TabsContent value="all" className="mt-0">
                <TaskList
                  tasks={filteredTasks}
                  isLoading={isLoading}
                  onStartPomodoro={handleStartPomodoro}
                  onCompleteTask={setTaskToComplete}
                  onRescheduleTask={setTaskToReschedule}
                  onDeleteTask={setTaskToDelete}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Task Action Modals */}
      <TaskCompletionModal 
        taskId={taskToComplete} 
        isOpen={taskToComplete !== null}
        onClose={() => setTaskToComplete(null)}
      />
      
      <TaskRescheduleModal 
        taskId={taskToReschedule} 
        isOpen={taskToReschedule !== null}
        onClose={() => setTaskToReschedule(null)}
      />
      
      <TaskDeletionModal 
        taskId={taskToDelete} 
        isOpen={taskToDelete !== null}
        onClose={() => setTaskToDelete(null)}
      />
    </div>
  );
};

export default Tasks;
