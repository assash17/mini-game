export const CODE = {
  NORMAL: -1,
  FLAG: -3,
  FLAG_MINE: -5,
  CLICKED_MINE: -6,
  MINE: -7,
} as const;

export type CellCode = number;

export type BoardConfig = {
  row: number;
  col: number;
  mine: number;
};

export function parseBoardConfig(
  row: string,
  col: string,
  mine: string
): BoardConfig | null {
  const r = Number(row);
  const c = Number(col);
  const m = Number(mine);
  if (!Number.isFinite(r) || !Number.isFinite(c) || !Number.isFinite(m)) {
    return null;
  }
  if (r < 1 || c < 1 || m < 1 || m >= r * c) {
    return null;
  }
  return { row: r, col: c, mine: m };
}

export function createEmptyBoard(row: number, col: number): CellCode[][] {
  return Array.from({ length: row }, () => Array(col).fill(CODE.NORMAL));
}

export function plantMines(
  board: CellCode[][],
  mine: number,
  safeRow: number,
  safeCol: number
): CellCode[][] {
  const row = board.length;
  const col = board[0].length;
  const safe = new Set<string>([`${safeRow}/${safeCol}`]);
  for (const [nr, nc] of neighbors(safeRow, safeCol, row, col)) {
    safe.add(`${nr}/${nc}`);
  }
  const candidate: number[] = [];
  for (let i = 0; i < row * col; i++) {
    const r = Math.floor(i / col);
    const c = i % col;
    if (!safe.has(`${r}/${c}`)) {
      candidate.push(i);
    }
  }
  const data = board.map((r) => [...r]);
  const indices: number[] = [];
  const pool = [...candidate];
  while (indices.length < mine && pool.length > 0) {
    const pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    indices.push(pick);
  }
  for (const idx of indices) {
    const v = Math.floor(idx / col);
    const h = idx % col;
    data[v][h] = CODE.MINE;
  }
  return data;
}

function neighbors(
  row: number,
  col: number,
  rows: number,
  cols: number
): [number, number][] {
  const out: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) {
        continue;
      }
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        out.push([r, c]);
      }
    }
  }
  return out;
}

export function revealAllMines(tableData: CellCode[][]): CellCode[][] {
  return tableData.map((row) =>
    row.map((cell) => {
      if (cell === CODE.MINE || cell === CODE.FLAG_MINE) {
        return CODE.MINE;
      }
      if (cell === CODE.FLAG) {
        return CODE.NORMAL;
      }
      return cell;
    })
  );
}

export const MINE_PRESETS = [
  { id: 'easy', label: '초급 5×5', row: 5, col: 5, mine: 5 },
  { id: 'medium', label: '중급 10×10', row: 10, col: 10, mine: 15 },
  { id: 'hard', label: '고급 15×15', row: 15, col: 15, mine: 35 },
] as const;

export function countFlags(tableData: CellCode[][]): number {
  let n = 0;
  for (const row of tableData) {
    for (const cell of row) {
      if (cell === CODE.FLAG || cell === CODE.FLAG_MINE) {
        n += 1;
      }
    }
  }
  return n;
}

function countAdjacentMines(tableData: CellCode[][], row: number, col: number): number {
  let around: CellCode[] = [];
  if (tableData[row - 1]) {
    around = around.concat(
      tableData[row - 1][col - 1],
      tableData[row - 1][col],
      tableData[row - 1][col + 1]
    );
  }
  around = around.concat(tableData[row][col - 1], tableData[row][col + 1]);
  if (tableData[row + 1]) {
    around = around.concat(
      tableData[row + 1][col - 1],
      tableData[row + 1][col],
      tableData[row + 1][col + 1]
    );
  }
  return around.filter((v) => v === CODE.MINE || v === CODE.FLAG_MINE).length;
}

function copyBoard(tableData: CellCode[][]): CellCode[][] {
  return tableData.map((row) => [...row]);
}

export function openCellOnBoard(
  tableData: CellCode[][],
  row: number,
  col: number
): { board: CellCode[][]; openedCells: number; hitMine: boolean } {
  const board = copyBoard(tableData);
  const target = board[row][col];
  if (target === CODE.MINE || target === CODE.FLAG_MINE) {
    board[row][col] = CODE.CLICKED_MINE;
    return { board, openedCells: 0, hitMine: true };
  }
  if (target === CODE.FLAG) {
    return { board, openedCells: 0, hitMine: false };
  }
  const checked = new Set<string>();

  const checkAround = (r: number, c: number) => {
    const key = `${r}/${c}`;
    if (checked.has(key)) {
      return;
    }
    checked.add(key);

    const count = countAdjacentMines(board, r, c);
    board[r][c] = count;

    if (count !== 0) {
      return;
    }

    const neighbors: [number, number][] = [
      [r - 1, c - 1],
      [r - 1, c],
      [r - 1, c + 1],
      [r, c - 1],
      [r, c + 1],
      [r + 1, c - 1],
      [r + 1, c],
      [r + 1, c + 1],
    ];

    for (const [nr, nc] of neighbors) {
      if (nr < 0 || nr >= board.length || nc < 0 || nc >= board[0].length) {
        continue;
      }
      if (checked.has(`${nr}/${nc}`)) {
        continue;
      }
      const cell = board[nr][nc];
      if (cell === CODE.FLAG || cell === CODE.FLAG_MINE) {
        continue;
      }
      if (cell >= 0) {
        continue;
      }
      if (cell === CODE.NORMAL || cell === CODE.MINE) {
        checkAround(nr, nc);
      }
    }
  };

  checkAround(row, col);
  return { board, openedCells: checked.size, hitMine: false };
}

export function toggleFlagOnBoard(
  tableData: CellCode[][],
  row: number,
  col: number
): CellCode[][] {
  const board = copyBoard(tableData);
  const cell = board[row][col];
  if (cell === CODE.NORMAL) {
    board[row][col] = CODE.FLAG;
  } else if (cell === CODE.MINE) {
    board[row][col] = CODE.FLAG_MINE;
  } else if (cell === CODE.FLAG) {
    board[row][col] = CODE.NORMAL;
  } else if (cell === CODE.FLAG_MINE) {
    board[row][col] = CODE.MINE;
  }
  return board;
}

export function isWin(
  openedCount: number,
  row: number,
  col: number,
  mine: number
): boolean {
  return openedCount === row * col - mine;
}