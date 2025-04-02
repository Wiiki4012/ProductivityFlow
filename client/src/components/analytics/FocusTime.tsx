import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";

interface FocusTimeProps {
  totalTimeInSeconds: number;
  dailyHours: number[];
  previousTimeInSeconds?: number;
}

const FocusTime = ({ totalTimeInSeconds, dailyHours, previousTimeInSeconds }: FocusTimeProps) => {
  // Format total time as hours and minutes
  const formatTotalTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };
  
  // Calculate time difference if previous time is provided
  const getTimeDifference = () => {
    if (previousTimeInSeconds === undefined) return null;
    
    const diff = totalTimeInSeconds - previousTimeInSeconds;
    const diffHours = Math.abs(diff) / 3600;
    const isIncrease = diff > 0;
    
    return {
      value: diffHours.toFixed(1),
      isIncrease
    };
  };
  
  const timeDiff = getTimeDifference();
  
  // Scale the bar heights - find the max value to normalize
  const maxHours = Math.max(...dailyHours, 1); // Ensure at least 1 to avoid division by zero
  const getBarHeight = (hours: number) => {
    return Math.max(5, (hours / maxHours) * 60); // Minimum height of 5px, max of 60px
  };
  
  // Day labels
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  
  return (
    <div className="mb-6">
      <h3 className="mb-2 text-sm font-medium text-[#4A5568]">Focus Time</h3>
      <div className="p-4 border rounded-lg border-[#E5E9F2]">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-[#3D4852]">
              {formatTotalTime(totalTimeInSeconds)}
            </span>
            {timeDiff && (
              <span className={`ml-2 text-xs ${timeDiff.isIncrease ? 'text-[#00CF92]' : 'text-[#FF5630]'}`}>
                {timeDiff.isIncrease ? (
                  <span className="flex items-center">
                    <ArrowUpIcon className="w-3 h-3 mr-0.5" />
                    {timeDiff.value}h
                  </span>
                ) : (
                  <span className="flex items-center">
                    <ArrowDownIcon className="w-3 h-3 mr-0.5" />
                    {timeDiff.value}h
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-end justify-between mt-4 h-[70px]">
          {days.map((day, index) => (
            <div key={day} className="flex flex-col items-center">
              <div 
                className={`w-6 bg-[#2C4BFF] rounded-t-sm transition-all ${
                  // Add opacity to weekend days
                  index >= 5 ? 'bg-opacity-40' : ''
                }`}
                style={{ height: `${getBarHeight(dailyHours[index])}px` }}
              />
              <span className="mt-1 text-xs text-[#6B7C93]">{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FocusTime;
