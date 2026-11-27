import { PIECE_DENSITY, PIECE_R } from '../physics/config';
import type { PieceKind } from './types';

/**
 * 실제 알 크기(반지름)·질량 비율 (졸 기준 1.0).
 * 반지름: 대략 (실측 반경 cm) / 졸 반경 1.425cm
 * 밀도: 질량비 / 반지름비² (유사한 목재 부피에 따른 무게)
 */
export const PIECE_SPEC: Record<
  PieceKind,
  { radiusMul: number; densityMul: number; nameKo: string }
> = {
  soldier: { radiusMul: 1.0, densityMul: 1.0, nameKo: '졸' },
  guard: { radiusMul: 1.05, densityMul: 1.27, nameKo: '사' },
  horse: { radiusMul: 1.09, densityMul: 1.39, nameKo: '마' },
  elephant: { radiusMul: 1.11, densityMul: 1.42, nameKo: '상' },
  cannon: { radiusMul: 1.16, densityMul: 1.48, nameKo: '포' },
  chariot: { radiusMul: 1.19, densityMul: 1.54, nameKo: '차' },
  general: { radiusMul: 1.26, densityMul: 1.88, nameKo: '장' },
};

/** 정팔각형 */
export const PIECE_SIDES = 8;

export function getPieceRadius(kind: PieceKind): number {
  return PIECE_R * PIECE_SPEC[kind].radiusMul;
}

export function getPieceDensity(kind: PieceKind): number {
  return PIECE_DENSITY * PIECE_SPEC[kind].densityMul;
}

/** 낙하 여유 등에 사용할 최대 알 크기 */
export function getMaxPieceRadius(): number {
  let max = PIECE_R;
  for (const spec of Object.values(PIECE_SPEC)) {
    max = Math.max(max, PIECE_R * spec.radiusMul);
  }
  return max;
}
