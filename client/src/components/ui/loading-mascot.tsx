import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface LoadingMascotProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'focused' | 'happy' | 'thinking';
  text?: string;
  className?: string;
}

const LoadingMascot = ({
  size = 'medium',
  variant = 'default',
  text,
  className,
}: LoadingMascotProps) => {
  // Size mappings
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
  };

  // Get color based on variant
  const getColor = () => {
    switch (variant) {
      case 'focused':
        return '#FF5A5F'; // Reddish
      case 'happy':
        return '#00CF92'; // Greenish
      case 'thinking':
        return '#FFB400'; // Yellowish
      default:
        return '#2C4BFF'; // Default blue
    }
  };

  // Get expression based on variant
  const getExpression = () => {
    switch (variant) {
      case 'focused':
        return (
          <g>
            {/* Determined eyes */}
            <circle cx="16" cy="20" r="2.5" fill="#1F2937" />
            <circle cx="34" cy="20" r="2.5" fill="#1F2937" />
            {/* Focused mouth */}
            <path d="M20 30 L30 30" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'happy':
        return (
          <g>
            {/* Happy eyes */}
            <path d="M14 18 Q16 15, 18 18" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            <path d="M32 18 Q34 15, 36 18" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            {/* Happy mouth */}
            <path d="M20 28 Q25 34, 30 28" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'thinking':
        return (
          <g>
            {/* Thinking eyes */}
            <circle cx="16" cy="20" r="2" fill="#1F2937" />
            <circle cx="34" cy="20" r="2" fill="#1F2937" />
            {/* Thinking mouth */}
            <path d="M20 30 Q25 28, 30 30" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            {/* Thought bubble */}
            <circle cx="42" cy="10" r="3" fill="#1F2937" opacity="0.7" className="animate-bounce" />
            <circle cx="47" cy="6" r="2" fill="#1F2937" opacity="0.5" className="animate-bounce" />
          </g>
        );
      default:
        return (
          <g>
            {/* Default eyes */}
            <circle cx="16" cy="20" r="2" fill="#1F2937" />
            <circle cx="34" cy="20" r="2" fill="#1F2937" />
            {/* Default mouth */}
            <path d="M20 30 Q25 32, 30 30" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div className="relative">
        <svg
          width="100"
          height="100"
          viewBox="0 0 50 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn('animate-bounce', sizeClasses[size])}
        >
          {/* Base */}
          <circle cx="25" cy="25" r="20" fill={getColor()} />
          
          {/* Face */}
          {getExpression()}
          
          {/* Clock hands for productivity theme */}
          <g className="origin-center animate-spin" style={{ transformBox: 'fill-box', animationDuration: '10s' }}>
            <path d="M25 25 L25 15" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            <path d="M25 25 L32 30" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          </g>
          
          {/* Sparkle effects */}
          <g className="animate-pulse">
            <circle cx="40" cy="15" r="2" fill="white" />
            <circle cx="10" cy="30" r="2" fill="white" />
            <circle cx="35" cy="40" r="2" fill="white" />
          </g>
        </svg>
        
        {/* Loading spinner at the bottom */}
        <Loader2 className="h-5 w-5 animate-spin absolute bottom-0 right-0 text-[#6B7C93]" />
      </div>
      
      {text && (
        <p className="mt-4 text-[#6B7C93] animate-pulse text-center">
          {text}
        </p>
      )}
    </div>
  );
};

export { LoadingMascot };