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

  // Use the tasks that were passed in, as they're already filtered by the parent component
  const sortedTasks = tasks || [];

  // Determine which tasks to display based on limit
  const displayedTasks = limit ? sortedTasks.slice(0, limit) : sortedTasks;
  const hasMoreTasks = limit ? sortedTasks.length > limit : false;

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
  if (!sortedTasks || sortedTasks.length === 0) {
    return (
      <div className="p-6 text-center border rounded-lg border-[#E5E9F2]">
        <h3 className="mb-2 text-base font-medium text-[#3D4852]">No tasks available</h3>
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
