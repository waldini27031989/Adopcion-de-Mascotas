import { es } from '../i18n/es';

interface NoticeBadgeProps {
  count: number;
  /** `numero` shows the count; `punto` is a small dot. */
  variant?: 'numero' | 'punto';
}

/** Unseen-items counter. Renders nothing at zero; the text for screen readers is always spelled out. */
export function NoticeBadge({ count, variant = 'numero' }: NoticeBadgeProps) {
  if (count <= 0) return null;
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border border-ink bg-lime font-bold text-ink ${
        variant === 'punto' ? 'size-2.5' : 'min-w-5 px-1.5 text-xs leading-5'
      }`}
    >
      {variant === 'numero' && <span aria-hidden>{count > 99 ? '99+' : count}</span>}
      <span className="sr-only">{es.ui.noticeCount(count)}</span>
    </span>
  );
}
