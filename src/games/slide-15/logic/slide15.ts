export const SIZE = 4;

export function solvedBoard(): number[][] {
  let n = 1;
  const board = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => 0)
  );
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (r === SIZE - 1 && c === SIZE - 1) {
        board[r][c] = 0;
      } else {
        board[r][c] = n++;
      }
    }
  }
  return board;
}

function findEmpty(board: number[][]) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) {
        return { r, c };
      }
    }
  }
  return { r: 0, c: 0 };
}

export function shuffleBoard(moves = 120): number[][] {
  let board = solvedBoard();
  for (let i = 0; i < moves; i++) {
    const { r, c } = findEmpty(board);
    const candidates = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ] as const;
    const opts = candidates.filter(
      ([nr, nc]) => nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE
    );
    const pick = opts[Math.floor(Math.random() * opts.length)];
    const next = board.map((row) => [...row]);
    next[r][c] = next[pick[0]][pick[1]];
    next[pick[0]][pick[1]] = 0;
    board = next;
  }
  return board;
}

export function tryMove(board: number[][], r: number, c: number): number[][] | null {
  if (board[r][c] === 0) {
    return null;
  }
  const { r: er, c: ec } = findEmpty(board);
  const dist = Math.abs(er - r) + Math.abs(ec - c);
  if (dist !== 1) {
    return null;
  }
  const next = board.map((row) => [...row]);
  next[er][ec] = next[r][c];
  next[r][c] = 0;
  return next;
}

export function isSolved(board: number[][]) {
  return JSON.stringify(board) === JSON.stringify(solvedBoard());
}