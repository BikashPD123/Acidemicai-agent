interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function ProgressBar({
  value,
  max = 100,
  className = '',
  size = 'sm',
  showLabel = false,
}: ProgressBarProps) {
  const percentage = Math.min((value / max) * 100, 100);
  const heightClass = size === 'lg' ? 'h-3' : size === 'md' ? 'h-2' : 'h-1';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`flex-1 ${heightClass} rounded-full bg-lumina-secondary-container/20 overflow-hidden`}>
        <div
          className={`${heightClass} rounded-full bg-gradient-to-r from-[#381e72] to-lumina-primary-container transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-label-sm font-geist text-lumina-on-surface-variant min-w-[3ch] text-right">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
