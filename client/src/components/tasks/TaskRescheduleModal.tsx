import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { rescheduleTaskSchema } from "@shared/schema";
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon, AlertCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface TaskRescheduleModalProps {
  taskId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

const TaskRescheduleModal = ({ taskId, isOpen, onClose }: TaskRescheduleModalProps) => {
  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const form = useForm<z.infer<typeof rescheduleTaskSchema>>({
    resolver: zodResolver(rescheduleTaskSchema),
    defaultValues: {
      rescheduleReason: "",
      newDueDate: new Date().toISOString(),
    },
  });

  // Fetch task details
  const { data: task } = useQuery({
    queryKey: ["/api/tasks", taskId],
    enabled: !!taskId && isOpen,
  });

  const rescheduleTaskMutation = useMutation({
    mutationFn: async (values: z.infer<typeof rescheduleTaskSchema>) => {
      if (!taskId) return null;
      return apiRequest("POST", `/api/tasks/${taskId}/reschedule`, values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Rescheduled",
        description: "Your task has been rescheduled successfully.",
      });
      onClose();
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reschedule task",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: z.infer<typeof rescheduleTaskSchema>) => {
    rescheduleTaskMutation.mutate(values);
  };

  // Start the timer when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeLeft(30);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isOpen]);

  // Reset form when modal opens with a new task
  useEffect(() => {
    if (isOpen && task) {
      form.reset({
        rescheduleReason: "",
        newDueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // tomorrow
      });
    }
  }, [isOpen, task, form]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium text-[#3D4852]">Reschedule Task</DialogTitle>
          <DialogDescription className="mt-2 text-[#6B7C93]">
            Take a moment to explain why you're rescheduling this task.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="rescheduleReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#4A5568]">
                    Reason for rescheduling
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What prevented you from completing this task today?"
                      className="w-full mt-1 border-[#E5E9F2] rounded-lg"
                      rows={4}
                      {...field}
                      disabled={timeLeft === 0}
                    />
                  </FormControl>
                  <div className="flex items-center mt-2">
                    <AlertCircleIcon className="w-5 h-5 mr-2 text-[#FFAB00]" />
                    <span className="text-sm text-[#6B7C93]">
                      <span className="font-medium text-[#FFAB00]">{timeLeft}</span> seconds remaining to reflect
                    </span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="newDueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-sm font-medium text-[#4A5568]">New date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(new Date(field.value), "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={new Date(field.value)}
                        onSelect={(date) => field.onChange(date?.toISOString() || new Date().toISOString())}
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0, 0, 0, 0))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between w-full mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="text-sm font-medium bg-[#E5E9F2] text-[#4A5568] hover:bg-opacity-80"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="text-sm font-medium text-white bg-[#2C4BFF] hover:bg-opacity-90"
                disabled={rescheduleTaskMutation.isPending || timeLeft > 0 && !form.getValues("rescheduleReason")}
              >
                {rescheduleTaskMutation.isPending ? "Rescheduling..." : "Reschedule Task"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskRescheduleModal;
