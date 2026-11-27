import {
  BOARD_LEFT,
  BOARD_TOP,
  CELL,
  COLS,
  ROWS,
} from '../physics/config';
import type { PieceKind, PieceState, Side } from './types';

export const PIECE_LABEL: Record<PieceKind, string> = {
  general: '將',
  guard: '士',
  elephant: '象',
  horse: '馬',
  chariot: '車',
  cannon: '包',
  soldier: '卒',
};

/** 궁(육각 진형) 세로 중앙 줄, 가로 e/file(4) */
const PALACE_CENTER_COL = 4;
const CHO_PALACE_CENTER_ROW = 1;
const HAN_PALACE_CENTER_ROW = ROWS - 2;

type Placement = { col: number; row: number; kind: PieceKind };

function gridToWorld(col: number, row: number): { x: number; y: number } {
  return {
    x: BOARD_LEFT + col * CELL,
    y: BOARD_TOP + row * CELL,
  };
}

function flankBackRank(row: number): Placement[] {
  const specs: { col: number; kind: PieceKind }[] = [
    { col: 0, kind: 'chariot' },
    { col: 1, kind: 'elephant' },
    { col: 2, kind: 'horse' },
    { col: 3, kind: 'guard' },
    { col: 5, kind: 'guard' },
    { col: 6, kind: 'horse' },
    { col: 7, kind: 'elephant' },
    { col: 8, kind: 'chariot' },
  ];
  return specs.map((p) => ({ ...p, row }));
}

function buildPlacements(side: Side): Placement[] {
  if (side === 'cho') {
    return [
      ...flankBackRank(0),
      {
        col: PALACE_CENTER_COL,
        row: CHO_PALACE_CENTER_ROW,
        kind: 'general',
      },
      { col: 1, row: 2, kind: 'cannon' },
      { col: 7, row: 2, kind: 'cannon' },
      { col: 1, row: 3, kind: 'soldier' },
      { col: 3, row: 3, kind: 'soldier' },
      { col: 5, row: 3, kind: 'soldier' },
      { col: 7, row: 3, kind: 'soldier' },
    ];
  }
  return [
    ...flankBackRank(ROWS - 1),
    {
      col: PALACE_CENTER_COL,
      row: HAN_PALACE_CENTER_ROW,
      kind: 'general',
    },
    { col: 1, row: ROWS - 3, kind: 'cannon' },
    { col: 7, row: ROWS - 3, kind: 'cannon' },
    { col: 1, row: ROWS - 4, kind: 'soldier' },
    { col: 3, row: ROWS - 4, kind: 'soldier' },
    { col: 5, row: ROWS - 4, kind: 'soldier' },
    { col: 7, row: ROWS - 4, kind: 'soldier' },
  ];
}

export type SpawnPiece = PieceState & { x: number; y: number };

let idSeq = 0;

export function createInitialPieces(): SpawnPiece[] {
  idSeq = 0;
  const pieces: SpawnPiece[] = [];
  for (const side of ['cho', 'han'] as Side[]) {
    for (const p of buildPlacements(side)) {
      if (p.col < 0 || p.col >= COLS || p.row < 0 || p.row >= ROWS) {
        continue;
      }
      const { x, y } = gridToWorld(p.col, p.row);
      const id = `${side}-${p.kind}-${idSeq++}`;
      pieces.push({
        id,
        side,
        kind: p.kind,
        alive: true,
        bodyId: null,
        x,
        y,
      });
    }
  }
  return pieces;
}

export function sideDisplayName(side: Side): string {
  return side === 'han' ? '漢' : '楚';
}