export const COLS = 5;
export const ROWS = 6;

export type Cell = number | null;

export function randomDigit(): number {
  return 1 + Math.floor(Math.random() * 9);
}

export function createGrid(): Cell[][] {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => randomDigit())
  );
}

export function selectionSum(cells: { r: number; c: number }[], grid: Cell[][]): number {
  let s = 0;
  for (const { r, c } of cells) {
    const v = grid[r][c];
    if (v != null) {
      s += v;
    }
  }
  return s;
}

export function clearAndRefill(
  grid: Cell[][],
  selected: { r: number; c: number }[]
): { grid: Cell[][]; score: number } {
  const next = grid.map((row) => [...row]);
  let score = 0;
  for (const { r, c } of selected) {
    if (next[r][c] != null) {
      score += 10;
      next[r][c] = null;
    }
  }
  return { grid: next, score };
}