import Matter from 'matter-js';
import {
  REST_ANGULAR,
  REST_SPEED,
  TABLE_ANGULAR_DRAG,
  TABLE_DRAG_FAST,
  TABLE_DRAG_FAST_MIN_SPEED,
  TABLE_DRAG_MID,
  TABLE_DRAG_MID_MIN_SPEED,
  TABLE_DRAG_SLOW,
  TABLE_DRAG_SLOW_MUL,
  TABLE_DRAG_SPEED_BREAK,
  VELOCITY_CAP,
} from './config';
import { isBodyAtRest } from './bodies';
import { resolveOverlappingBodies } from './overlap';
import type { JanggiFlickTuning } from './tuning';
import { velocityCap } from './tuning';

const PHYSICS_SUB_STEPS = 4;

export type PhysicsWorld = {
  engine: Matter.Engine;
  runnerBodies: Matter.Body[];
};

export function createPhysicsWorld(bodies: Matter.Body[]): PhysicsWorld {
  const engine = Matter.Engine.create({
    gravity: { x: 0, y: 0 },
    enableSleeping: false,
    positionIterations: 18,
    velocityIterations: 16,
    constraintIterations: 4,
  });
  Matter.World.add(engine.world, bodies);
  return { engine, runnerBodies: bodies };
}

/** 충돌만 있는 월드에서 목판 마찰을 흉내 내는 감쇠 */
export function applyTableSurfaceDrag(bodies: Matter.Body[]) {
  for (const body of bodies) {
    const { x, y } = body.velocity;
    const speed = Math.hypot(x, y);
    if (speed > 1e-5) {
      let mul = TABLE_DRAG_SLOW;
      if (speed >= TABLE_DRAG_FAST_MIN_SPEED) {
        mul = TABLE_DRAG_FAST;
      } else if (speed >= TABLE_DRAG_MID_MIN_SPEED) {
        mul = TABLE_DRAG_MID;
      } else if (speed < TABLE_DRAG_SPEED_BREAK) {
        mul *= TABLE_DRAG_SLOW_MUL;
      }
      Matter.Body.setVelocity(body, { x: x * mul, y: y * mul });
    }
    const av = body.angularVelocity;
    if (Math.abs(av) > 1e-5) {
      Matter.Body.setAngularVelocity(body, av * TABLE_ANGULAR_DRAG);
    }
  }
}

export function clampBodySpeeds(bodies: Matter.Body[], cap = VELOCITY_CAP) {
  for (const body of bodies) {
    const { x, y } = body.velocity;
    const speed = Math.hypot(x, y);
    if (speed > cap) {
      const k = cap / speed;
      Matter.Body.setVelocity(body, { x: x * k, y: y * k });
    }
  }
}

export function stepPhysics(
  world: PhysicsWorld,
  tuning?: JanggiFlickTuning,
  delta = 1000 / 60
) {
  const subDelta = delta / PHYSICS_SUB_STEPS;
  const bodies = world.runnerBodies;
  for (let step = 0; step < PHYSICS_SUB_STEPS; step += 1) {
    Matter.Engine.update(world.engine, subDelta);
    resolveOverlappingBodies(bodies);
  }
  applyTableSurfaceDrag(bodies);
  const cap = tuning ? velocityCap(tuning) : VELOCITY_CAP;
  clampBodySpeeds(world.runnerBodies, cap);
}

export function allBodiesAtRest(
  bodies: Matter.Body[],
  tuning?: JanggiFlickTuning
): boolean {
  if (bodies.length === 0) {
    return true;
  }
  const speedEps = tuning?.restSpeed ?? REST_SPEED;
  const angEps = tuning?.restAngular ?? REST_ANGULAR;
  return bodies.every((b) => isBodyAtRest(b, speedEps, angEps));
}

export function removeBody(world: PhysicsWorld, body: Matter.Body) {
  Matter.World.remove(world.engine.world, body);
  world.runnerBodies = world.runnerBodies.filter((b) => b.id !== body.id);
}