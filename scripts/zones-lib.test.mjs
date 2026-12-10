import { describe, expect, it } from 'vitest';
import { buildZones, fixEncoding, representativePoint, zoneId } from './zones-lib.mjs';

const square = (x, y, size) => [[[x, y], [x + size, y], [x + size, y + size], [x, y + size], [x, y]]];
const record = (barrio, polygons, municipio = 'Cochabamba') => ({
  barrio,
  municipio,
  provincia: 'Cercado',
  geojson: { type: 'MultiPolygon', coordinates: polygons },
});

describe('fixEncoding', () => {
  it('repairs UTF-8 text read as windows-1252', () => {
    expect(fixEncoding('URKUPIÃ‘A')).toBe('URKUPIÑA');
    expect(fixEncoding('SEÃ‘OR DE MAYO')).toBe('SEÑOR DE MAYO');
  });

  it('leaves healthy text untouched', () => {
    expect(fixEncoding('ALBARRANCHO')).toBe('ALBARRANCHO');
    expect(fixEncoding('URKUPIÑA')).toBe('URKUPIÑA');
  });
});

describe('zoneId', () => {
  it('lowercases, strips accents and joins municipality and name with "--"', () => {
    expect(zoneId('Cochabamba', 'VILLA URKUPIÑA')).toBe('cochabamba--villa-urkupina');
  });
});

describe('representativePoint', () => {
  it('returns a point inside a convex polygon', () => {
    const [lng, lat] = representativePoint([square(0, 0, 2)]);
    expect(lng).toBeCloseTo(1);
    expect(lat).toBeCloseTo(1);
  });

  it('returns a point inside a U-shaped polygon whose centroid is outside', () => {
    const u = [[[0, 0], [9, 0], [9, 10], [6, 10], [6, 2], [3, 2], [3, 10], [0, 10], [0, 0]]];
    const [x, y] = representativePoint([u]);
    const inLeftArm = x > 0 && x < 3 && y > 0 && y < 10;
    const inRightArm = x > 6 && x < 9 && y > 0 && y < 10;
    const inBase = x > 0 && x < 9 && y > 0 && y < 2;
    expect(inLeftArm || inRightArm || inBase).toBe(true);
  });

  it('uses the largest polygon', () => {
    const [lng] = representativePoint([square(0, 0, 1), square(100, 0, 5)]);
    expect(lng).toBeGreaterThan(100);
  });
});

describe('buildZones', () => {
  it('merges records with the same municipality and name into one zone', () => {
    const zones = buildZones([
      record('CAICO', [square(0, 0, 1)]),
      record('CAICO', [square(10, 10, 4)]),
      record('OTRO', [square(0, 0, 1)]),
    ]);
    expect(zones.map((z) => z.id)).toEqual(['cochabamba--caico', 'cochabamba--otro']);
  });

  it('keeps the same name in different municipalities as separate zones', () => {
    const zones = buildZones([
      record('CENTRO', [square(0, 0, 1)]),
      record('CENTRO', [square(0, 0, 1)], 'Tiquipaya'),
    ]);
    expect(zones).toHaveLength(2);
  });

  it('fails on a zone without geometry', () => {
    expect(() => buildZones([record('VACIA', [])])).toThrow(/without a representative point/);
  });

  it('fails on a name that stays damaged', () => {
    expect(() => buildZones([record('BAD �', [square(0, 0, 1)])])).toThrow(/Damaged/);
  });
});
