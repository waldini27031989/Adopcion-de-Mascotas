import { CircleAlert, Info, TriangleAlert, X } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'info' | 'warning' | 'error';

const TONES: Record<Tone, { box: string; icon: typeof Info }> = {
  info: { box: 'bg-plum-100 text-plum', icon: Info },
  warning: { box: 'bg-wait-bg text-wait-fg', icon: TriangleAlert },
  error: { box: 'bg-no-bg text-no-fg', icon: CircleAlert },
};

interface BannerProps {
  tone?: Tone;
  children: ReactNode;
  /** When given, a close button is shown. */
  onDismiss?: () => void;
  dismissLabel?: string;
}

/** Persistent notice; the tone is carried by icon and text as well as color (RNF-020). */
export function Banner({ tone = 'info', children, onDismiss, dismissLabel }: BannerProps) {
  const { box, icon: Icon } = TONES[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-control p-3 ring-1 ring-inset ring-current/15 ${box}`}>
      <Icon aria-hidden size={20} className="mt-0.5 shrink-0" />
      <p className="flex-1 font-medium">{children}</p>
      {onDismiss && (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/50"
        >
          <X aria-hidden size={20} />
        </button>
      )}
    </div>
  );
}
