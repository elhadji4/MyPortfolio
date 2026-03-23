import React from 'react';

type LoadingSpinnerProps = {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  className?: string;
};

export default function LoadingSpinner({ 
  size = 'medium', 
  color = 'accent',
  className = ''
}: LoadingSpinnerProps) {
  const sizeClasses = {
    small: 'h-4 w-4 border-2',
    medium: 'h-8 w-8 border-2',
    large: 'h-12 w-12 border-3'
  };
  
  const colorClasses = {
    accent: 'border-t-accent border-b-accent',
    white: 'border-t-white border-b-white',
    gray: 'border-t-gray-500 border-b-gray-500'
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color as keyof typeof colorClasses]} border-r-transparent border-l-transparent`}></div>
    </div>
  );
}