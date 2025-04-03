import React from 'react';
import { cn } from '@/lib/utils';
import { LoadingMascot } from './loading-mascot';
import { LoadingSkeleton } from './loading-skeleton';

interface LoadingStateProps {
  // Loading state variations
  type?: 'fullscreen' | 'inline' | 'overlay' | 'skeleton';
  
  // Content options
  skeletonType?: 'card' | 'list' | 'calendar' | 'chart' | 'form';
  skeletonCount?: number;
  text?: string;
  
  // Mascot options
  showMascot?: boolean;
  mascotVariant?: 'default' | 'focused' | 'happy' | 'thinking';
  mascotSize?: 'small' | 'medium' | 'large';
  
  // Layout options
  fullHeight?: boolean;
  className?: string;
  delayMs?: number; // Only show loading after delay to prevent flashing
}

/**
 * A flexible loading state component with animated mascot and various presentation options
 */
const LoadingState = ({
  type = 'inline',
  skeletonType = 'card',
  skeletonCount = 1,
  text = 'Loading...',
  showMascot = true,
  mascotVariant = 'thinking',
  mascotSize = 'medium',
  fullHeight = false,
  className,
  delayMs = 300,
}: LoadingStateProps) => {
  const [shouldShow, setShouldShow] = React.useState(delayMs === 0);
  
  React.useEffect(() => {
    if (delayMs > 0) {
      const timer = setTimeout(() => setShouldShow(true), delayMs);
      return () => clearTimeout(timer);
    }
  }, [delayMs]);
  
  if (!shouldShow) return null;

  // Fullscreen loading state (covers entire viewport)
  if (type === 'fullscreen') {
    return (
      <div 
        className={cn(
          "fixed inset-0 bg-white/80 dark:bg-black/50 backdrop-blur-sm z-50 flex flex-col items-center justify-center",
          className
        )}
      >
        {showMascot && (
          <LoadingMascot
            variant={mascotVariant}
            size={mascotSize}
            text={text}
          />
        )}
      </div>
    );
  }
  
  // Overlay loading state (covers parent container)
  if (type === 'overlay') {
    return (
      <div 
        className={cn(
          "absolute inset-0 bg-white/80 dark:bg-black/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center",
          className
        )}
      >
        {showMascot && (
          <LoadingMascot
            variant={mascotVariant}
            size={mascotSize}
            text={text}
          />
        )}
      </div>
    );
  }
  
  // Skeleton loading state (placeholder UI)
  if (type === 'skeleton') {
    return (
      <LoadingSkeleton
        type={skeletonType}
        count={skeletonCount}
        withMascot={showMascot}
        mascotVariant={mascotVariant}
        mascotText={text}
        fullHeight={fullHeight}
        className={className}
      />
    );
  }
  
  // Default inline loading state
  return (
    <div 
      className={cn(
        "flex flex-col items-center justify-center py-8",
        fullHeight && "h-[calc(100vh-12rem)]",
        className
      )}
    >
      {showMascot && (
        <LoadingMascot
          variant={mascotVariant}
          size={mascotSize}
          text={text}
        />
      )}
    </div>
  );
};

export { LoadingState };