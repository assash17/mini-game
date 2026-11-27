import type { JanggiFlickTuning } from '../physics/tuning';
import { maxShotSpeed } from '../physics/tuning';
import type { Side } from './types';

export type AimState = {
  active: boolean;
  power: number;
  angle: number;
};

const BASE_ANGLE: Record<Side, number> = {
  han: -Math.PI / 2,
  cho: Math.PI / 2,
};

const AIM_DIR_EPS = 4;

/**
 * 알 중심 ↔ 현재 마우스 위치만 사용 (클릭 시작점 무관).
 * 당김 벡터(piece→포인터)의 정반대 = 화살표·발사 방향.
 * 파워 = 중심에서 마우스까지 거리.
 */
export function pointerDragToAim(
  pieceX: number,
  pieceY: number,
  pointerX: number,
  pointerY: number,
  side: Side,
  tuning: JanggiFlickTuning
): { power: number; angle: number } {
  const pullX = pointerX - pieceX;
  const pullY = pointerY - pieceY;
  const pullLen = Math.hypot(pullX, pullY);

  const power = Math.max(
    0,
    Math.min(tuning.maxPower, pullLen / tuning.maxPull)
  );

  let angle = BASE_ANGLE[side];
  if (pullLen >= AIM_DIR_EPS) {
    angle = Math.atan2(-pullY, -pullX);
  }

  return { power, angle };
}

export function isValidShot(power: number, tuning: JanggiFlickTuning): boolean {
  return power >= tuning.minPower;
}

export function velocityFromShot(
  power: number,
  angle: number,
  tuning: JanggiFlickTuning
) {
  const p = Math.max(0, Math.min(tuning.maxPower, power));
  const top = maxShotSpeed(tuning);
  const speed =
    tuning.minShotSpeed +
    (p / tuning.maxPower) * (top - tuning.minShotSpeed);
  return {
    x: Math.cos(angle) * speed,
    y: Math.sin(angle) * speed,
  };
}