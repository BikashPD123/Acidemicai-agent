import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'solid' | 'high';
  hover?: boolean;
  onClick?: () => void;
  id?: string;
}

export default function GlassCard({
  children,
  className = '',
  variant = 'default',
  hover = true,
  onClick,
  id,
}: GlassCardProps) {
  const base = variant === 'solid'
    ? 'glass-panel-solid'
    : variant === 'high'
    ? 'glass-panel-high'
    : 'glass-card';

  return (
    <div
      id={id}
      onClick={onClick}
      className={`
        ${base}
        ${hover ? '' : '!transform-none !shadow-none'}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
