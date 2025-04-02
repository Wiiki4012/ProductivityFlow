import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { TimerIcon, SettingsIcon, SaveIcon, RefreshCwIcon } from "lucide-react";

// Form schema for Pomodoro settings
const pomodoroSettingsSchema = z.object({
  pomodoroLength: z.number().min(1).max(60),
  shortBreakLength: z.number().min(1).max(30),
  longBreakLength: z.number().min(1).max(60),
  longBreakInterval: z.number().min(1).max(10),
  autoStartBreaks: z.boolean(),
  autoStartPomodoros: z.boolean(),
});

const Settings = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Fetch user preferences
  const { data: preferences, isLoading } = useQuery({
    queryKey: ["/api/user-preferences"],
  });
  
  // Form setup
  const form = useForm<z.infer<typeof pomodoroSettingsSchema>>({
    resolver: zodResolver(pomodoroSettingsSchema),
    defaultValues: {
      pomodoroLength: 25,
      shortBreakLength: 5,
      longBreakLength: 15,
      longBreakInterval: 4,
      autoStartBreaks: true,
      autoStartPomodoros: false,
    },
  });
  
  // Update form values when preferences are loaded
  useState(() => {
    if (preferences) {
      form.reset({
        pomodoroLength: preferences.pomodoroLength / 60,
        shortBreakLength: preferences.shortBreakLength / 60,
        longBreakLength: preferences.longBreakLength / 60,
        longBreakInterval: preferences.longBreakInterval,
        autoStartBreaks: preferences.autoStartBreaks,
        autoStartPomodoros: preferences.autoStartPomodoros,
      });
    }
  });
  
  // Save preferences mutation
  const savePreferencesMutation = useMutation({
    mutationFn: async (values: z.infer<typeof pomodoroSettingsSchema>) => {
      return apiRequest("PATCH", "/api/user-preferences", {
        ...values,
        pomodoroLength: values.pomodoroLength * 60, // Convert to seconds
        shortBreakLength: values.shortBreakLength * 60, // Convert to seconds
        longBreakLength: values.longBreakLength * 60, // Convert to seconds
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-preferences"] });
      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated successfully.",
      });
      setIsSubmitting(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save preferences",
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });
  
  // Form submit handler
  const onSubmit = (values: z.infer<typeof pomodoroSettingsSchema>) => {
    setIsSubmitting(true);
    savePreferencesMutation.mutate(values);
  };
  
  // Reset to defaults
  const resetToDefaults = () => {
    form.reset({
      pomodoroLength: 25,
      shortBreakLength: 5,
      longBreakLength: 15,
      longBreakInterval: 4,
      autoStartBreaks: true,
      autoStartPomodoros: false,
    });
    
    toast({
      title: "Defaults Restored",
      description: "Settings have been reset to defaults. Click Save to apply.",
    });
  };
  
  return (
    <div className="py-6">
      <div className="px-4 mx-auto max-w-4xl sm:px-6 md:px-8">
        <h1 className="text-2xl font-semibold text-[#3D4852]">Settings</h1>
        
        <div className="mt-6">
          <Tabs defaultValue="pomodoro">
            <TabsList className="mb-4">
              <TabsTrigger value="pomodoro">
                <TimerIcon className="w-4 h-4 mr-2" />
                Pomodoro
              </TabsTrigger>
              <TabsTrigger value="preferences">
                <SettingsIcon className="w-4 h-4 mr-2" />
                Preferences
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="pomodoro">
              <Card>
                <CardHeader>
                  <CardTitle>Pomodoro Timer Settings</CardTitle>
                  <CardDescription>
                    Customize your pomodoro timer to match your work style
                  </CardDescription>
                </CardHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="pomodoroLength"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pomodoro Length (minutes)</FormLabel>
                              <div className="flex items-center space-x-4">
                                <FormControl>
                                  <Slider
                                    min={1}
                                    max={60}
                                    step={1}
                                    value={[field.value]}
                                    onValueChange={(value) => field.onChange(value[0])}
                                    className="w-full"
                                  />
                                </FormControl>
                                <span className="w-12 text-center">{field.value}</span>
                              </div>
                              <FormDescription>
                                Recommended: 25 minutes
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="shortBreakLength"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Short Break Length (minutes)</FormLabel>
                              <div className="flex items-center space-x-4">
                                <FormControl>
                                  <Slider
                                    min={1}
                                    max={30}
                                    step={1}
                                    value={[field.value]}
                                    onValueChange={(value) => field.onChange(value[0])}
                                    className="w-full"
                                  />
                                </FormControl>
                                <span className="w-12 text-center">{field.value}</span>
                              </div>
                              <FormDescription>
                                Recommended: 5 minutes
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="longBreakLength"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Long Break Length (minutes)</FormLabel>
                              <div className="flex items-center space-x-4">
                                <FormControl>
                                  <Slider
                                    min={1}
                                    max={60}
                                    step={1}
                                    value={[field.value]}
                                    onValueChange={(value) => field.onChange(value[0])}
                                    className="w-full"
                                  />
                                </FormControl>
                                <span className="w-12 text-center">{field.value}</span>
                              </div>
                              <FormDescription>
                                Recommended: 15 minutes
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="longBreakInterval"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Long Break Interval</FormLabel>
                              <div className="flex items-center space-x-4">
                                <FormControl>
                                  <Slider
                                    min={1}
                                    max={10}
                                    step={1}
                                    value={[field.value]}
                                    onValueChange={(value) => field.onChange(value[0])}
                                    className="w-full"
                                  />
                                </FormControl>
                                <span className="w-12 text-center">{field.value}</span>
                              </div>
                              <FormDescription>
                                Number of pomodoros before a long break
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <Separator />
                      
                      <div className="grid gap-6 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="autoStartBreaks"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">Auto-start Breaks</FormLabel>
                                <FormDescription>
                                  Automatically start breaks when a pomodoro finishes
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="autoStartPomodoros"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">Auto-start Pomodoros</FormLabel>
                                <FormDescription>
                                  Automatically start pomodoros when a break finishes
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    </CardContent>
                    
                    <CardFooter className="flex justify-between">
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={resetToDefaults}
                      >
                        <RefreshCwIcon className="w-4 h-4 mr-2" />
                        Reset to Defaults
                      </Button>
                      
                      <Button 
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-[#2C4BFF] hover:bg-[#2C4BFF]/90"
                      >
                        <SaveIcon className="w-4 h-4 mr-2" />
                        {isSubmitting ? "Saving..." : "Save Settings"}
                      </Button>
                    </CardFooter>
                  </form>
                </Form>
              </Card>
            </TabsContent>
            
            <TabsContent value="preferences">
              <Card>
                <CardHeader>
                  <CardTitle>Application Preferences</CardTitle>
                  <CardDescription>
                    General settings for the application
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  <div className="p-6 text-center border rounded-lg border-[#E5E9F2]">
                    <SettingsIcon className="mx-auto w-10 h-10 text-[#6B7C93]" />
                    <h3 className="mt-4 text-lg font-medium text-[#3D4852]">Coming Soon</h3>
                    <p className="mt-2 text-[#6B7C93]">
                      Additional application preferences will be available in a future update.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Settings;
