import { Link } from "wouter";
import { 
  HomeIcon, 
  ListTodoIcon, 
  TimerIcon, 
  CalendarIcon,
  BarChart2Icon, 
  SettingsIcon 
} from "lucide-react";

interface SidebarProps {
  currentPath: string;
}

const Sidebar = ({ currentPath }: SidebarProps) => {
  const navItems = [
    { href: "/", label: "Dashboard", icon: HomeIcon },
    { href: "/tasks", label: "Tasks", icon: ListTodoIcon },
    { href: "/pomodoro", label: "Pomodoro", icon: TimerIcon },
    { href: "/calendar", label: "Calendar", icon: CalendarIcon },
    { href: "/analytics", label: "Analytics", icon: BarChart2Icon },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <div className="hidden md:flex md:flex-shrink-0">
      <div className="flex flex-col w-64 border-r border-[#E5E9F2]">
        <div className="flex items-center justify-center h-16 px-4 bg-white">
          <span className="text-xl font-semibold text-[#2C4BFF]">PomodoroFlow</span>
        </div>
        <div className="flex flex-col flex-grow px-4 pt-5 pb-4 overflow-y-auto bg-white">
          <nav className="flex-1 space-y-2">
            {navItems.map((item) => {
              const isActive = currentPath === item.href;
              const Icon = item.icon;
              
              return (
                <Link 
                  key={item.href}
                  href={item.href} 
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
    </div>
  );
};

export default Sidebar;
