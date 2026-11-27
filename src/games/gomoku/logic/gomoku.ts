export const SIZE = 9;
export type Cell = 'B' | 'W' | '';
export type Board = Cell[][];

export function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill('') as Cell[]);
}

export function checkWin(board: Board, r: number, c: number, p: Cell): boolean {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (const [dr, dc] of dirs) {
    let n = 1;
    for (const sign of [-1, 1]) {
      for (let k = 1; k < 5; k++) {
        const nr = r + dr * k * sign;
        const nc = c + dc * k * sign;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) {
          break;
        }
        if (board[nr][nc] === p) {
          n += 1;
        } else {
          break;
        }
      }
    }
    if (n >= 5) {
      return true;
    }
  }
  return false;
}

function wouldWin(board: Board, r: number, c: number, p: Cell): boolean {
  if (board[r][c] !== '') {
    return false;
  }
  const next = board.map((row) => [...row]) as Board;
  next[r][c] = p;
  return checkWin(next, r, c, p);
}

export function pickCpuMove(board: Board, cpu: Cell, human: Cell): [number, number] | null {
  const empty: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === '') {
        empty.push([r, c]);
      }
    }
  }
  if (empty.length === 0) {
    return null;
  }
  for (const [r, c] of empty) {
    if (wouldWin(board, r, c, cpu)) {
      return [r, c];
    }
  }
  for (const [r, c] of empty) {
    if (wouldWin(board, r, c, human)) {
      return [r, c];
    }
  }
  const mid = Math.floor(SIZE / 2);
  for (const [r, c] of [
    [mid, mid],
    [mid, mid - 1],
    [mid, mid + 1],
    [mid - 1, mid],
    [mid + 1, mid],
  ] as [number, number][]) {
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r][c] === '') {
      return [r, c];
    }
  }
  return empty[Math.floor(Math.random() * empty.length)];
}