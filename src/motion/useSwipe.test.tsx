import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useSwipe, type SwipeOptions } from './useSwipe';

function Surface(props: Partial<SwipeOptions> & { onRelease: SwipeOptions['onRelease'] }) {
  const { handlers } = useSwipe({ axis: 'x', ...props });
  return <div data-testid="surface" {...handlers} />;
}

const down = (x: number, y = 0) => fireEvent.pointerDown(screen.getByTestId('surface'), { clientX: x, clientY: y, timeStamp: 0 });
const move = (x: number, y = 0, t = 10) => fireEvent.pointerMove(screen.getByTestId('surface'), { clientX: x, clientY: y, timeStamp: t });
const up = (x: number, y = 0, t = 20) => fireEvent.pointerUp(screen.getByTestId('surface'), { clientX: x, clientY: y, timeStamp: t });

describe('useSwipe', () => {
  it('reports a tracked drag with its travel and activates only past the start distance', () => {
    const onRelease = vi.fn();
    const onActivate = vi.fn();
    render(<Surface onRelease={onRelease} onActivate={onActivate} startDistance={6} />);
    down(100);
    move(103);
    expect(onActivate).not.toHaveBeenCalled();
    move(120);
    expect(onActivate).toHaveBeenCalledTimes(1);
    up(140);
    expect(onRelease).toHaveBeenCalledWith(expect.objectContaining({ delta: 40, dragged: true }));
  });

  it('hands a mostly vertical move back to scrolling', () => {
    const onRelease = vi.fn();
    const onDrag = vi.fn();
    render(<Surface onRelease={onRelease} onDrag={onDrag} discreteDistance={48} />);
    down(100, 100);
    move(106, 140);
    move(130, 200);
    up(200, 260);
    expect(onDrag).not.toHaveBeenCalled();
    expect(onRelease).not.toHaveBeenCalled();
  });

  it('ignores travel toward the wrong side when a direction is set', () => {
    const onRelease = vi.fn();
    render(<Surface axis="y" direction={1} onRelease={onRelease} discreteDistance={50} />);
    down(0, 200);
    move(0, 150);
    up(0, 100);
    expect(onRelease).not.toHaveBeenCalled();
  });

  it('judges an untracked release by distance, and a short one does nothing', () => {
    const onRelease = vi.fn();
    render(<Surface onRelease={onRelease} discreteDistance={48} />);
    down(300);
    up(290);
    expect(onRelease).not.toHaveBeenCalled();
    down(300);
    up(200);
    expect(onRelease).toHaveBeenCalledWith({ delta: -100, velocity: 0, dragged: false });
  });

  it('with tracking off, never follows but still judges the release', () => {
    const onDrag = vi.fn();
    const onRelease = vi.fn();
    render(<Surface track={false} onDrag={onDrag} onRelease={onRelease} discreteDistance={48} />);
    down(0);
    move(30);
    move(80);
    up(80);
    expect(onDrag).not.toHaveBeenCalled();
    expect(onRelease).toHaveBeenCalledWith(expect.objectContaining({ dragged: false, delta: 80 }));
  });

  it('does not start when disabled or when canStart refuses', () => {
    const onRelease = vi.fn();
    const { rerender } = render(<Surface onRelease={onRelease} enabled={false} discreteDistance={10} />);
    down(0);
    up(100);
    rerender(<Surface onRelease={onRelease} canStart={() => false} discreteDistance={10} />);
    down(0);
    up(100);
    expect(onRelease).not.toHaveBeenCalled();
  });

  it('tells the owner when the browser takes the pointer mid-drag', () => {
    const onCancel = vi.fn();
    render(<Surface onRelease={vi.fn()} onCancel={onCancel} />);
    down(0);
    move(30);
    fireEvent.pointerCancel(screen.getByTestId('surface'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
