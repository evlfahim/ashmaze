export type HeatZone = 'hot' | 'ash' | 'cool';

export interface HeatMap {
  width: number;
  height: number;
  zones: HeatZone[];
  temps: number[]; // 0..1 per cell
}

export interface HeatMapOptions { seed: number; width: number; height: number; }

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function zoneAt(map: HeatMap, x: number, y: number): HeatZone {
  if (x < 0 || y < 0 || x >= map.width || y >= map.height) throw new Error('out of bounds');
  return map.zones[y * map.width + x]!;
}

export function generateHeatMap(opts: HeatMapOptions): HeatMap {
  const { seed, width, height } = opts;
  if (width < 1 || height < 1) throw new Error('dimensions must be >= 1');
  const rand = mulberry32(seed ^ 0x9e3779b9);
  const n = width * height;
  const temps = new Array<number>(n);
  // clustered temperature: random base + smoothing pass for organic zones
  for (let i = 0; i < n; i++) temps[i] = rand();
  for (let pass = 0; pass < 2; pass++) {
    const next = temps.slice();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0, count = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          sum += temps[ny * width + nx]!; count++;
        }
        next[y * width + x] = sum / count;
      }
    }
    for (let i = 0; i < n; i++) temps[i] = next[i]!;
  }
  const zones = new Array<HeatZone>(n);
  for (let i = 0; i < n; i++) {
    const t = temps[i]!;
    zones[i] = t >= 0.62 ? 'hot' : t <= 0.38 ? 'cool' : 'ash';
  }
  return { width, height, zones, temps };
}
