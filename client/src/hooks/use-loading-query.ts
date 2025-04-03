import { useEffect } from 'react';
import { useLoading, LoadingOptions } from '@/components/providers/loading-provider';
import { UseQueryResult, UseMutationResult } from '@tanstack/react-query';

// Default loading options for different content types
const getDefaultOptions = (contentType: string): LoadingOptions => {
  const baseOptions: Partial<LoadingOptions> = {
    showMascot: true,
    delayMs: 300,
  };

  switch (contentType) {
    case 'tasks':
      return {
        ...baseOptions,
        type: 'skeleton',
        skeletonType: 'list',
        skeletonCount: 5,
        text: 'Fetching your tasks...',
        mascotVariant: 'thinking',
      } as LoadingOptions;
      
    case 'calendar':
      return {
        ...baseOptions,
        type: 'skeleton',
        skeletonType: 'calendar',
        text: 'Loading your schedule...',
        mascotVariant: 'thinking',
      } as LoadingOptions;
      
    case 'analytics':
      return {
        ...baseOptions,
        type: 'skeleton',
        skeletonType: 'chart',
        text: 'Analyzing your productivity...',
        mascotVariant: 'thinking',
      } as LoadingOptions;
      
    case 'pomodoro':
      return {
        ...baseOptions,
        type: 'inline',
        text: 'Getting ready to focus...',
        mascotVariant: 'focused',
      } as LoadingOptions;
      
    case 'form':
      return {
        ...baseOptions,
        type: 'skeleton',
        skeletonType: 'form',
        skeletonCount: 3,
        text: 'Loading form...',
        mascotVariant: 'default',
      } as LoadingOptions;
      
    case 'fullscreen':
      return {
        ...baseOptions,
        type: 'fullscreen',
        text: 'Loading...',
        mascotVariant: 'default',
      } as LoadingOptions;
      
    default:
      return {
        ...baseOptions,
        type: 'inline',
        text: 'Loading...',
        mascotVariant: 'default',
      } as LoadingOptions;
  }
};

/**
 * Create a loading indicator for React Query's useQuery
 * 
 * @param queryResult The result object from useQuery
 * @param contentType The type of content being loaded (tasks, calendar, etc)
 * @param customOptions Optional custom loading options to override defaults
 */
export function useLoadingQuery<T>(
  queryResult: UseQueryResult<T>,
  contentType: string,
  customOptions?: Partial<LoadingOptions>
) {
  const { isLoading, isError, error } = queryResult;
  const { startLoading, stopLoading } = useLoading();
  
  useEffect(() => {
    if (isLoading) {
      const options = {
        ...getDefaultOptions(contentType),
        ...(customOptions || {}),
      };
      startLoading(options);
    } else {
      stopLoading();
    }
    
    // Handle errors if needed (you could show error state)
    if (isError) {
      console.error('Query error:', error);
    }
  }, [isLoading, isError, startLoading, stopLoading, contentType, customOptions, error]);
  
  return queryResult;
}

/**
 * Create a loading indicator for React Query's useMutation
 * 
 * @param mutationResult The result object from useMutation
 * @param contentType The type of content being loaded (tasks, calendar, etc)
 * @param customOptions Optional custom loading options to override defaults
 */
export function useLoadingMutation<TData, TError, TVariables, TContext>(
  mutationResult: UseMutationResult<TData, TError, TVariables, TContext>,
  contentType: string,
  customOptions?: Partial<LoadingOptions>
) {
  const { isPending, isError, error } = mutationResult;
  const { startLoading, stopLoading } = useLoading();
  
  useEffect(() => {
    if (isPending) {
      const options = {
        ...getDefaultOptions(contentType),
        ...(customOptions || {}),
      };
      startLoading(options);
    } else {
      stopLoading();
    }
    
    // Handle errors if needed
    if (isError) {
      console.error('Mutation error:', error);
    }
  }, [isPending, isError, startLoading, stopLoading, contentType, customOptions, error]);
  
  return mutationResult;
}