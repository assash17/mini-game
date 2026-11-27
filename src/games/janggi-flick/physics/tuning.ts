import {
  ARROW_MAX_LEN,
  MAX_POWER,
  MAX_PULL,
  MAX_SPEED,
  MIN_POWER,
  MIN_SHOT_SPEED,
  PIECE_FRICTION,
  PIECE_FRICTION_AIR,
  PIECE_FRICTION_STATIC,
  PIECE_RESTITUTION,
  REST_ANGULAR,
  REST_FRAMES_REQUIRED,
  REST_SPEED,
} from './config';

/** Matter / 발사 관련 게임 설정 */
export type JanggiFlickTuning = {
  maxPull: number;
  maxPower: number;
  maxSpeed: number;
  minShotSpeed: number;
  minPower: number;
  arrowMaxLen: number;
  pieceFriction: number;
  pieceFrictionStatic: number;
  pieceFrictionAir: number;
  pieceRestitution: number;
  velocityCapMul: number;
  restSpeed: number;
  restAngular: number;
  restFramesRequired: number;
};

export const DEFAULT_TUNING: JanggiFlickTuning = {
  maxPull: MAX_PULL,
  maxPower: MAX_POWER,
  maxSpeed: MAX_SPEED,
  minShotSpeed: MIN_SHOT_SPEED,
  minPower: MIN_POWER,
  arrowMaxLen: ARROW_MAX_LEN,
  pieceFriction: PIECE_FRICTION,
  pieceFrictionStatic: PIECE_FRICTION_STATIC,
  pieceFrictionAir: PIECE_FRICTION_AIR,
  pieceRestitution: PIECE_RESTITUTION,
  velocityCapMul: 1.3,
  restSpeed: REST_SPEED,
  restAngular: REST_ANGULAR,
  restFramesRequired: REST_FRAMES_REQUIRED,
};

export function maxShotSpeed(tuning: JanggiFlickTuning): number {
  return tuning.maxSpeed * tuning.maxPower;
}

export function velocityCap(tuning: JanggiFlickTuning): number {
  return Math.round(maxShotSpeed(tuning) * tuning.velocityCapMul);
}