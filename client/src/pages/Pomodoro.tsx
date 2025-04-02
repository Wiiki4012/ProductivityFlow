import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { usePomodoro } from "@/hooks/usePomodoro";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TaskList from "@/components/tasks/TaskList";
import PomodoroTimer from "@/components/pomodoro/PomodoroTimer";
import { useTaskActions } from "@/hooks/useTaskActions";
import { Play, Pause, SkipForward, Activity, TimerReset, TimerOff, Settings } from "lucide-react";
import TaskCompletionModal from "@/components/tasks/TaskCompletionModal";
import TaskRescheduleModal from "@/components/tasks/TaskRescheduleModal";
import TaskDeletionModal from "@/components/tasks/TaskDeletionModal";

const Pomodoro = () => {
  const { toast } = useToast();
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [sessionType, setSessionType] = useState<"pomodoro" | "shortBreak" | "longBreak">("pomodoro");
  
  const { 
    taskToComplete, 
    taskToReschedule, 
    taskToDelete, 
    setTaskToComplete, 
    setTaskToReschedule, 
    setTaskToDelete,
    handleStartPomodoro
  } = useTaskActions();
  
  const {
    isActive,
    isPaused,
    timeRemaining,
    progress,
    pomodoroCount,
    startPomodoro,
    pauseResumePomodoro,
    skipPomodoro,
    resetPomodoro,
    changeSessionType
  } = usePomodoro(selectedTaskId);

  // Fetch tasks
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks"],
  });

  // Fetch user preferences
  const { data: preferences, isLoading: preferencesLoading } = useQuery({
    queryKey: ["/api/user-preferences"],
  });

  // Get the selected task
  const selectedTask = selectedTaskId 
    ? tasks?.find((task: any) => task.id === selectedTaskId) 
    : null;

  // Format time display (MM:SS)
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle session type change
  const handleSessionTypeChange = (type: "pomodoro" | "shortBreak" | "longBreak") => {
    setSessionType(type);
    changeSessionType(type);
  };

  // Handle task selection
  const handleTaskSelect = (taskId: number) => {
    if (isActive) {
      toast({
        title: "Warning",
        description: "Please finish or cancel current session before starting a new one.",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedTaskId(taskId);
    startPomodoro(taskId);
  };

  // Get filtered tasks (not completed or deleted)
  const activeTasks = tasks
    ? tasks.filter((task: any) => task.status !== "completed" && task.status !== "deleted")
    : [];

  // Sort tasks by priority
  const sortedTasks = [...(activeTasks || [])].sort((a: any, b: any) => {
    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  return (
    <div className="py-6">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
        <h1 className="text-2xl font-semibold text-[#3D4852]">Pomodoro Timer</h1>
        
        <div className="mt-6 grid gap-6 md:grid-cols-12">
          {/* Timer Section */}
          <div className="md:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Focus Timer</CardTitle>
                <CardDescription>
                  {selectedTask 
                    ? `Working on: ${selectedTask.title}`
                    : "Select a task to start focusing"}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <Tabs defaultValue="pomodoro" value={sessionType} onValueChange={(v) => handleSessionTypeChange(v as any)}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
                    <TabsTrigger value="shortBreak">Short Break</TabsTrigger>
                    <TabsTrigger value="longBreak">Long Break</TabsTrigger>
                  </TabsList>
                  
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="relative w-48 h-48">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="#E5E9F2" strokeWidth="6" />
                        <circle 
                          className="transform -rotate-90 origin-center transition-all"
                          cx="50" 
                          cy="50" 
                          r="45" 
                          fill="none" 
                          stroke={sessionType === "pomodoro" ? "#2C4BFF" : sessionType === "shortBreak" ? "#00CF92" : "#FFAB00"} 
                          strokeWidth="6" 
                          strokeDasharray="283" 
                          strokeDashoffset={283 - (progress / 100) * 283} 
                          strokeLinecap="round" 
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-[#3D4852]">{formatTime(timeRemaining)}</span>
                        <span className="mt-1 text-sm font-medium text-[#6B7C93]">
                          {isActive 
                            ? isPaused ? "Paused" : "remaining" 
                            : "Ready to start"}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-3 mt-6">
                      {!isActive ? (
                        <Button 
                          onClick={() => selectedTaskId && startPomodoro(selectedTaskId)}
                          disabled={!selectedTaskId}
                          className="bg-[#2C4BFF] hover:bg-[#2C4BFF]/90"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Start
                        </Button>
                      ) : (
                        <>
                          <Button 
                            onClick={pauseResumePomodoro}
                            variant="outline"
                            className="min-w-[100px]"
                          >
                            {isPaused ? (
                              <>
                                <Play className="w-4 h-4 mr-2" />
                                Resume
                              </>
                            ) : (
                              <>
                                <Pause className="w-4 h-4 mr-2" />
                                Pause
                              </>
                            )}
                          </Button>
                          
                          <Button 
                            onClick={skipPomodoro}
                            variant="outline"
                            className="min-w-[100px]"
                          >
                            <SkipForward className="w-4 h-4 mr-2" />
                            Skip
                          </Button>
                          
                          <Button 
                            onClick={resetPomodoro}
                            variant="outline"
                            className="min-w-[100px]"
                          >
                            <TimerReset className="w-4 h-4 mr-2" />
                            Reset
                          </Button>
                        </>
                      )}
                    </div>
                    
                    {isActive && (
                      <div className="w-full mt-8">
                        <h3 className="mb-2 text-sm font-medium text-[#4A5568]">Session Progress</h3>
                        <div className="flex w-full h-2 rounded-full overflow-hidden bg-[#E5E9F2]">
                          <div 
                            className="h-full transition-all"
                            style={{ 
                              width: `${progress}%`,
                              backgroundColor: sessionType === "pomodoro" ? "#2C4BFF" : sessionType === "shortBreak" ? "#00CF92" : "#FFAB00"
                            }}
                          />
                        </div>
                        <div className="flex justify-between mt-2">
                          <span className="text-xs text-[#6B7C93]">{pomodoroCount} of 4 pomodoros</span>
                          <span className="text-xs text-[#6B7C93]">
                            {sessionType === "pomodoro" 
                              ? `${preferences?.pomodoroLength ? preferences.pomodoroLength / 60 : 25} min focus`
                              : sessionType === "shortBreak" 
                                ? `${preferences?.shortBreakLength ? preferences.shortBreakLength / 60 : 5} min break`
                                : `${preferences?.longBreakLength ? preferences.longBreakLength / 60 : 15} min break`
                            }
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </Tabs>
              </CardContent>
            </Card>
          </div>
          
          {/* Task Selection Section */}
          <div className="md:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle>Task Selection</CardTitle>
                <CardDescription>Select a task to focus on</CardDescription>
              </CardHeader>
              
              <CardContent>
                {tasksLoading ? (
                  <div className="flex justify-center p-4">
                    <Activity className="w-6 h-6 animate-spin text-[#2C4BFF]" />
                  </div>
                ) : sortedTasks.length === 0 ? (
                  <div className="p-6 text-center border rounded-lg border-[#E5E9F2]">
                    <TimerOff className="mx-auto w-8 h-8 text-[#6B7C93]" />
                    <h3 className="mt-2 mb-1 text-base font-medium text-[#3D4852]">No tasks available</h3>
                    <p className="text-sm text-[#6B7C93]">Add tasks in the Tasks section to get started.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                    {sortedTasks.map((task: any) => (
                      <div 
                        key={task.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedTaskId === task.id 
                            ? 'border-[#2C4BFF] bg-[#2C4BFF]/5' 
                            : 'border-[#E5E9F2] hover:border-[#2C4BFF] hover:bg-[#2C4BFF]/5'
                        }`}
                        onClick={() => handleTaskSelect(task.id)}
                      >
                        <h3 className="font-medium text-[#3D4852]">{task.title}</h3>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-[#6B7C93]">
                            {task.pomodoroEstimate} pomodoro{task.pomodoroEstimate !== 1 ? 's' : ''}
                          </span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            task.priority === 'high' 
                              ? 'bg-[#FF5630]/10 text-[#FF5630]' 
                              : task.priority === 'medium' 
                                ? 'bg-[#FFAB00]/10 text-[#FFAB00]' 
                                : 'bg-[#6B7C93]/10 text-[#6B7C93]'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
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

export default Pomodoro;
