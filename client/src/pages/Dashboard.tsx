import { useState } from "react";
import PomodoroTimer from "@/components/pomodoro/PomodoroTimer";
import TaskList from "@/components/tasks/TaskList";
import WeeklySummary from "@/components/analytics/WeeklySummary";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import TaskCompletionModal from "@/components/tasks/TaskCompletionModal";
import TaskRescheduleModal from "@/components/tasks/TaskRescheduleModal";
import TaskDeletionModal from "@/components/tasks/TaskDeletionModal";
import TaskForm from "@/components/tasks/TaskForm";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

const Dashboard = () => {
  const { toast } = useToast();
  const [activeTask, setActiveTask] = useState<number | null>(null);
  const [taskToComplete, setTaskToComplete] = useState<number | null>(null);
  const [taskToReschedule, setTaskToReschedule] = useState<number | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);

  // Fetch tasks
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks"],
  });

  // Fetch active pomodoro session if any
  const { data: pomodoroSessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/pomodoro-sessions"],
  });

  // Find the active session
  const activeSession = pomodoroSessions?.find(
    (session: any) => !session.endTime && !session.interrupted
  );

  // Get the active task if there's an active session
  const currentTask = activeSession
    ? tasks?.find((task: any) => task.id === activeSession.taskId)
    : null;

  // Function to start a pomodoro session for a task
  const handleStartPomodoro = (taskId: number) => {
    setActiveTask(taskId);
  };

  return (
    <div className="py-6">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        <h1 className="text-2xl font-semibold text-[#3D4852]">Dashboard</h1>
      </div>

      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        {/* Active Pomodoro Session */}
        <PomodoroTimer 
          currentTask={currentTask} 
          activeSession={activeSession} 
        />

        {/* Tasks and Analytics Grid */}
        <div className="grid grid-cols-1 gap-6 mt-6 lg:grid-cols-3">
          {/* Task List */}
          <div className="col-span-1 lg:col-span-2">
            <div className="p-6 bg-white rounded-xl shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-[#3D4852]">Today's Tasks</h2>
                <Dialog open={isTaskFormOpen} onOpenChange={setIsTaskFormOpen}>
                  <DialogTrigger asChild>
                    <button className="px-4 py-2 text-sm font-medium text-white transition-all rounded-lg bg-[#2C4BFF] hover:bg-opacity-90">
                      Add Task
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <TaskForm onSuccess={() => setIsTaskFormOpen(false)} />
                  </DialogContent>
                </Dialog>
              </div>

              <TaskList 
                onStartPomodoro={handleStartPomodoro}
                onCompleteTask={setTaskToComplete}
                onRescheduleTask={setTaskToReschedule}
                onDeleteTask={setTaskToDelete}
                isLoading={tasksLoading}
                tasks={tasks}
              />
            </div>
          </div>

          {/* Analytics Summary */}
          <div className="col-span-1">
            <WeeklySummary />
          </div>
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

export default Dashboard;
