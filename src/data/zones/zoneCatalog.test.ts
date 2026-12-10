import { describe, expect, it } from 'vitest';
import { getZoneById, getZones, searchZones, zoneExists } from './zoneCatalog';

describe('zone catalog', () => {
  it('contains the 453 zones of D-41 with unique ids', () => {
    const zones = getZones();
    expect(zones).toHaveLength(453);
    expect(new Set(zones.map((z) => z.id)).size).toBe(453);
  });

  it('has a valid point and no damaged names for every zone', () => {
    for (const zone of getZones()) {
      expect(Number.isFinite(zone.lat) && Number.isFinite(zone.lng)).toBe(true);
      expect(zone.lat).toBeGreaterThan(-18);
      expect(zone.lat).toBeLessThan(-17);
      expect(zone.name).not.toMatch(/[ÃÂ�]/);
    }
  });

  it('finds zones by id and checks existence', () => {
    expect(getZoneById('cochabamba--albarrancho')?.name).toBe('ALBARRANCHO');
    expect(zoneExists('cochabamba--albarrancho')).toBe(true);
    expect(zoneExists('nowhere')).toBe(false);
  });

  it('finds accented names without typing accents, ignoring case', () => {
    const names = searchZones('urkupina').map((z) => z.name);
    expect(names).toContain('URKUPIÑA');
    expect(searchZones('URKUPIÑA')).toEqual(searchZones('urkupina'));
  });

  it('puts names starting with the query first', () => {
    expect(searchZones('villa urk')[0]?.name.startsWith('VILLA URK')).toBe(true);
    expect(searchZones('alb')[0]?.name).toBe('ALBARRANCHO');
  });

  it('matches municipality and returns everything for an empty query', () => {
    expect(searchZones('tiquipaya').every((z) => z.municipality === 'Tiquipaya')).toBe(true);
    expect(searchZones('  ')).toHaveLength(453);
    expect(searchZones('zzzzzz')).toHaveLength(0);
  });

  it('is read-only', () => {
    expect(Object.isFrozen(getZones()[0])).toBe(true);
  });
});
