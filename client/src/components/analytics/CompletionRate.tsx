import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";

interface CompletionRateProps {
  rate: number;
  tasksCompleted: number;
  totalTasks: number;
  previousRate?: number;
}

const CompletionRate = ({ rate, tasksCompleted, totalTasks, previousRate }: CompletionRateProps) => {
  const rateChange = previousRate !== undefined ? rate - previousRate : undefined;
  
  return (
    <div className="mb-6">
      <h3 className="mb-2 text-sm font-medium text-[#4A5568]">Completion Rate</h3>
      <div className="relative pt-1">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-lg font-semibold text-[#3D4852]">{rate}%</span>
            {rateChange !== undefined && (
              <span className={`ml-2 text-xs ${rateChange >= 0 ? 'text-[#00CF92]' : 'text-[#FF5630]'}`}>
                {rateChange >= 0 ? (
                  <span className="flex items-center">
                    <ArrowUpIcon className="w-3 h-3 mr-0.5" />
                    {rateChange}%
                  </span>
                ) : (
                  <span className="flex items-center">
                    <ArrowDownIcon className="w-3 h-3 mr-0.5" />
                    {Math.abs(rateChange)}%
                  </span>
                )}
              </span>
            )}
          </div>
          <div className="text-sm text-[#6B7C93]">
            {tasksCompleted}/{totalTasks} tasks
          </div>
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-[#E5E9F2]">
          <div 
            className="h-full bg-[#00CF92] transition-all"
            style={{ width: `${rate}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default CompletionRate;
