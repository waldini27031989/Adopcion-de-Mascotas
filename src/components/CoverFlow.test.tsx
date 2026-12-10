import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { CoverFlow, DRAG_THRESHOLD, slotStyle } from './CoverFlow';

describe('slotStyle (04 §5.1)', () => {
  it('puts the active card in front, facing the user', () => {
    expect(slotStyle(0, false)).toEqual({
      transform: 'translateX(-50%) translateZ(0px) rotateY(0deg) scale(1)',
      opacity: 1,
    });
  });

  it('tilts, pushes back and fades the neighbors, mirrored on each side', () => {
    const right = slotStyle(1, false);
    expect(right.transform).toBe('translateX(16%) translateZ(-140px) rotateY(-36deg) scale(0.84)');
    expect(right.opacity).toBe(0.85);
    expect(slotStyle(-1, false).transform).toBe('translateX(-116%) translateZ(-140px) rotateY(36deg) scale(0.84)');
  });

  it('caps depth at two steps and hides what is farther', () => {
    expect(slotStyle(2, false).opacity).toBe(0.5);
    expect(slotStyle(3, false).transform).toContain('translateZ(-280px)');
    expect(slotStyle(3, false).opacity).toBe(0);
  });

  it('is flat with reduced motion: no rotation or depth', () => {
    expect(slotStyle(1, true).transform).toBe('translateX(16%)');
  });

  it('keeps phone neighbors flat, peeking beside the card', () => {
    expect(slotStyle(1, false, 'phone').transform).toBe('translateX(53%) translateZ(0px) rotateY(0deg) scale(0.94)');
    expect(slotStyle(1, false, 'phone').opacity).toBe(0.7);
    expect(slotStyle(2, false, 'phone').opacity).toBe(0);
  });

  it('tilts tablet neighbors less than desktop ones', () => {
    expect(slotStyle(1, false, 'tablet').transform).toBe('translateX(28%) translateZ(-100px) rotateY(-24deg) scale(0.9)');
  });

  it('blends the geometry of two slots while dragging', () => {
    expect(slotStyle(0.5, false).transform).toContain('translateX(-17%) translateZ(-70px) rotateY(-18deg)');
  });
});

const NAMES = ['Luna', 'Mia', 'Rocky', 'Nina', 'Max', 'Toby', 'Kira'];

function Harness({ onKey }: { onKey?: (key: string) => void }) {
  const [index, setIndex] = useState(0);
  return (
    <>
      <CoverFlow
        items={NAMES}
        getKey={(n) => n}
        label="Mascotas"
        getLabel={(n, i, total) => `Mascota ${i + 1} de ${total}: ${n}`}
        getSelectLabel={(n) => `Ir a ${n}`}
        renderItem={(n) => <button type="button">{n}</button>}
        activeIndex={index}
        onActiveChange={setIndex}
        onKeyDown={(e) => onKey?.(e.key)}
      />
      <output>{index}</output>
    </>
  );
}

describe('CoverFlow (RF-010, RNF-019)', () => {
  it('mounts at most five cards and labels each with its position', () => {
    render(<Harness />);
    expect(screen.getAllByRole('group')).toHaveLength(3); // active + 2 on the right
    expect(screen.getByRole('group', { name: 'Mascota 1 de 7: Luna' })).toBeInTheDocument();
  });

  it('moves with the arrow keys and stops at both ends', async () => {
    render(<Harness />);
    screen.getByRole('region', { name: 'Mascotas' }).focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('status')).toHaveTextContent('2');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('status')).toHaveTextContent('0');
  });

  it('hands other keys to the owner', async () => {
    const keys: string[] = [];
    render(<Harness onKey={(k) => keys.push(k)} />);
    screen.getByRole('region', { name: 'Mascotas' }).focus();
    await userEvent.keyboard('pl');
    expect(keys).toEqual(['p', 'l']);
  });

  it('makes a side card active when it is chosen', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Ir a Mia' }));
    expect(screen.getByRole('status')).toHaveTextContent('1');
  });

  it('keeps only the active card focusable', () => {
    render(<Harness />);
    expect(screen.getByRole('button', { name: 'Luna' }).closest('[inert]')).toBeNull();
    // Side cards are inert, so their own buttons can be neither focused nor pressed.
    expect(screen.getByRole('button', { name: 'Mia' }).closest('[inert]')).not.toBeNull();
  });

  it('moves when dragged sideways past the threshold, and not for a short drag', () => {
    render(<Harness />);
    const region = screen.getByRole('region', { name: 'Mascotas' });
    fireEvent.pointerDown(region, { clientX: 300 });
    fireEvent.pointerUp(region, { clientX: 300 - DRAG_THRESHOLD - 1 });
    expect(screen.getByRole('status')).toHaveTextContent('1');
    fireEvent.pointerDown(region, { clientX: 300 });
    fireEvent.pointerUp(region, { clientX: 300 - 10 });
    expect(screen.getByRole('status')).toHaveTextContent('1');
    fireEvent.pointerDown(region, { clientX: 100 });
    fireEvent.pointerUp(region, { clientX: 100 + DRAG_THRESHOLD + 1 });
    expect(screen.getByRole('status')).toHaveTextContent('0');
  });
});
