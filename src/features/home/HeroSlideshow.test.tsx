import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { es } from '../../i18n/es';
import { HeroSlideshow, type ShowcaseSlide } from './HeroSlideshow';

const SLIDES: readonly ShowcaseSlide[] = [
  { id: 'one', src: '/seed/pets/pet-luna-1.jpg', alt: 'Luna' },
  { id: 'two', src: '/seed/pets/pet-simba-1.jpg', alt: 'Simba' },
  { id: 'three', src: '/seed/pets/pet-max-1.jpg', alt: 'Max' },
];

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('HeroSlideshow (VD-24)', () => {
  it('advances slides automatically after the configured interval', () => {
    render(
      <HeroSlideshow slides={SLIDES} intervalMs={3000}>
        <h1>Title</h1>
      </HeroSlideshow>,
    );

    expect(screen.getByRole('button', { name: es.home.goToSlide(1) })).toHaveAttribute('aria-current', 'true');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('button', { name: es.home.goToSlide(2) })).toHaveAttribute('aria-current', 'true');

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByRole('button', { name: es.home.goToSlide(1) })).toHaveAttribute('aria-current', 'true');
  });

  it('pauses and resumes auto-advance when toggling the control', () => {
    render(
      <HeroSlideshow slides={SLIDES} intervalMs={3000}>
        <h1>Title</h1>
      </HeroSlideshow>,
    );

    const toggle = screen.getByRole('button', { name: es.home.pause });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(screen.getByRole('button', { name: es.home.goToSlide(1) })).toHaveAttribute('aria-current', 'true');

    // Move mouse away and blur so only the explicit toggle governs playback.
    fireEvent.click(screen.getByRole('button', { name: es.home.play }));
    fireEvent.blur(screen.getByRole('region', { name: es.home.slideshowLabel }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('button', { name: es.home.goToSlide(2) })).toHaveAttribute('aria-current', 'true');
  });

  it('switches slides via indicator buttons and arrow keys', () => {
    render(
      <HeroSlideshow slides={SLIDES} intervalMs={5000}>
        <h1>Title</h1>
      </HeroSlideshow>,
    );

    const third = screen.getByRole('button', { name: es.home.goToSlide(3) });
    fireEvent.click(third);
    expect(third).toHaveAttribute('aria-current', 'true');

    fireEvent.keyDown(third, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: es.home.goToSlide(1) })).toHaveAttribute('aria-current', 'true');

    fireEvent.keyDown(screen.getByRole('button', { name: es.home.goToSlide(1) }), { key: 'ArrowLeft' });
    expect(third).toHaveAttribute('aria-current', 'true');
  });

  it('omits indicators and pause controls when there is only one slide', () => {
    render(
      <HeroSlideshow slides={[SLIDES[0]!]} intervalMs={3000}>
        <h1>Title</h1>
      </HeroSlideshow>,
    );

    expect(screen.queryByRole('button', { name: es.home.pause })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: es.home.goToSlide(1) })).not.toBeInTheDocument();
  });
});
