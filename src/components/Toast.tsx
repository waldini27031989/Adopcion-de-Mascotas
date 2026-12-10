import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { animate, useMotionValue, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { es } from '../i18n/es';
import { springs, useReducedMotionPreference } from '../motion';
import { useSwipe } from '../motion/useSwipe';

/** Travel (px) or flick speed (px/s) past which a swipe dismisses the toast. */
const DISMISS_DISTANCE = 80;
const DISMISS_VELOCITY = 500;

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

/**
 * Brief confirmation. It enters with CSS and leaves with a short slide and fade when the caller wraps
 * it in `AnimatePresence` (VD-21). When it can be dismissed it also goes with a sideways swipe (VD-23);
 * the dismiss button is the alternative to that gesture.
 */
export function Toast({ tone = 'info', message, action, onDismiss }: ToastProps) {
  const { icon: Icon, color } = TONES[tone];
  const reduced = useReducedMotionPreference();
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-160, 0, 160], [0.3, 1, 0.3]);
  const settle = () => void animate(x, 0, springs.sheet);
  const swipe = useSwipe({
    axis: 'x',
    enabled: Boolean(onDismiss),
    track: !reduced,
    discreteDistance: DISMISS_DISTANCE,
    canStart: (event) => !(event.target as Element).closest('button'),
    onDrag: (delta) => x.set(delta),
    onRelease: ({ delta, velocity }) => {
      if (Math.abs(delta) >= DISMISS_DISTANCE || Math.abs(velocity) >= DISMISS_VELOCITY) onDismiss?.();
      else settle();
    },
    onCancel: settle,
  });
  return (
    <m.div
      role={tone === 'error' ? 'alert' : 'status'}
      exit={{ opacity: 0, y: 8, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
      {...swipe.handlers}
      style={{ x, opacity }}
      className="on-dark animate-toast-in touch-pan-y flex items-center gap-3 rounded-control bg-ink p-3 text-chalk shadow-overlay"
    >
      <Icon aria-hidden size={20} className={`shrink-0 ${color}`} />
      <p className="flex-1 font-medium">{message}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="min-h-11 rounded-full px-3 font-bold text-lime pressable hover:bg-white/10"
        >
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          aria-label={es.ui.dismiss}
          onClick={onDismiss}
          className="flex size-11 shrink-0 items-center justify-center rounded-full pressable hover:bg-white/10"
        >
          <X aria-hidden size={20} />
        </button>
      )}
    </m.div>
  );
}
