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

export function makeGameBoard(row: number, col: number, mine: number): CellCode[][] {
  const candidate = Array.from({ length: row * col }, (_, i) => i);
  const mineIndices: number[] = [];
  while (candidate.length > row * col - mine) {
    const chosen = candidate.splice(Math.floor(Math.random() * candidate.length), 1)[0];
    mineIndices.push(chosen);
  }

  const data: CellCode[][] = [];
  for (let i = 0; i < row; i++) {
    data.push(Array(col).fill(CODE.NORMAL));
  }
  for (const idx of mineIndices) {
    const v = Math.floor(idx / col);
    const h = idx % col;
    data[v][h] = CODE.MINE;
  }
  return data;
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
): { board: CellCode[][]; openedCells: number } {
  const board = copyBoard(tableData);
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
  return { board, openedCells: checked.size };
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