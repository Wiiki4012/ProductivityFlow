import { useState, useEffect, useRef } from 'react';
import PomodoroControls from './PomodoroControls';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { format, formatDistance } from 'date-fns';

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
}

interface PomodoroSession {
  id: number;
  taskId: number;
  startTime: string;
  endTime: string | null;
  duration: number;
  completed: boolean;
  interrupted: boolean;
}

interface PomodoroTimerProps {
  currentTask?: Task | null;
  activeSession?: PomodoroSession | null;
}

const PomodoroTimer = ({ currentTask, activeSession }: PomodoroTimerProps) => {
  const { toast } = useToast();
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [pomodoroCount, setPomodoroCount] = useState<number>(1);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch user preferences
  const { data: preferences } = useQuery({
    queryKey: ['/api/user-preferences'],
  });

  // Calculate total session length and progress
  const pomodoroLength = preferences?.pomodoroLength || 25 * 60; // default 25 minutes in seconds
  
  // Initialize timer with active session if available
  useEffect(() => {
    if (activeSession) {
      const startTime = new Date(activeSession.startTime).getTime();
      const currentTime = new Date().getTime();
      const elapsedSeconds = Math.floor((currentTime - startTime) / 1000);
      const remaining = Math.max(0, activeSession.duration - elapsedSeconds);
      
      setTimeRemaining(remaining);
      setIsActive(true);
      setIsPaused(false);
      
      // Calculate progress
      const progressValue = ((activeSession.duration - remaining) / activeSession.duration) * 100;
      setProgress(progressValue);
    } else {
      setTimeRemaining(pomodoroLength);
      setIsActive(false);
      setIsPaused(false);
      setProgress(0);
    }
  }, [activeSession, pomodoroLength]);

  // Timer logic
  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          
          // Update progress
          const newProgress = ((pomodoroLength - prev + 1) / pomodoroLength) * 100;
          setProgress(newProgress);
          
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPaused, pomodoroLength]);

  // Update pomodoro session mutation
  const updateSessionMutation = useMutation({
    mutationFn: async ({ sessionId, completed, interrupted }: { sessionId: number, completed: boolean, interrupted?: boolean }) => {
      return apiRequest(
        'PATCH',
        `/api/pomodoro-sessions/${sessionId}`,
        { 
          endTime: new Date().toISOString(),
          completed,
          interrupted: interrupted || false
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pomodoro-sessions'] });
      if (currentTask) {
        queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update pomodoro session.",
        variant: "destructive",
      });
    }
  });

  // Start a new pomodoro session mutation
  const startSessionMutation = useMutation({
    mutationFn: async ({ taskId }: { taskId: number }) => {
      return apiRequest(
        'POST',
        '/api/pomodoro-sessions',
        {
          taskId,
          startTime: new Date().toISOString(),
          duration: pomodoroLength
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pomodoro-sessions'] });
      setIsActive(true);
      setIsPaused(false);
      setTimeRemaining(pomodoroLength);
      setProgress(0);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to start pomodoro session.",
        variant: "destructive",
      });
    }
  });

  // Handle timer completion
  const handleTimerComplete = () => {
    if (activeSession) {
      updateSessionMutation.mutate({
        sessionId: activeSession.id,
        completed: true
      });
      
      // Increment pomodoro count
      setPomodoroCount(prev => prev + 1);
      
      toast({
        title: "Pomodoro Completed!",
        description: "Great job! Time for a break.",
      });
      
      setIsActive(false);
      setProgress(100);
    }
  };

  // Handle pause/resume
  const handlePauseResume = () => {
    setIsPaused(!isPaused);
  };

  // Handle skip
  const handleSkip = () => {
    if (activeSession) {
      updateSessionMutation.mutate({
        sessionId: activeSession.id,
        completed: false,
        interrupted: true
      });
      
      setIsActive(false);
      setIsPaused(false);
    }
  };

  // Format time display (MM:SS)
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate stroke-dashoffset for circular progress
  const calculateStrokeDashoffset = (percent: number): number => {
    // Circle circumference is 2 * PI * r = 2 * PI * 45 = 283
    const circumference = 283;
    return circumference - (percent / 100) * circumference;
  };

  if (!currentTask && !activeSession) {
    return null;
  }

  return (
    <div className="p-6 mt-6 bg-white rounded-xl shadow-md">
      <div className="flex flex-col items-center md:flex-row md:justify-between">
        <div className="flex flex-col items-center md:items-start">
          <h2 className="text-xl font-semibold text-[#3D4852]">Current Focus Session</h2>
          <p className="mt-1 text-[#6B7C93]">
            {currentTask ? currentTask.title : "No active task"}
          </p>
        </div>

        <div className="relative flex flex-col items-center mt-6 md:mt-0">
          <div className="relative w-40 h-40">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#E5E9F2" strokeWidth="6" />
              <circle 
                className="transform -rotate-90 origin-center transition-all"
                cx="50" 
                cy="50" 
                r="45" 
                fill="none" 
                stroke="#2C4BFF" 
                strokeWidth="6" 
                strokeDasharray="283" 
                strokeDashoffset={calculateStrokeDashoffset(progress)} 
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-[#3D4852]">{formatTime(timeRemaining)}</span>
              <span className="mt-1 text-sm font-medium text-[#6B7C93]">remaining</span>
            </div>
          </div>
          
          <PomodoroControls 
            isActive={isActive}
            isPaused={isPaused}
            onPauseResume={handlePauseResume}
            onSkip={handleSkip}
          />
        </div>
      </div>

      <div className="pt-6 mt-6 border-t border-[#E5E9F2]">
        <h3 className="mb-2 text-sm font-medium text-[#4A5568]">Session Progress</h3>
        <div className="flex w-full h-2 rounded-full overflow-hidden bg-[#E5E9F2]">
          <div 
            className="h-full bg-[#2C4BFF] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-[#6B7C93]">{pomodoroCount} of 4 pomodoros</span>
          <span className="text-xs text-[#6B7C93]">
            {preferences ? `${preferences.pomodoroLength / 60} minute sessions` : '25 minute sessions'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimer;
