import { CircleCheck, CircleSlash, CircleX, Clock, PartyPopper } from 'lucide-react';
import { es } from '../i18n/es';

export type StatusKind = 'available' | 'unavailable' | 'pending' | 'accepted' | 'rejected';

// Each state is background + text + icon + label, never color alone (04 §3.3, RNF-020).
const STATUSES = {
  available: { box: 'bg-ok-bg text-ok-fg', icon: CircleCheck, label: es.petStatus.available },
  unavailable: { box: 'bg-off-bg text-off-fg', icon: CircleSlash, label: es.petStatus.unavailable },
  pending: { box: 'bg-wait-bg text-wait-fg', icon: Clock, label: es.requestStatus.pending },
  accepted: { box: 'bg-ok text-white', icon: PartyPopper, label: es.requestStatus.accepted },
  rejected: { box: 'bg-no-bg text-no-fg', icon: CircleX, label: es.requestStatus.rejected },
} as const;

interface StatusBadgeProps {
  status: StatusKind;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const { box, icon: Icon, label } = STATUSES[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold ring-1 ring-inset ring-current/20 ${box} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-sm' : 'px-3 py-1 text-base'
      }`}
    >
      <Icon aria-hidden size={size === 'sm' ? 14 : 16} />
      {label}
    </span>
  );
}
