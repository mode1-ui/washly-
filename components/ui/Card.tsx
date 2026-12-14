import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`bg-white/90 backdrop-blur-sm rounded-2xl border border-sky-100 shadow-sm p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}
