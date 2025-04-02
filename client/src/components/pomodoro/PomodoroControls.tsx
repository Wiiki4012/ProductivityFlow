import { PauseIcon, PlayIcon, SkipForwardIcon } from "lucide-react";

interface PomodoroControlsProps {
  isActive: boolean;
  isPaused: boolean;
  onPauseResume: () => void;
  onSkip: () => void;
}

const PomodoroControls = ({
  isActive,
  isPaused,
  onPauseResume,
  onSkip,
}: PomodoroControlsProps) => {
  if (!isActive) {
    return null;
  }

  return (
    <div className="flex mt-4 space-x-4">
      <button
        onClick={onPauseResume}
        className="px-4 py-2 text-sm font-medium text-white transition-all rounded-lg bg-[#2C4BFF] hover:bg-opacity-90 flex items-center"
      >
        {isPaused ? (
          <>
            <PlayIcon className="w-4 h-4 mr-1" />
            Resume
          </>
        ) : (
          <>
            <PauseIcon className="w-4 h-4 mr-1" />
            Pause
          </>
        )}
      </button>
      <button
        onClick={onSkip}
        className="px-4 py-2 text-sm font-medium transition-all rounded-lg bg-[#E5E9F2] text-[#4A5568] hover:bg-opacity-90 flex items-center"
      >
        <SkipForwardIcon className="w-4 h-4 mr-1" />
        Skip
      </button>
    </div>
  );
};

export default PomodoroControls;
