import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLoadingQuery, useLoadingMutation } from "@/hooks/use-loading-query";

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate?: string | null;
  category?: string;
  pomodoroEstimate: number;
  pomodoroCompleted: number;
  reflection?: string | null;
  rescheduleReason?: string | null;
  deleteReason?: string | null;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  priority: string;
  dueDate?: Date | null;
  category?: string;
  pomodoroEstimate: number;
}

export function useTasks() {
  const { toast } = useToast();
  
  // Fetch all tasks
  const tasksQuery = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });
  
  // Add loading UI with our custom hook
  const {
    data: tasks,
    isLoading,
    isError,
    error,
    refetch
  } = useLoadingQuery(tasksQuery, 'tasks');
  
  // Create a new task
  const createMutation = useMutation({
    mutationFn: async (taskData: CreateTaskData) => {
      return apiRequest("POST", "/api/tasks", {
        ...taskData,
        dueDate: taskData.dueDate ? taskData.dueDate.toISOString() : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Created",
        description: "Your task has been created successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Add loading UI with our custom hook
  const createTaskMutation = useLoadingMutation(createMutation, 'form', {
    text: 'Creating your task...',
    mascotVariant: 'happy'
  });
  
  // Update an existing task
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Task> }) => {
      return apiRequest("PATCH", `/api/tasks/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Updated",
        description: "Your task has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Add loading UI with our custom hook
  const updateTaskMutation = useLoadingMutation(updateMutation, 'tasks', {
    text: 'Updating task...',
    type: 'overlay'
  });
  
  // Complete a task
  const completeMutation = useMutation({
    mutationFn: async ({ id, reflection }: { id: number; reflection?: string }) => {
      return apiRequest("POST", `/api/tasks/${id}/complete`, { reflection });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Completed",
        description: "Congratulations on completing your task!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to complete task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Add loading UI with our custom hook
  const completeTaskMutation = useLoadingMutation(completeMutation, 'tasks', {
    text: 'Marking task as complete...',
    mascotVariant: 'happy',
    showMascot: true
  });
  
  // Reschedule a task
  const rescheduleMutation = useMutation({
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
      toast({
        title: "Task Rescheduled",
        description: "Your task has been rescheduled successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to reschedule task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Add loading UI with our custom hook
  const rescheduleTaskMutation = useLoadingMutation(rescheduleMutation, 'tasks', {
    text: 'Rescheduling your task...',
    mascotVariant: 'thinking',
    showMascot: true
  });
  
  // Delete a task
  const deleteMutation = useMutation({
    mutationFn: async ({ id, deleteReason }: { id: number; deleteReason: string }) => {
      return apiRequest("POST", `/api/tasks/${id}/delete-with-reason`, {
        deleteReason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Deleted",
        description: "Your task has been deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Add loading UI with our custom hook
  const deleteTaskMutation = useLoadingMutation(deleteMutation, 'tasks', {
    text: 'Deleting task...',
    type: 'overlay'
  });
  
  // Filter tasks by status
  const getTasksByStatus = (status: string) => {
    return tasks?.filter(task => task.status === status) || [];
  };
  
  // Get pending tasks (not completed or deleted)
  const pendingTasks = tasks?.filter(
    task => task.status !== "completed" && task.status !== "deleted"
  ) || [];
  
  // Get completed tasks
  const completedTasks = getTasksByStatus("completed");
  
  // Get rescheduled tasks
  const rescheduledTasks = getTasksByStatus("rescheduled");
  
  // Get deleted tasks
  const deletedTasks = getTasksByStatus("deleted");
  
  return {
    tasks,
    isLoading,
    isError,
    error,
    refetch,
    pendingTasks,
    completedTasks,
    rescheduledTasks,
    deletedTasks,
    createTask: createTaskMutation.mutate,
    updateTask: updateTaskMutation.mutate,
    completeTask: completeTaskMutation.mutate,
    rescheduleTask: rescheduleTaskMutation.mutate,
    deleteTask: deleteTaskMutation.mutate,
    isCreating: createTaskMutation.isPending,
    isUpdating: updateTaskMutation.isPending,
    isCompleting: completeTaskMutation.isPending,
    isRescheduling: rescheduleTaskMutation.isPending,
    isDeleting: deleteTaskMutation.isPending,
  };
}
