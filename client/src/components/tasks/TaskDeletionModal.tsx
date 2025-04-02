import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { deleteTaskSchema } from "@shared/schema";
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
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TrashIcon, AlertCircleIcon } from "lucide-react";

interface TaskDeletionModalProps {
  taskId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

const TaskDeletionModal = ({ taskId, isOpen, onClose }: TaskDeletionModalProps) => {
  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const form = useForm<z.infer<typeof deleteTaskSchema>>({
    resolver: zodResolver(deleteTaskSchema),
    defaultValues: {
      deleteReason: "",
    },
  });

  // Fetch task details
  const { data: task } = useQuery({
    queryKey: ["/api/tasks", taskId],
    enabled: !!taskId && isOpen,
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (values: z.infer<typeof deleteTaskSchema>) => {
      if (!taskId) return null;
      return apiRequest("POST", `/api/tasks/${taskId}/delete-with-reason`, values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Deleted",
        description: "Your task has been deleted successfully.",
      });
      onClose();
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: z.infer<typeof deleteTaskSchema>) => {
    deleteTaskMutation.mutate(values);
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
    if (isOpen) {
      form.reset({ deleteReason: "" });
    }
  }, [isOpen, taskId, form]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-[#FF5630] bg-opacity-20 flex items-center justify-center">
              <TrashIcon className="w-8 h-8 text-[#FF5630]" />
            </div>
            <DialogTitle className="text-xl font-medium text-[#3D4852]">Delete Task?</DialogTitle>
            <DialogDescription className="mt-2 text-[#6B7C93]">
              Please explain why you're deleting this task rather than completing or rescheduling it.
            </DialogDescription>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="deleteReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#4A5568]">
                    Reason for deletion
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Why is this task no longer relevant or necessary?"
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
                className="text-sm font-medium text-white bg-[#FF5630] hover:bg-opacity-90"
                disabled={deleteTaskMutation.isPending || timeLeft > 0 && !form.getValues("deleteReason")}
              >
                {deleteTaskMutation.isPending ? "Deleting..." : "Delete Task"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDeletionModal;
