import { useState } from "react";
import { Link } from "wouter";
import { MenuIcon, XIcon, HomeIcon, ListTodoIcon, TimerIcon, CalendarIcon, BarChart2Icon, SettingsIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface MobileHeaderProps {
  currentPath: string;
}

const MobileHeader = ({ currentPath }: MobileHeaderProps) => {
  const [open, setOpen] = useState(false);
  
  const closeSheet = () => setOpen(false);
  
  const navItems = [
    { href: "/", label: "Dashboard", icon: HomeIcon },
    { href: "/tasks", label: "Tasks", icon: ListTodoIcon },
    { href: "/pomodoro", label: "Pomodoro", icon: TimerIcon },
    { href: "/calendar", label: "Calendar", icon: CalendarIcon },
    { href: "/analytics", label: "Analytics", icon: BarChart2Icon },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b md:hidden border-[#E5E9F2]">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button className="text-[#3D4852] focus:outline-none">
            <MenuIcon className="w-6 h-6" />
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex flex-col h-full bg-white">
            <div className="flex items-center justify-between h-16 px-4 border-b border-[#E5E9F2]">
              <span className="text-xl font-semibold text-[#2C4BFF]">PomodoroFlow</span>
              <button onClick={closeSheet} className="text-[#3D4852]">
                <XIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col flex-grow px-4 pt-5 pb-4 overflow-y-auto">
              <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                  const isActive = currentPath === item.href;
                  const Icon = item.icon;
                  
                  return (
                    <Link 
                      key={item.href}
                      href={item.href} 
                      onClick={closeSheet}
                      className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                        isActive 
                          ? "text-white bg-[#2C4BFF]" 
                          : "text-[#3D4852] hover:bg-[#E5E9F2]"
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="pt-5 mt-5 border-t border-[#E5E9F2]">
                <div className="flex items-center px-4 py-3">
                  <div className="w-10 h-10 rounded-full bg-[#6B7C93] flex items-center justify-center text-white font-semibold">
                    AJ
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-[#3D4852]">Alex Johnson</p>
                    <p className="text-xs font-medium text-[#6B7C93]">alex@example.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      
      <span className="text-lg font-semibold text-[#2C4BFF]">PomodoroFlow</span>
      
      <div className="w-8 h-8 rounded-full bg-[#6B7C93] flex items-center justify-center text-white font-semibold text-xs">
        AJ
      </div>
    </div>
  );
};

export default MobileHeader;
