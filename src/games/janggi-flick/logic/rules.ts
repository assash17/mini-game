import {
  BOARD_BOTTOM,
  BOARD_LEFT,
  BOARD_RIGHT,
  BOARD_TOP,
} from '../physics/config';
import { getMaxPieceRadius } from './pieceSpec';

import type { PieceState, Side, Winner } from './types';

/** 중심이 이 여유까지 나가도 생존 (알이 판에 걸친 상태 허용) */
export const FALL_MARGIN = getMaxPieceRadius() * 1.15;

export function isInsideBoard(x: number, y: number): boolean {
  return (
    x >= BOARD_LEFT - FALL_MARGIN &&
    x <= BOARD_RIGHT + FALL_MARGIN &&
    y >= BOARD_TOP - FALL_MARGIN &&
    y <= BOARD_BOTTOM + FALL_MARGIN
  );
}

export const fallBounds = {
  left: BOARD_LEFT - FALL_MARGIN,
  right: BOARD_RIGHT + FALL_MARGIN,
  top: BOARD_TOP - FALL_MARGIN,
  bottom: BOARD_BOTTOM + FALL_MARGIN,
  width: BOARD_RIGHT - BOARD_LEFT + FALL_MARGIN * 2,
  height: BOARD_BOTTOM - BOARD_TOP + FALL_MARGIN * 2,
} as const;

export function countAliveBySide(pieces: PieceState[], side: Side): number {
  return pieces.filter((p) => p.alive && p.side === side).length;
}

export function checkWinner(pieces: PieceState[]): Winner {
  const han = countAliveBySide(pieces, 'han');
  const cho = countAliveBySide(pieces, 'cho');
  if (cho === 0 && han > 0) {
    return 'han';
  }
  if (han === 0 && cho > 0) {
    return 'cho';
  }
  if (han === 0 && cho === 0) {
    return 'draw';
  }
  return null;
}

export function resolveTurnLimit(
  pieces: PieceState[],
  turnsPlayed: number,
  maxTurns: number
): Winner {
  if (turnsPlayed < maxTurns) {
    return null;
  }
  const han = countAliveBySide(pieces, 'han');
  const cho = countAliveBySide(pieces, 'cho');
  if (han > cho) {
    return 'han';
  }
  if (cho > han) {
    return 'cho';
  }
  return 'draw';
}

export function otherSide(side: Side): Side {
  return side === 'han' ? 'cho' : 'han';
}