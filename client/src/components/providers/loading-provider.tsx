import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { LoadingState } from '@/components/ui/loading-state';

// Types for our loading state context
type LoadingContextType = {
  isLoading: boolean;
  startLoading: (options?: LoadingOptions) => void;
  stopLoading: () => void;
  setLoadingOptions: (options: Partial<LoadingOptions>) => void;
};

// Options for customizing loading behavior
export type LoadingOptions = {
  type: 'fullscreen' | 'inline' | 'overlay' | 'skeleton';
  skeletonType?: 'card' | 'list' | 'calendar' | 'chart' | 'form';
  skeletonCount?: number;
  text?: string;
  showMascot?: boolean;
  mascotVariant?: 'default' | 'focused' | 'happy' | 'thinking';
  mascotSize?: 'small' | 'medium' | 'large';
  fullHeight?: boolean;
  delayMs?: number;
  className?: string;
};

// Default loading options
const defaultLoadingOptions: LoadingOptions = {
  type: 'inline',
  text: 'Loading...',
  showMascot: true,
  mascotVariant: 'thinking',
  mascotSize: 'medium',
  delayMs: 300,
};

// Create the context with default values
const LoadingContext = createContext<LoadingContextType>({
  isLoading: false,
  startLoading: () => {},
  stopLoading: () => {},
  setLoadingOptions: () => {},
});

// Provider component to wrap application with
export const LoadingProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState<LoadingOptions>(defaultLoadingOptions);

  // Start loading with optional custom options
  const startLoading = useCallback((newOptions?: LoadingOptions) => {
    if (newOptions) {
      setOptions({ ...defaultLoadingOptions, ...newOptions });
    }
    setIsLoading(true);
  }, []);

  // Stop loading
  const stopLoading = useCallback(() => {
    setIsLoading(false);
    // Reset to default options after a delay to allow animation to complete
    setTimeout(() => {
      setOptions(defaultLoadingOptions);
    }, 300);
  }, []);

  // Update loading options without changing loading state
  const setLoadingOptions = useCallback((newOptions: Partial<LoadingOptions>) => {
    setOptions(current => ({ ...current, ...newOptions }));
  }, []);

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        startLoading,
        stopLoading,
        setLoadingOptions,
      }}
    >
      {children}
      
      {/* Render the loading state only when isLoading is true */}
      {isLoading && (
        <LoadingState
          type={options.type}
          skeletonType={options.skeletonType}
          skeletonCount={options.skeletonCount}
          text={options.text}
          showMascot={options.showMascot}
          mascotVariant={options.mascotVariant}
          mascotSize={options.mascotSize}
          fullHeight={options.fullHeight}
          delayMs={options.delayMs}
          className={options.className}
        />
      )}
    </LoadingContext.Provider>
  );
};

// Hook to use loading functionality
export const useLoading = () => useContext(LoadingContext);