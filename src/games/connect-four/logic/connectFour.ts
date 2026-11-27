export const COLS = 7;
export const ROWS = 6;

export type Player = 'R' | 'Y';
export type Cell = Player | '';
export type Board = Cell[][];

export function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill('') as Cell[]);
}

export function dropInColumn(board: Board, col: number, p: Player): Board | null {
  if (col < 0 || col >= COLS) {
    return null;
  }
  const next = board.map((row) => [...row]) as Board;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (next[r][col] === '') {
      next[r][col] = p;
      return next;
    }
  }
  return null;
}

export function checkWinner(board: Board, p: Player): boolean {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== p) {
        continue;
      }
      for (const [dr, dc] of dirs) {
        let n = 1;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
            break;
          }
          if (board[nr][nc] === p) {
            n += 1;
          } else {
            break;
          }
        }
        if (n >= 4) {
          return true;
        }
      }
    }
  }
  return false;
}

export function boardFull(board: Board): boolean {
  return board[0].every((c) => c !== '');
}

export function pickCpuColumn(board: Board, cpu: Player, human: Player): number {
  const tryCol = (p: Player) => {
    for (let c = 0; c < COLS; c++) {
      const next = dropInColumn(board, c, p);
      if (next && checkWinner(next, p)) {
        return c;
      }
    }
    return -1;
  };
  const win = tryCol(cpu);
  if (win >= 0) {
    return win;
  }
  const block = tryCol(human);
  if (block >= 0) {
    return block;
  }
  const prefs = [3, 2, 4, 1, 5, 0, 6];
  for (const c of prefs) {
    if (dropInColumn(board, c, cpu)) {
      return c;
    }
  }
  return 0;
}