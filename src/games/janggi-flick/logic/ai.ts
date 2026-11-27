import {
  BOARD_BOTTOM,
  BOARD_LEFT,
  BOARD_RIGHT,
  BOARD_TOP,
} from '../physics/config';
import type { JanggiFlickTuning } from '../physics/tuning';
import type { Difficulty, PieceState, ShotPlan } from './types';

export type LivePiece = PieceState & { x: number; y: number };

const TIER = {
  practice: {
    sweep: 16,
    aimDeg: 0.55,
    powerMin: 0.35,
    thinkMs: 120,
    previewMs: 80,
    pushBlend: 0.82,
    microRefine: 4,
  },
  easy: {
    sweep: 30,
    aimDeg: 0.32,
    powerMin: 0.55,
    thinkMs: 95,
    previewMs: 65,
    pushBlend: 0.68,
    microRefine: 8,
  },
  medium: {
    sweep: 72,
    aimDeg: 0.056,
    powerMin: 1,
    thinkMs: 50,
    previewMs: 35,
    pushBlend: 0.4,
    microRefine: 16,
  },
  hard: {
    sweep: 96,
    aimDeg: 0.02,
    powerMin: 1,
    thinkMs: 30,
    previewMs: 22,
    pushBlend: 0.28,
    microRefine: 24,
  },
} as const;

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function angleBetween(from: LivePiece, to: LivePiece): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

function pickBestAttackerForTarget(
  allies: LivePiece[],
  target: LivePiece
): LivePiece {
  let best = allies[0];
  let bestD = Infinity;
  for (const a of allies) {
    const d = Math.hypot(target.x - a.x, target.y - a.y);
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return best;
}

function distToNearestBoardEdge(x: number, y: number): number {
  return Math.min(
    x - BOARD_LEFT,
    BOARD_RIGHT - x,
    y - BOARD_TOP,
    BOARD_BOTTOM - y
  );
}

function nearestEdgePushAngle(target: LivePiece): number {
  const candidates = [
    { x: BOARD_LEFT, y: target.y },
    { x: BOARD_RIGHT, y: target.y },
    { x: target.x, y: BOARD_TOP },
    { x: target.x, y: BOARD_BOTTOM },
  ];
  let best = candidates[0];
  let bestD = Infinity;
  for (const p of candidates) {
    const d = Math.hypot(p.x - target.x, p.y - target.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return Math.atan2(best.y - target.y, best.x - target.x);
}

function blendAngles(a: number, b: number, weightOnA: number): number {
  const x =
    Math.cos(a) * weightOnA + Math.cos(b) * (1 - weightOnA);
  const y =
    Math.sin(a) * weightOnA + Math.sin(b) * (1 - weightOnA);
  return Math.atan2(y, x);
}

function powerForDistance(
  dist: number,
  tier: (typeof TIER)[Difficulty],
  maxPower: number
): number {
  const need = 0.58 + dist / 105;
  return Math.min(maxPower, Math.max(tier.powerMin * maxPower, need * 1.15));
}

function angularError(difficulty: Difficulty): number {
  const deg = TIER[difficulty].aimDeg;
  return randomBetween(-deg, deg) * (Math.PI / 180);
}

export function cpuThinkDelayMs(difficulty: Difficulty): number {
  return TIER[difficulty].thinkMs;
}

export function cpuPreviewDelayMs(difficulty: Difficulty): number {
  return TIER[difficulty].previewMs;
}

function angleSweep(
  attacker: LivePiece,
  enemies: LivePiece[],
  steps: number,
  biasTarget?: LivePiece
): number {
  let bestAngle = angleBetween(attacker, biasTarget ?? enemies[0]);
  let bestScore = -Infinity;
  for (let i = 0; i < steps; i += 1) {
    const a = (Math.PI * 2 * i) / steps;
    let score = 0;
    for (const e of enemies) {
      const ea = angleBetween(attacker, e);
      const diff = Math.abs(Math.atan2(Math.sin(ea - a), Math.cos(ea - a)));
      const dist = Math.hypot(e.x - attacker.x, e.y - attacker.y);
      const edge = distToNearestBoardEdge(e.x, e.y);
      const pushA = nearestEdgePushAngle(e);
      const align = Math.abs(
        Math.atan2(Math.sin(pushA - a), Math.cos(pushA - a))
      );
      score +=
        Math.max(0, 1.65 - diff) * (1850 / (dist + 24)) +
        320 / (edge + 10) +
        Math.max(0, 1 - align) * 3.4;
    }
    if (biasTarget) {
      const bt = angleBetween(attacker, biasTarget);
      const bd = Math.abs(Math.atan2(Math.sin(bt - a), Math.cos(bt - a)));
      score += Math.max(0, 1.45 - bd) * 3.2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestAngle = a;
    }
  }
  return bestAngle;
}

function refineAngle(
  attacker: LivePiece,
  enemies: LivePiece[],
  target: LivePiece,
  baseAngle: number,
  steps: number
): number {
  const span = (5 * Math.PI) / 180;
  let best = baseAngle;
  let bestScore = -Infinity;
  for (let i = 0; i < steps; i += 1) {
    const t = steps <= 1 ? 0 : (i / (steps - 1)) * 2 - 1;
    const a = baseAngle + span * t;
    let score = 0;
    const dist = Math.hypot(target.x - attacker.x, target.y - attacker.y);
    const ea = angleBetween(attacker, target);
    const diff = Math.abs(Math.atan2(Math.sin(ea - a), Math.cos(ea - a)));
    const edge = distToNearestBoardEdge(target.x, target.y);
    const pushA = nearestEdgePushAngle(target);
    const align = Math.abs(
      Math.atan2(Math.sin(pushA - a), Math.cos(pushA - a))
    );
    score +=
      Math.max(0, 1.7 - diff) * (2000 / (dist + 18)) +
      400 / (edge + 8) +
      Math.max(0, 1 - align) * 4.2;
    for (const e of enemies) {
      if (e.id === target.id) {
        continue;
      }
      const ed = Math.hypot(e.x - attacker.x, e.y - attacker.y);
      const ee = angleBetween(attacker, e);
      const ediff = Math.abs(Math.atan2(Math.sin(ee - a), Math.cos(ee - a)));
      score += Math.max(0, 1.1 - ediff) * (420 / (ed + 40));
    }
    if (score > bestScore) {
      bestScore = score;
      best = a;
    }
  }
  return best;
}

function pickBestPair(
  allies: LivePiece[],
  enemies: LivePiece[]
): { attacker: LivePiece; target: LivePiece } {
  let bestAttacker = allies[0];
  let bestTarget = enemies[0];
  let bestScore = -Infinity;
  for (const e of enemies) {
    const a = pickBestAttackerForTarget(allies, e);
    const dist = Math.hypot(e.x - a.x, e.y - a.y);
    const edge = distToNearestBoardEdge(e.x, e.y);
    const pushA = nearestEdgePushAngle(e);
    const shotA = angleBetween(a, e);
    const align = Math.abs(
      Math.atan2(Math.sin(pushA - shotA), Math.cos(pushA - shotA))
    );
    const score =
      520 / (edge + 8) +
      1550 / (dist + 22) +
      Math.max(0, 1 - align) * 7.5;
    if (score > bestScore) {
      bestScore = score;
      bestAttacker = a;
      bestTarget = e;
    }
  }
  return { attacker: bestAttacker, target: bestTarget };
}

export function planCpuShot(
  difficulty: Difficulty,
  allies: LivePiece[],
  enemies: LivePiece[],
  tuning: JanggiFlickTuning
): ShotPlan | null {
  if (allies.length === 0 || enemies.length === 0) {
    return null;
  }

  const tier = TIER[difficulty];
  const { attacker, target } = pickBestPair(allies, enemies);

  let angle = angleSweep(attacker, enemies, tier.sweep, target);
  const direct = angleBetween(attacker, target);
  const push = nearestEdgePushAngle(target);
  angle = blendAngles(angle, blendAngles(direct, push, 0.42), tier.pushBlend);
  angle = refineAngle(attacker, enemies, target, angle, tier.microRefine);
  if (tier.aimDeg > 0) {
    angle += angularError(difficulty);
  }

  const dist = Math.hypot(target.x - attacker.x, target.y - attacker.y);
  const power = Math.max(
    tuning.minPower,
    powerForDistance(dist, tier, tuning.maxPower)
  );

  return {
    pieceId: attacker.id,
    power: Math.min(tuning.maxPower, power),
    angle,
  };
}