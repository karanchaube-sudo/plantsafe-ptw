import { AlertOctagon, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { EffectiveStatus } from '@/src/types/ptw';

interface StatusBadgeProps {
  status: EffectiveStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  EffectiveStatus,
  { label: string; classes: string; Icon: typeof CheckCircle2 }
> = {
  [EffectiveStatus.ACTIVE]: {
    label: 'Active',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    Icon: CheckCircle2,
  },
  [EffectiveStatus.EXPIRING]: {
    label: 'Expiring Soon',
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
    Icon: Clock,
  },
  [EffectiveStatus.CLOSED]: {
    label: 'Closed',
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
    Icon: ShieldCheck,
  },
  [EffectiveStatus.EXPIRED]: {
    label: 'Expired',
    classes: 'bg-red-50 text-red-800 border-red-300',
    Icon: AlertOctagon,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const { label, classes, Icon } = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-semibold whitespace-nowrap shrink-0 rounded ${classes} ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
