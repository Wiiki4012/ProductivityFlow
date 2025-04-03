import React from 'react';
import { cn } from '@/lib/utils';

interface FocusAgentProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  animate?: boolean;
  expressiveness?: number; // 1-10 scale of animation intensity
}

/**
 * Focus Agent character - helps the user stay on task
 */
export const FocusAgent = ({ 
  className, 
  size = 'medium', 
  animate = true,
  expressiveness = 5
}: FocusAgentProps) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
  };
  
  // Calculate animation duration based on expressiveness (lower = faster)
  const animDuration = 11 - expressiveness;
  
  return (
    <div className={cn(sizeClasses[size], className)}>
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Body */}
        <circle 
          cx="60" 
          cy="60" 
          r="45" 
          fill="#FF5A5F" 
          className={animate ? "animate-pulse" : ""}
          style={animate ? { animationDuration: `${animDuration}s` } : {}}
        />
        
        {/* Eyes */}
        <g className={animate ? "animate-bounce" : ""} style={animate ? { animationDuration: `${animDuration * 0.5}s` } : {}}>
          <circle cx="45" cy="50" r="6" fill="#1F2937" />
          <circle cx="75" cy="50" r="6" fill="#1F2937" />
        </g>
        
        {/* Eyebrows */}
        <path 
          d="M35 40 L50 45" 
          stroke="#1F2937" 
          strokeWidth="3" 
          strokeLinecap="round" 
          className={animate ? "origin-bottom animate-ping" : ""}
          style={animate ? { animationDuration: `${animDuration * 2}s` } : {}}
        />
        <path 
          d="M85 40 L70 45" 
          stroke="#1F2937" 
          strokeWidth="3" 
          strokeLinecap="round"
          className={animate ? "origin-bottom animate-ping" : ""}
          style={animate ? { animationDuration: `${animDuration * 2}s` } : {}}
        />
        
        {/* Mouth */}
        <path 
          d="M45 75 L75 75" 
          stroke="#1F2937" 
          strokeWidth="3" 
          strokeLinecap="round"
        />
        
        {/* Focus rays */}
        <g className={animate ? "animate-spin" : ""} style={animate ? { transformOrigin: 'center', animationDuration: `${animDuration * 4}s` } : {}}>
          <path d="M60 15 L60 5" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M60 115 L60 105" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 60 L5 60" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M115 60 L105 60" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M27 27 L20 20" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M93 93 L100 100" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M27 93 L20 100" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M93 27 L100 20" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

interface TimeKeeperProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  animate?: boolean;
  emotionalState?: 'relaxed' | 'urgent' | 'satisfied';
}

/**
 * Time Keeper character - helps the user stay on schedule
 */
export const TimeKeeper = ({
  className,
  size = 'medium',
  animate = true,
  emotionalState = 'relaxed'
}: TimeKeeperProps) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
  };
  
  // Get color based on emotional state
  const getColor = () => {
    switch (emotionalState) {
      case 'urgent':
        return '#FF5A5F'; // Red
      case 'satisfied':
        return '#00CF92'; // Green
      default:
        return '#2C4BFF'; // Blue
    }
  };
  
  // Get face expression based on emotional state
  const getFace = () => {
    switch (emotionalState) {
      case 'urgent':
        return (
          <g>
            <circle cx="40" cy="45" r="5" fill="#1F2937" />
            <circle cx="80" cy="45" r="5" fill="#1F2937" />
            <path d="M50 70 L70 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'satisfied':
        return (
          <g>
            <path d="M35 40 Q40 45, 45 40" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M75 40 Q80 45, 85 40" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 70 Q60 80, 70 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g>
            <circle cx="40" cy="45" r="5" fill="#1F2937" />
            <circle cx="80" cy="45" r="5" fill="#1F2937" />
            <path d="M50 70 Q60 75, 70 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
    }
  };
  
  return (
    <div className={cn(sizeClasses[size], className)}>
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Clock body */}
        <circle cx="60" cy="60" r="50" fill={getColor()} />
        <circle cx="60" cy="60" r="45" fill="white" stroke="#1F2937" strokeWidth="2" />
        
        {/* Clock markings */}
        <line x1="60" y1="20" x2="60" y2="25" stroke="#1F2937" strokeWidth="2" />
        <line x1="60" y1="95" x2="60" y2="100" stroke="#1F2937" strokeWidth="2" />
        <line x1="20" y1="60" x2="25" y2="60" stroke="#1F2937" strokeWidth="2" />
        <line x1="95" y1="60" x2="100" y2="60" stroke="#1F2937" strokeWidth="2" />
        
        {/* Clock hands */}
        <g className={animate ? "origin-center animate-spin" : ""} style={animate ? { transformBox: 'fill-box', animationDuration: '12s' } : {}}>
          <line x1="60" y1="60" x2="60" y2="30" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="60" x2="75" y2="75" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
        </g>
        
        {/* Center point */}
        <circle cx="60" cy="60" r="3" fill="#1F2937" />
        
        {/* Face */}
        {getFace()}
      </svg>
    </div>
  );
};

interface ProductivityPalProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  animate?: boolean;
  mood?: 'happy' | 'motivated' | 'tired' | 'accomplished';
}

/**
 * Productivity Pal character - general encouragement mascot
 */
export const ProductivityPal = ({
  className,
  size = 'medium',
  animate = true,
  mood = 'motivated'
}: ProductivityPalProps) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
  };
  
  // Get color based on mood
  const getColor = () => {
    switch (mood) {
      case 'happy':
        return '#FFB400'; // Yellow
      case 'motivated':
        return '#00CF92'; // Green
      case 'tired':
        return '#6B7C93'; // Gray
      case 'accomplished':
        return '#2C4BFF'; // Blue
      default:
        return '#00CF92';
    }
  };
  
  // Get face expression based on mood
  const getFace = () => {
    switch (mood) {
      case 'happy':
        return (
          <g>
            <path d="M40 45 Q45 40, 50 45" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M70 45 Q75 40, 80 45" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M45 70 Q60 80, 75 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'motivated':
        return (
          <g>
            <circle cx="45" cy="45" r="5" fill="#1F2937" />
            <circle cx="75" cy="45" r="5" fill="#1F2937" />
            <path d="M45 70 Q60 80, 75 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <g className={animate ? "animate-bounce" : ""} style={animate ? { animationDuration: '0.5s' } : {}}>
              <path d="M40 25 L35 15" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              <path d="M60 20 L60 10" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              <path d="M80 25 L85 15" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        );
      case 'tired':
        return (
          <g>
            <path d="M40 45 Q45 50, 50 45" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M70 45 Q75 50, 80 45" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M45 70 Q60 65, 75 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M30 30 Q40 35, 50 30" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className={animate ? "animate-pulse" : ""} />
          </g>
        );
      case 'accomplished':
        return (
          <g>
            <circle cx="45" cy="45" r="5" fill="#1F2937" />
            <circle cx="75" cy="45" r="5" fill="#1F2937" />
            <path d="M45 70 Q60 80, 75 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <g className={animate ? "animate-ping" : ""} style={animate ? { animationDuration: '3s' } : {}}>
              <path d="M90 40 L100 40" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              <path d="M85 30 L95 20" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
              <path d="M85 50 L95 60" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        );
      default:
        return (
          <g>
            <circle cx="45" cy="45" r="5" fill="#1F2937" />
            <circle cx="75" cy="45" r="5" fill="#1F2937" />
            <path d="M45 70 Q60 75, 75 70" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
    }
  };
  
  return (
    <div className={cn(sizeClasses[size], className)}>
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn("w-full h-full", animate ? "animate-bounce" : "")}
        style={animate ? { animationDuration: '3s' } : {}}
      >
        {/* Body */}
        <circle cx="60" cy="60" r="45" fill={getColor()} />
        
        {/* Face */}
        {getFace()}
        
        {/* Accessories based on mood */}
        {mood === 'accomplished' && (
          <path d="M35 20 L85 20 L75 35 L45 35 Z" fill="#FFD700" stroke="#1F2937" />
        )}
        
        {mood === 'motivated' && (
          <g className={animate ? "animate-pulse" : ""} style={animate ? { animationDuration: '2s' } : {}}>
            <circle cx="95" cy="35" r="5" fill="#FF5A5F" />
            <circle cx="25" cy="35" r="5" fill="#FF5A5F" />
            <circle cx="95" cy="85" r="5" fill="#FF5A5F" />
            <circle cx="25" cy="85" r="5" fill="#FF5A5F" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const ProductivityCharacters = {
  FocusAgent,
  TimeKeeper,
  ProductivityPal
};