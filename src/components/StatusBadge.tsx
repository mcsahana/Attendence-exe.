import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { EligibilityStatus } from '../types/attendance';

interface StatusBadgeProps {
  status: EligibilityStatus;
  label: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const styles: Record<EligibilityStatus, string> = {
    eligible: 'text-emerald-300',
    borderline: 'text-amber-300',
    shortage: 'text-rose-300',
    unstarted: 'text-slate-400',
  };

  const Icon =
    status === 'eligible'
      ? CheckCircle2
      : status === 'borderline'
        ? AlertTriangle
        : status === 'shortage'
          ? ShieldAlert
          : Clock;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${styles[status]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
