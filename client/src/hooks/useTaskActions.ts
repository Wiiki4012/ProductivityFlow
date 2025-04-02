import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useTaskActions() {
  const { toast } = useToast();
  const [taskToComplete, setTaskToComplete] = useState<number | null>(null);
  const [taskToReschedule, setTaskToReschedule] = useState<number | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const [activeTask, setActiveTask] = useState<number | null>(null);
  
  // Start a pomodoro session for a task
  const handleStartPomodoro = (taskId: number) => {
    setActiveTask(taskId);
    
    // This will be integrated with the PomodoroTimer component
    // which handles the actual session creation
    toast({
      title: "Ready to Focus",
      description: "Task selected for Pomodoro session.",
    });
  };
  
  // Complete a task mutation
  const completeTaskMutation = useMutation({
    mutationFn: async ({ id, reflection }: { id: number; reflection?: string }) => {
      return apiRequest("POST", `/api/tasks/${id}/complete`, { reflection });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setTaskToComplete(null);
      toast({
        title: "Task Completed",
        description: "Congratulations on completing your task!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Reschedule a task mutation
  const rescheduleTaskMutation = useMutation({
    mutationFn: async ({ 
      id, 
      rescheduleReason, 
      newDueDate 
    }: { 
      id: number; 
      rescheduleReason: string; 
      newDueDate: string 
    }) => {
      return apiRequest("POST", `/api/tasks/${id}/reschedule`, {
        rescheduleReason,
        newDueDate,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setTaskToReschedule(null);
      toast({
        title: "Task Rescheduled",
        description: "Your task has been rescheduled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reschedule task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Delete a task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async ({ id, deleteReason }: { id: number; deleteReason: string }) => {
      return apiRequest("POST", `/api/tasks/${id}/delete-with-reason`, {
        deleteReason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setTaskToDelete(null);
      toast({
        title: "Task Deleted",
        description: "Your task has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Handle task completion
  const handleCompleteTask = (id: number, reflection?: string) => {
    completeTaskMutation.mutate({ id, reflection });
  };
  
  // Handle task rescheduling
  const handleRescheduleTask = (id: number, rescheduleReason: string, newDueDate: string) => {
    rescheduleTaskMutation.mutate({ id, rescheduleReason, newDueDate });
  };
  
  // Handle task deletion
  const handleDeleteTask = (id: number, deleteReason: string) => {
    deleteTaskMutation.mutate({ id, deleteReason });
  };
  
  return {
    taskToComplete,
    taskToReschedule,
    taskToDelete,
    activeTask,
    setTaskToComplete,
    setTaskToReschedule,
    setTaskToDelete,
    setActiveTask,
    handleStartPomodoro,
    handleCompleteTask,
    handleRescheduleTask,
    handleDeleteTask,
    isCompletingTask: completeTaskMutation.isPending,
    isReschedulingTask: rescheduleTaskMutation.isPending,
    isDeletingTask: deleteTaskMutation.isPending,
  };
}
