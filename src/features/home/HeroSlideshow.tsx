import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { es } from '../../i18n/es';

export interface ShowcaseSlide {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
}

interface HeroSlideshowProps {
  slides: readonly ShowcaseSlide[];
  /** Auto-advance period in milliseconds (ignored when reduced motion is active). */
  intervalMs?: number;
  /** Optional top bar rendered over the top edge of the hero. */
  header?: ReactNode;
  /** Centered content rendered over the active photo (headline and primary CTA). */
  children: ReactNode;
}

const DEFAULT_INTERVAL_MS = 5000;

/**
 * Full-bleed rotating pet photo hero (VD-24). Respects `prefers-reduced-motion`,
 * pauses on hover/focus or via the explicit toggle, and provides 44 px indicator targets (RNF-018).
 */
export function HeroSlideshow({
  slides,
  intervalMs = DEFAULT_INTERVAL_MS,
  header,
  children,
}: HeroSlideshowProps) {
  const reduced = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);

  const count = slides.length;
  const activeIndex = count > 0 ? index % count : 0;
  const paused = reduced || userPaused;
  const autoAdvance = count > 1 && !paused && !hoverPaused;

  useEffect(() => {
    if (!autoAdvance) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoAdvance, count, intervalMs]);

  function handleControlsKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (count <= 1) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setIndex((current) => (current + 1) % count);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setIndex((current) => (current - 1 + count) % count);
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={es.home.slideshowLabel}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setHoverPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHoverPaused(false);
      }}
      className="on-dark relative flex min-h-[62dvh] flex-col justify-between overflow-hidden bg-plum-900 text-chalk md:min-h-[68dvh]"
    >
      {/* Layered images crossfade smoothly without layout shift or blank frames. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden={count === 0}>
        {slides.map((slide, i) => {
          const isActive = i === activeIndex;
          return (
            <img
              key={slide.id}
              src={slide.src}
              alt={isActive ? slide.alt : ''}
              aria-hidden={!isActive}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover object-center ${
                reduced ? '' : 'transition-opacity duration-700 ease-out'
              } ${isActive ? 'opacity-100' : 'opacity-0'}`}
            />
          );
        })}
        {/* Plum scrim guarantees AA text contrast over bright or high-contrast pet photos. */}
        <div className="absolute inset-0 bg-gradient-to-b from-plum-900/75 via-plum/45 to-plum-900/80" />
      </div>

      {header && <div className="relative z-10 pad-safe-x pt-5 md:pt-6">{header}</div>}

      <div className="relative z-10 mx-auto flex w-full max-w-(--container-page) flex-1 flex-col items-center justify-center gap-6 pad-safe-x py-10 text-center md:py-16">
        {children}
      </div>

      {count > 1 && (
        <div
          onKeyDown={handleControlsKeyDown}
          className="relative z-10 flex items-center justify-center gap-1 pb-4 pt-2"
        >
          <span className="sr-only" aria-live="polite">
            {es.home.slideLabel(activeIndex + 1, count)}
          </span>
          <div className="flex items-center">
            {slides.map((slide, i) => {
              const isActive = i === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={es.home.goToSlide(i + 1)}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setIndex(i)}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-1 pressable"
                >
                  <span
                    aria-hidden
                    className={`block h-2.5 w-7 rounded-sm border-2 transition-colors duration-(--duration-fast) ${
                      isActive
                        ? 'border-lime bg-lime'
                        : 'border-chalk/85 bg-transparent hover:bg-chalk/25'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          {!reduced && (
            <button
              type="button"
              aria-label={userPaused ? es.home.play : es.home.pause}
              aria-pressed={userPaused}
              onClick={() => setUserPaused((value) => !value)}
              className="ml-1 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-chalk/40 bg-plum-900/55 text-chalk transition-colors duration-(--duration-fast) pressable hover:border-chalk hover:bg-plum-900/80"
            >
              {userPaused ? <Play aria-hidden size={18} /> : <Pause aria-hidden size={18} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
