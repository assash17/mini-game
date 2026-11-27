const LINE_SCORES = [0, 100, 300, 500, 800];

export function scoreForLines(lines: number, level: number): number {
  if (lines < 1 || lines > 4) {
    return 0;
  }
  return LINE_SCORES[lines] * level;
}

export function dropIntervalMs(level: number): number {
  const base = 800;
  const min = 120;
  return Math.max(min, base - (level - 1) * 70);
}

export function levelFromLines(totalLines: number): number {
  return Math.floor(totalLines / 10) + 1;
}