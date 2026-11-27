import Matter from 'matter-js';
import { PIECE_SIDES, getPieceDensity, getPieceRadius } from '../logic/pieceSpec';
import type { PieceKind } from '../logic/types';
import type { JanggiFlickTuning } from './tuning';

function bodyOptionsFrom(tuning: JanggiFlickTuning) {
  return {
    friction: tuning.pieceFriction,
    frictionStatic: tuning.pieceFrictionStatic,
    frictionAir: tuning.pieceFrictionAir,
    restitution: tuning.pieceRestitution,
    slop: 0.003,
  };
}

export function createPieceBody(
  x: number,
  y: number,
  pieceId: string,
  kind: PieceKind,
  tuning: JanggiFlickTuning
): Matter.Body {
  const radius = getPieceRadius(kind);
  const density = getPieceDensity(kind);
  return Matter.Bodies.polygon(x, y, PIECE_SIDES, radius, {
    ...bodyOptionsFrom(tuning),
    label: pieceId,
    density,
  });
}

export function applyShot(body: Matter.Body, vx: number, vy: number) {
  Matter.Body.setVelocity(body, { x: vx, y: vy });
  Matter.Body.setAngularVelocity(body, 0);
  Matter.Sleeping.set(body, false);
}

export function isBodyAtRest(body: Matter.Body, speedEps: number, angEps: number): boolean {
  if (body.isSleeping) {
    return true;
  }
  const speed =
    typeof body.speed === 'number'
      ? body.speed
      : Math.hypot(body.velocity.x, body.velocity.y);
  return speed < speedEps && Math.abs(body.angularVelocity) < angEps;
}

export function wakeBody(body: Matter.Body) {
  Matter.Sleeping.set(body, false);
}