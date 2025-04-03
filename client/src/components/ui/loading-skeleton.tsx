import React from 'react';
import { cn } from '@/lib/utils';
import { LoadingMascot } from './loading-mascot';

interface SkeletonProps {
  className?: string;
  children?: React.ReactNode;
}

const Skeleton = ({ className, children }: SkeletonProps) => {
  return (
    <div className={cn("animate-pulse rounded-md bg-muted", className)}>
      {children}
    </div>
  );
};

interface LoadingSkeletonProps {
  type?: 'card' | 'list' | 'calendar' | 'chart' | 'form';
  count?: number;
  withMascot?: boolean;
  mascotVariant?: 'default' | 'focused' | 'happy' | 'thinking';
  mascotText?: string;
  fullHeight?: boolean;
  className?: string;
}

const LoadingSkeleton = ({
  type = 'card',
  count = 1,
  withMascot = true,
  mascotVariant = 'thinking',
  mascotText = 'Loading...',
  fullHeight = false,
  className,
}: LoadingSkeletonProps) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return Array.from({ length: count }).map((_, index) => (
          <Skeleton
            key={index}
            className={cn(
              "w-full rounded-lg p-6 shadow-sm border border-gray-100", 
              fullHeight ? "h-[calc(100vh-12rem)]" : "h-40", 
              className
            )}
          >
            <div className="h-4 w-3/4 bg-gray-200 rounded mb-4"></div>
            <div className="h-3 w-full bg-gray-200 rounded mb-2"></div>
            <div className="h-3 w-5/6 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 w-2/3 bg-gray-200 rounded"></div>
          </Skeleton>
        ));
        
      case 'list':
        return (
          <Skeleton className={cn("w-full rounded-lg p-4 border border-gray-100", className)}>
            <div className="h-6 w-1/3 bg-gray-200 rounded mb-6"></div>
            {Array.from({ length: count }).map((_, index) => (
              <div key={index} className="flex items-center mb-4 last:mb-0">
                <div className="h-5 w-5 bg-gray-200 rounded-full mr-4"></div>
                <div className="flex-1">
                  <div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 w-2/3 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </Skeleton>
        );
        
      case 'calendar':
        return (
          <Skeleton className={cn("w-full rounded-lg p-4 border border-gray-100", className)}>
            <div className="flex justify-between mb-6">
              <div className="h-6 w-1/3 bg-gray-200 rounded"></div>
              <div className="flex gap-2">
                <div className="h-8 w-20 bg-gray-200 rounded"></div>
                <div className="h-8 w-8 bg-gray-200 rounded"></div>
                <div className="h-8 w-8 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 mb-4">
              {Array.from({ length: 7 }).map((_, index) => (
                <div key={index} className="h-8 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, index) => (
                <div key={index} className="h-24 bg-gray-200 rounded p-2">
                  <div className="h-4 w-4 bg-gray-100 rounded-full mb-2"></div>
                  {index % 5 === 0 && (
                    <div className="h-4 w-full bg-gray-100 rounded mb-1"></div>
                  )}
                  {index % 3 === 0 && (
                    <div className="h-4 w-full bg-gray-100 rounded"></div>
                  )}
                </div>
              ))}
            </div>
          </Skeleton>
        );
        
      case 'chart':
        return (
          <Skeleton className={cn("w-full rounded-lg p-4 border border-gray-100", className)}>
            <div className="h-6 w-1/3 bg-gray-200 rounded mb-6"></div>
            <div className="h-64 w-full bg-gray-200 rounded mb-4"></div>
            <div className="flex justify-around">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-4 w-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </Skeleton>
        );
        
      case 'form':
        return (
          <Skeleton className={cn("w-full rounded-lg p-6 border border-gray-100", className)}>
            <div className="h-6 w-1/3 bg-gray-200 rounded mb-6"></div>
            {Array.from({ length: count }).map((_, index) => (
              <div key={index} className="mb-4">
                <div className="h-4 w-1/4 bg-gray-200 rounded mb-2"></div>
                <div className="h-10 w-full bg-gray-200 rounded"></div>
              </div>
            ))}
            <div className="h-10 w-1/4 bg-gray-200 rounded mt-6 ml-auto"></div>
          </Skeleton>
        );
    }
  };

  return (
    <div className="w-full">
      {renderSkeleton()}
      
      {withMascot && (
        <div className="flex justify-center mt-8">
          <LoadingMascot
            variant={mascotVariant}
            text={mascotText}
          />
        </div>
      )}
    </div>
  );
};

export { Skeleton, LoadingSkeleton };