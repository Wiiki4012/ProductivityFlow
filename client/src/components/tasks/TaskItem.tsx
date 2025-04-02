import { CheckboxIcon, Pencil2Icon, TrashIcon, TimerIcon } from "@radix-ui/react-icons";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { format, isToday, isPast, formatDistanceToNow } from "date-fns";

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

interface TaskItemProps {
  task: Task;
  onStartPomodoro: () => void;
  onComplete: () => void;
  onReschedule: () => void;
  onDelete: () => void;
}

const TaskItem = ({ task, onStartPomodoro, onComplete, onReschedule, onDelete }: TaskItemProps) => {
  // Format due date
  const getDueDateText = () => {
    if (!task.dueDate) return "No due date";
    
    const dueDate = new Date(task.dueDate);
    
    if (isToday(dueDate)) {
      return `Due today at ${format(dueDate, "h:mm a")}`;
    } else if (isPast(dueDate)) {
      return `Overdue by ${formatDistanceToNow(dueDate)}`;
    } else {
      return `Due ${format(dueDate, "MMM d")} at ${format(dueDate, "h:mm a")}`;
    }
  };

  // Get category badge color
  const getCategoryColor = (category?: string) => {
    const categories: Record<string, string> = {
      "Work": "bg-[#2C4BFF] bg-opacity-10 text-[#2C4BFF]",
      "Analytics": "bg-[#6B7C93] bg-opacity-10 text-[#6B7C93]",
      "Meeting": "bg-[#FFAB00] bg-opacity-10 text-[#FFAB00]",
      "Presentation": "bg-[#00CF92] bg-opacity-10 text-[#00CF92]",
      "Personal": "bg-[#FF5630] bg-opacity-10 text-[#FF5630]",
    };
    
    return category && categories[category] 
      ? categories[category] 
      : "bg-[#6B7C93] bg-opacity-10 text-[#6B7C93]";
  };

  // Get priority style
  const getPriorityText = (priority: string) => {
    const priorities: Record<string, string> = {
      "high": "High priority",
      "medium": "Medium priority",
      "low": "Low priority",
    };
    
    return priorities[priority] || "Medium priority";
  };

  return (
    <div className="p-4 mb-4 transition-all border rounded-lg shadow-sm task-card border-[#E5E9F2] hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="flex items-center h-5 mt-0.5">
            <Checkbox 
              className="rounded-md"
              onCheckedChange={() => onComplete()}
            />
          </div>
          <div>
            <h3 className="text-base font-medium text-[#3D4852]">{task.title}</h3>
            <p className="mt-1 text-sm text-[#6B7C93]">
              {getPriorityText(task.priority)} • {getDueDateText()}
            </p>
          </div>
        </div>
        <div className="flex space-x-1">
          <button 
            onClick={onReschedule}
            className="p-1 text-[#6B7C93] hover:text-[#2C4BFF]"
            aria-label="Reschedule task"
          >
            <Pencil2Icon className="w-4 h-4" />
          </button>
          <button 
            onClick={onDelete}
            className="p-1 text-[#6B7C93] hover:text-[#FF5630]"
            aria-label="Delete task"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex items-center mt-3 space-x-3">
        {task.category && (
          <Badge variant="outline" className={`${getCategoryColor(task.category)}`}>
            {task.category}
          </Badge>
        )}
        <div className="flex items-center text-sm text-[#6B7C93]">
          <TimerIcon className="w-4 h-4 mr-1" />
          {task.pomodoroEstimate} pomodoro{task.pomodoroEstimate !== 1 ? 's' : ''}
        </div>
        <button 
          onClick={onStartPomodoro}
          className="text-xs font-medium text-[#2C4BFF] hover:underline"
        >
          Start Focus
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
