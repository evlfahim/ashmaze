import { describe, it, expect } from 'vitest';
import { generateHeatMap, zoneAt } from '../src/heat';

describe('generateHeatMap', () => {
  it('produces a grid of the requested dimensions', () => {
    const m = generateHeatMap({ seed: 1, width: 9, height: 7 });
    expect(m.width).toBe(9);
    expect(m.height).toBe(7);
    expect(m.zones.length).toBe(63);
    expect(m.temps.length).toBe(63);
  });

  it('is deterministic for the same seed', () => {
    const a = generateHeatMap({ seed: 5, width: 10, height: 10 });
    const b = generateHeatMap({ seed: 5, width: 10, height: 10 });
    expect(a.zones).toEqual(b.zones);
    expect(a.temps).toEqual(b.temps);
  });

  it('differs for different seeds', () => {
    const a = generateHeatMap({ seed: 1, width: 10, height: 10 });
    const b = generateHeatMap({ seed: 2, width: 10, height: 10 });
    expect(a.zones).not.toEqual(b.zones);
  });

  it('assigns zones consistent with temps', () => {
    const m = generateHeatMap({ seed: 3, width: 12, height: 12 });
    for (let i = 0; i < m.zones.length; i++) {
      const t = m.temps[i]!;
      const expected = t >= 0.62 ? 'hot' : t <= 0.38 ? 'cool' : 'ash';
      expect(m.zones[i]).toBe(expected);
    }
  });

  it('contains all three zone types on a large grid', () => {
    const m = generateHeatMap({ seed: 11, width: 20, height: 20 });
    const set = new Set(m.zones);
    expect(set.has('hot')).toBe(true);
    expect(set.has('ash')).toBe(true);
    expect(set.has('cool')).toBe(true);
  });

  it('zoneAt returns the zone and throws out of bounds', () => {
    const m = generateHeatMap({ seed: 1, width: 5, height: 5 });
    expect(zoneAt(m, 0, 0)).toBe(m.zones[0]);
    expect(() => zoneAt(m, -1, 0)).toThrow();
    expect(() => zoneAt(m, 0, 5)).toThrow();
  });
});
