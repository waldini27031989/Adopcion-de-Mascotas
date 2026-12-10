import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { es } from '../i18n/es';

type Tone = 'exito' | 'info' | 'error';

const TONES = {
  exito: { icon: CircleCheck, color: 'text-lime' },
  info: { icon: Info, color: 'text-plum-100' },
  error: { icon: CircleAlert, color: 'text-no-bg' },
} as const;

interface ToastProps {
  tone?: Tone;
  message: string;
  action?: { label: string; onClick: () => void };
  onDismiss?: () => void;
}

/** Brief confirmation. Only the look: how it appears and disappears belongs to the first screen that uses it. */
export function Toast({ tone = 'info', message, action, onDismiss }: ToastProps) {
  const { icon: Icon, color } = TONES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="on-dark animate-rise-in flex items-center gap-3 rounded-control bg-ink p-3 text-chalk shadow-overlay"
    >
      <Icon aria-hidden size={20} className={`shrink-0 ${color}`} />
      <p className="flex-1 font-medium">{message}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="min-h-11 rounded-full px-3 font-bold text-lime hover:bg-white/10"
        >
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          aria-label={es.ui.dismiss}
          onClick={onDismiss}
          className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
        >
          <X aria-hidden size={20} />
        </button>
      )}
    </div>
  );
}
