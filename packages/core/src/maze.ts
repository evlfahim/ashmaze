export interface MazeCell {
  walls: { n: boolean; e: boolean; s: boolean; w: boolean };
}
export interface Maze {
  width: number;
  height: number;
  cells: MazeCell[];
}
export interface MazeOptions { seed: number; width: number; height: number; }

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateMaze(opts: MazeOptions): Maze {
  const { seed, width, height } = opts;
  if (width < 1 || height < 1) throw new Error('maze dimensions must be >= 1');
  const rand = mulberry32(seed);
  const cells: MazeCell[] = [];
  for (let i = 0; i < width * height; i++) {
    cells.push({ walls: { n: true, e: true, s: true, w: true } });
  }
  const idx = (x: number, y: number) => y * width + x;
  const visited = new Array<boolean>(width * height).fill(false);
  const stack = [idx(0, 0)];
  visited[stack[0]!] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1]!;
    const cx = cur % width;
    const cy = Math.floor(cur / width);
    const dirs: Array<{ nx: number; ny: number; wall: 'n'|'e'|'s'|'w'; opp: 'n'|'e'|'s'|'w' }> = [];
    if (cy > 0 && !visited[idx(cx, cy - 1)]) dirs.push({ nx: cx, ny: cy - 1, wall: 'n', opp: 's' });
    if (cx < width - 1 && !visited[idx(cx + 1, cy)]) dirs.push({ nx: cx + 1, ny: cy, wall: 'e', opp: 'w' });
    if (cy < height - 1 && !visited[idx(cx, cy + 1)]) dirs.push({ nx: cx, ny: cy + 1, wall: 's', opp: 'n' });
    if (cx > 0 && !visited[idx(cx - 1, cy)]) dirs.push({ nx: cx - 1, ny: cy, wall: 'w', opp: 'e' });
    if (!dirs.length) { stack.pop(); continue; }
    const d = dirs[Math.floor(rand() * dirs.length)]!;
    const ni = idx(d.nx, d.ny);
    cells[cur]!.walls[d.wall] = false;
    cells[ni]!.walls[d.opp] = false;
    visited[ni] = true;
    stack.push(ni);
  }
  return { width, height, cells };
}
