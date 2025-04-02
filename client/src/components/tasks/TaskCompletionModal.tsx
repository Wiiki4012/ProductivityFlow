import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { completeTaskSchema } from "@shared/schema";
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
import { CheckIcon } from "lucide-react";
import confetti from "@/utils/confetti";

interface TaskCompletionModalProps {
  taskId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

const TaskCompletionModal = ({ taskId, isOpen, onClose }: TaskCompletionModalProps) => {
  const { toast } = useToast();
  const dialogContentRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof completeTaskSchema>>({
    resolver: zodResolver(completeTaskSchema),
    defaultValues: {
      reflection: "",
    },
  });

  // Fetch task details
  const { data: task } = useQuery({
    queryKey: ["/api/tasks", taskId],
    enabled: !!taskId && isOpen,
  });

  const completeTaskMutation = useMutation({
    mutationFn: async (values: z.infer<typeof completeTaskSchema>) => {
      if (!taskId) return null;
      return apiRequest("POST", `/api/tasks/${taskId}/complete`, values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task Completed!",
        description: "Great job on completing your task.",
      });
      
      // Trigger confetti animation
      if (dialogContentRef.current) {
        confetti(dialogContentRef.current);
      }
      
      // Close the modal after celebration
      setTimeout(() => {
        onClose();
        form.reset();
      }, 3000);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete task",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: z.infer<typeof completeTaskSchema>) => {
    completeTaskMutation.mutate(values);
  };

  const handleSkip = () => {
    completeTaskMutation.mutate({ reflection: "" });
  };

  // Reset form when modal opens with a new task
  useEffect(() => {
    if (isOpen) {
      form.reset({ reflection: "" });
    }
  }, [isOpen, taskId, form]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent ref={dialogContentRef} className="sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-[#00CF92] bg-opacity-20 flex items-center justify-center">
              <CheckIcon className="w-8 h-8 text-[#00CF92]" />
            </div>
            <DialogTitle className="text-xl font-medium text-[#3D4852]">Task Completed!</DialogTitle>
            <DialogDescription className="mt-2 text-[#6B7C93]">
              Great job! Take a moment to reflect on what you've accomplished.
            </DialogDescription>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="reflection"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#4A5568]">
                    Reflection (Optional)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What went well? What could be improved next time?"
                      className="w-full mt-1 border-[#E5E9F2] rounded-lg"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between w-full mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleSkip}
                className="text-sm font-medium bg-[#E5E9F2] text-[#4A5568] hover:bg-opacity-80"
              >
                Skip
              </Button>
              <Button
                type="submit"
                className="text-sm font-medium text-white bg-[#00CF92] hover:bg-opacity-90"
                disabled={completeTaskMutation.isPending}
              >
                {completeTaskMutation.isPending ? "Saving..." : "Save Reflection"}
              </Button>
            </div>
          </form>
        </Form>

        {/* Hidden div for celebration animation container */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden"></div>
      </DialogContent>
    </Dialog>
  );
};

export default TaskCompletionModal;
