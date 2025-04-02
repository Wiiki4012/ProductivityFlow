import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function usePomodoro(taskId: number | null) {
  const { toast } = useToast();
  
  // States
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [progress, setProgress] = useState(0);
  const [pomodoroCount, setPomodoroCount] = useState(1);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [sessionType, setSessionType] = useState<"pomodoro" | "shortBreak" | "longBreak">("pomodoro");
  
  // Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalDurationRef = useRef(0);
  
  // Fetch user preferences
  const { data: preferences } = useQuery({
    queryKey: ["/api/user-preferences"],
  });
  
  // Get session duration based on type and preferences
  const getSessionDuration = (type: "pomodoro" | "shortBreak" | "longBreak") => {
    if (!preferences) {
      // Default durations in seconds
      return type === "pomodoro" ? 25 * 60 : type === "shortBreak" ? 5 * 60 : 15 * 60;
    }
    
    switch (type) {
      case "pomodoro":
        return preferences.pomodoroLength;
      case "shortBreak":
        return preferences.shortBreakLength;
      case "longBreak":
        return preferences.longBreakLength;
    }
  };
  
  // Start pomodoro session mutation
  const startSessionMutation = useMutation({
    mutationFn: async ({ 
      taskId, 
      duration 
    }: { 
      taskId: number; 
      duration: number 
    }) => {
      return apiRequest(
        "POST",
        "/api/pomodoro-sessions",
        {
          taskId,
          startTime: new Date().toISOString(),
          duration
        }
      );
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro-sessions"] });
      setCurrentSessionId(data.id);
      
      // Initialize timer state
      const duration = getSessionDuration(sessionType);
      totalDurationRef.current = duration;
      setTimeRemaining(duration);
      setProgress(0);
      setIsActive(true);
      setIsPaused(false);
      
      toast({
        title: "Pomodoro Started",
        description: sessionType === "pomodoro" 
          ? "Focus session started. Stay concentrated!" 
          : "Break started. Take some time to relax.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start Pomodoro session",
        variant: "destructive",
      });
    }
  });
  
  // Update pomodoro session mutation
  const updateSessionMutation = useMutation({
    mutationFn: async ({ 
      sessionId,
      completed,
      interrupted
    }: { 
      sessionId: number;
      completed: boolean;
      interrupted?: boolean;
    }) => {
      return apiRequest(
        "PATCH",
        `/api/pomodoro-sessions/${sessionId}`,
        { 
          endTime: new Date().toISOString(),
          completed,
          interrupted: interrupted || false
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      
      // Reset timer state
      setCurrentSessionId(null);
      setIsActive(false);
      setIsPaused(false);
      
      // Check if we should auto-start the next session
      if (preferences) {
        if (sessionType === "pomodoro" && preferences.autoStartBreaks) {
          // If we just finished a pomodoro, determine which break to start
          const nextSessionType = (pomodoroCount % preferences.longBreakInterval === 0) 
            ? "longBreak" 
            : "shortBreak";
          
          setTimeout(() => {
            changeSessionType(nextSessionType);
            if (taskId) startPomodoro(taskId);
          }, 1000);
        } else if (sessionType !== "pomodoro" && preferences.autoStartPomodoros) {
          // If we just finished a break, start the next pomodoro
          setTimeout(() => {
            changeSessionType("pomodoro");
            if (taskId) startPomodoro(taskId);
          }, 1000);
        }
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update Pomodoro session",
        variant: "destructive",
      });
    }
  });
  
  // Timer logic
  useEffect(() => {
    if (isActive && !isPaused) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Timer completed
            if (currentSessionId) {
              updateSessionMutation.mutate({
                sessionId: currentSessionId,
                completed: true
              });
              
              // Increment pomodoro count if we just finished a focus session
              if (sessionType === "pomodoro") {
                setPomodoroCount(prev => prev + 1);
              }
              
              toast({
                title: sessionType === "pomodoro" ? "Pomodoro Completed!" : "Break Completed!",
                description: sessionType === "pomodoro" 
                  ? "Great job! Time for a break." 
                  : "Break is over. Ready for the next pomodoro?",
              });
            }
            
            clearInterval(timerRef.current!);
            return 0;
          }
          
          // Update progress
          const elapsed = totalDurationRef.current - prev + 1;
          const newProgress = (elapsed / totalDurationRef.current) * 100;
          setProgress(newProgress);
          
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, isPaused, currentSessionId, sessionType]);
  
  // Start a pomodoro session
  const startPomodoro = (taskId: number) => {
    if (isActive) {
      toast({
        title: "Session in Progress",
        description: "Please complete or cancel the current session before starting a new one.",
        variant: "destructive",
      });
      return;
    }
    
    const duration = getSessionDuration(sessionType);
    totalDurationRef.current = duration;
    
    startSessionMutation.mutate({
      taskId,
      duration
    });
  };
  
  // Pause or resume the pomodoro session
  const pauseResumePomodoro = () => {
    setIsPaused(prev => !prev);
  };
  
  // Skip the current pomodoro session
  const skipPomodoro = () => {
    if (currentSessionId) {
      updateSessionMutation.mutate({
        sessionId: currentSessionId,
        completed: false,
        interrupted: true
      });
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    setIsActive(false);
    setIsPaused(false);
    setProgress(0);
  };
  
  // Reset the current pomodoro session
  const resetPomodoro = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // If there's an active session, mark it as interrupted
    if (currentSessionId) {
      updateSessionMutation.mutate({
        sessionId: currentSessionId,
        completed: false,
        interrupted: true
      });
    }
    
    // Reset the timer but keep the session type
    const duration = getSessionDuration(sessionType);
    totalDurationRef.current = duration;
    setTimeRemaining(duration);
    setProgress(0);
    setIsActive(false);
    setIsPaused(false);
    setCurrentSessionId(null);
  };
  
  // Change session type
  const changeSessionType = (type: "pomodoro" | "shortBreak" | "longBreak") => {
    // If there's an active session, end it first
    if (isActive && currentSessionId) {
      updateSessionMutation.mutate({
        sessionId: currentSessionId,
        completed: false,
        interrupted: true
      });
    }
    
    setSessionType(type);
    const duration = getSessionDuration(type);
    totalDurationRef.current = duration;
    setTimeRemaining(duration);
    setProgress(0);
    setIsActive(false);
    setIsPaused(false);
    setCurrentSessionId(null);
  };
  
  return {
    isActive,
    isPaused,
    timeRemaining,
    progress,
    pomodoroCount,
    sessionType,
    startPomodoro,
    pauseResumePomodoro,
    skipPomodoro,
    resetPomodoro,
    changeSessionType
  };
}
