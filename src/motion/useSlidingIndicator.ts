import { useCallback, useLayoutEffect, useReducer, useRef } from 'react';
import { useReducedMotionPreference } from './index';

/** What marks the selected option of a control: the router's current page, a tab or a pressed filter. */
const SELECTED = '[aria-current="page"], [aria-selected="true"], [aria-pressed="true"]';

/**
 * Slides one decorative shape from the previous option to the selected one (VD-22). The shape fills the
 * container and is clipped to the selected option, so changing the clip is the whole animation: no layout
 * and no stretching of its rounded ends. The position is read from the real selected element, so the
 * motion always ends on the true state. Where it cannot be measured (tests, hidden controls) the options
 * keep their own selected background.
 *
 * Put `attachContainer` on a `position: relative` element (it may mount later than the screen) and render `<SlidingIndicator>` as its first child.
 */
export function useSlidingIndicator(selection: string | number | boolean | null) {
  // Callback refs that also ask for a new measure: the control can appear after the first render
  // (for example once data arrives).
  const containerEl = useRef<HTMLElement | null>(null);
  const indicatorEl = useRef<HTMLElement | null>(null);
  const [mounts, mounted] = useReducer((count: number) => count + 1, 0);
  const attachContainer = useCallback((el: HTMLElement | null) => {
    containerEl.current = el;
    if (el) mounted();
  }, []);
  const attachIndicator = useCallback((el: HTMLElement | null) => {
    indicatorEl.current = el;
    if (el) mounted();
  }, []);
  const reduced = useReducedMotionPreference();

  useLayoutEffect(() => {
    const container = containerEl.current;
    const indicator = indicatorEl.current;
    if (!container || !indicator) return;
    let placed = indicator.style.opacity === '1';

    const place = (animate: boolean) => {
      const selected = container.querySelector<HTMLElement>(SELECTED);
      if (!selected || selected.offsetWidth === 0) {
        indicator.style.opacity = '0';
        container.removeAttribute('data-sliding');
        placed = false;
        return;
      }
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = selected;
      const right = container.clientWidth - left - width;
      const bottom = container.clientHeight - top - height;
      // The first placement and any re-measure after a resize must not travel.
      indicator.style.transitionDuration = animate && placed && !reduced ? '' : '0s';
      indicator.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 9999px)`;
      indicator.style.opacity = '1';
      container.setAttribute('data-sliding', 'on');
      placed = true;
    };

    place(true);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => place(false));
    observer.observe(container);
    const selected = container.querySelector<HTMLElement>(SELECTED);
    if (selected) observer.observe(selected);
    return () => observer.disconnect();
  }, [mounts, selection, reduced]);

  return { attachContainer, attachIndicator };
}
