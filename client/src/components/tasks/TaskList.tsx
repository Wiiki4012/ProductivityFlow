import { useState } from "react";
import TaskItem from "./TaskItem";
import { ChevronDownIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isToday, isPast, addDays } from "date-fns";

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

interface TaskListProps {
  tasks?: Task[];
  isLoading: boolean;
  onStartPomodoro: (taskId: number) => void;
  onCompleteTask: (taskId: number) => void;
  onRescheduleTask: (taskId: number) => void;
  onDeleteTask: (taskId: number) => void;
  limit?: number;
}

const TaskList = ({
  tasks,
  isLoading,
  onStartPomodoro,
  onCompleteTask,
  onRescheduleTask,
  onDeleteTask,
  limit
}: TaskListProps) => {
  const [showAll, setShowAll] = useState(false);

  // Filter active tasks
  const activeTasks = tasks?.filter(task => 
    task.status !== 'completed' && task.status !== 'deleted'
  ) || [];

  // Sort tasks by priority and due date
  const sortedTasks = [...activeTasks].sort((a, b) => {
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

  // Get today's tasks
  const todayTasks = sortedTasks.filter(task => {
    if (!task.dueDate) return false;
    return isToday(new Date(task.dueDate)) || isPast(new Date(task.dueDate));
  });

  // Determine which tasks to display based on limit
  const displayedTasks = limit ? todayTasks.slice(0, limit) : todayTasks;
  const hasMoreTasks = limit ? todayTasks.length > limit : false;

  // Loading skeletons
  if (isLoading) {
    return (
      <>
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-4 mb-4 border rounded-lg shadow-sm border-[#E5E9F2]">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <Skeleton className="w-4 h-4 mt-1" />
                <div className="flex-1">
                  <Skeleton className="w-48 h-5 mb-2" />
                  <Skeleton className="w-32 h-4" />
                </div>
              </div>
              <Skeleton className="w-16 h-8" />
            </div>
            <div className="flex items-center mt-3 space-x-3">
              <Skeleton className="w-16 h-5" />
              <Skeleton className="w-24 h-5" />
            </div>
          </div>
        ))}
      </>
    );
  }

  // Empty state
  if (!tasks || tasks.length === 0 || todayTasks.length === 0) {
    return (
      <div className="p-6 text-center border rounded-lg border-[#E5E9F2]">
        <h3 className="mb-2 text-base font-medium text-[#3D4852]">No tasks for today</h3>
        <p className="text-sm text-[#6B7C93]">Add a task to get started with your day.</p>
      </div>
    );
  }

  return (
    <>
      {displayedTasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onStartPomodoro={() => onStartPomodoro(task.id)}
          onComplete={() => onCompleteTask(task.id)}
          onReschedule={() => onRescheduleTask(task.id)}
          onDelete={() => onDeleteTask(task.id)}
        />
      ))}

      {hasMoreTasks && (
        <button
          onClick={() => setShowAll(true)}
          className="flex items-center justify-center w-full px-4 py-3 mt-2 text-sm font-medium transition-all rounded-lg text-[#6B7C93] hover:bg-[#E5E9F2]"
        >
          View All Tasks
          <ChevronDownIcon className="w-4 h-4 ml-1" />
        </button>
      )}
    </>
  );
};

export default TaskList;
