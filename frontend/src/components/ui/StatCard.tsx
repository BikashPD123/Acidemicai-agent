import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import GlassCard from './GlassCard';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: number;
  trendLabel?: string;
  id?: string;
}

export default function StatCard({ icon: Icon, label, value, trend, trendLabel, id }: StatCardProps) {
  return (
    <GlassCard className="p-6" id={id}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl bg-lumina-secondary-container/30 flex items-center justify-center">
          <Icon size={22} className="text-lumina-primary-container" />
        </div>
        {trend !== undefined && (
          <span
            className={`text-label-sm font-geist px-2 py-1 rounded-full ${
              trend >= 0
                ? 'bg-green-500/10 text-green-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-headline-md font-geist text-lumina-on-surface">
        {value}
      </p>
      {trendLabel && (
        <p className="text-label-sm text-lumina-on-surface-variant mt-1">{trendLabel}</p>
      )}
    </GlassCard>
  );
}
