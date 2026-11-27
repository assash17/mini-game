import Matter from 'matter-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cpuPreviewDelayMs,
  cpuThinkDelayMs,
  planCpuShot,
  type LivePiece,
} from './logic/ai';
import { isValidShot, pointerDragToAim, velocityFromShot } from './logic/aim';
import { createInitialPieces, type SpawnPiece } from './logic/formation';
import { checkWinner, isInsideBoard, otherSide, resolveTurnLimit } from './logic/rules';
import type { AimPreview, Difficulty, Phase, PieceState, Side, Winner } from './logic/types';
import { getPieceRadius } from './logic/pieceSpec';
import { applyShot, createPieceBody, wakeBody } from './physics/bodies';
import {
  MAX_TURNS,
  SIM_MAX_FRAMES,
  WORLD_W,
} from './physics/config';
import { DEFAULT_TUNING } from './physics/tuning';
import {
  allBodiesAtRest,
  createPhysicsWorld,
  removeBody,
  stepPhysics,
  type PhysicsWorld,
} from './physics/world';
import {
  clientToWorld,
  fitCanvas,
  renderFrame,
  type DrawPiece,
} from './render/draw';

type DragState = {
  pieceId: string;
};

function syncDrawPieces(
  pieces: PieceState[],
  bodyByPiece: Map<string, Matter.Body>
): DrawPiece[] {
  return pieces
    .filter((p) => p.alive)
    .map((p) => {
      const body = bodyByPiece.get(p.id);
      return {
        ...p,
        x: body?.position.x ?? 0,
        y: body?.position.y ?? 0,
        angle: body?.angle ?? 0,
      };
    });
}

function livePieces(pieces: PieceState[], bodyByPiece: Map<string, Matter.Body>): LivePiece[] {
  return syncDrawPieces(pieces, bodyByPiece) as LivePiece[];
}

/** 화면에 보이는 장기판 최대 너비 (이전 680px의 0.8배) */
const CANVAS_MAX_CSS_WIDTH = Math.round(680 * 0.8);

type JanggiFlickOptions = {
  onHanWin?: () => void;
};

export function useJanggiFlickGame(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  difficulty: Difficulty,
  options?: JanggiFlickOptions
) {
  const onHanWinRef = useRef(options?.onHanWin);
  onHanWinRef.current = options?.onHanWin;
  const [phase, setPhase] = useState<Phase>('Aiming');
  const [turn, setTurn] = useState<Side>('han');
  const [turnsPlayed, setTurnsPlayed] = useState(0);
  const [winner, setWinner] = useState<Winner>(null);
  const [hanCount, setHanCount] = useState(16);
  const [choCount, setChoCount] = useState(16);

  const piecesRef = useRef<PieceState[]>([]);
  const bodyByPieceRef = useRef<Map<string, Matter.Body>>(new Map());
  const worldRef = useRef<PhysicsWorld | null>(null);
  const aimRef = useRef<AimPreview>(null);
  const previewRef = useRef<AimPreview>(null);
  const dragRef = useRef<DragState | null>(null);
  const rafRef = useRef<number>(0);
  const phaseRef = useRef<Phase>('Aiming');
  const turnRef = useRef<Side>('han');
  const winnerRef = useRef<Winner>(null);
  const cpuTimersRef = useRef<number[]>([]);
  const turnsPlayedRef = useRef(0);
  const difficultyRef = useRef<Difficulty>(difficulty);
  const shooterSideRef = useRef<Side>('han');
  const simFrameRef = useRef(0);
  const restFrameRef = useRef(0);
  const awaitingRestRef = useRef(false);
  const loopRef = useRef<() => void>(() => {});
  const tuningRef = useRef(DEFAULT_TUNING);

  const refreshCounts = useCallback((pieces: PieceState[]) => {
    setHanCount(pieces.filter((p) => p.alive && p.side === 'han').length);
    setChoCount(pieces.filter((p) => p.alive && p.side === 'cho').length);
  }, []);

  const clearCpuTimers = useCallback(() => {
    for (const id of cpuTimersRef.current) {
      window.clearTimeout(id);
    }
    cpuTimersRef.current = [];
  }, []);

  const teardownWorld = useCallback(() => {
    if (worldRef.current) {
      Matter.Engine.clear(worldRef.current.engine);
      worldRef.current = null;
    }
    bodyByPieceRef.current.clear();
  }, []);

  const fireShot = useCallback((pieceId: string, power: number, angle: number) => {
    const piece = piecesRef.current.find((p) => p.id === pieceId);
    const body = bodyByPieceRef.current.get(pieceId);
    if (!body || !piece?.alive) {
      if (phaseRef.current === 'CpuThinking') {
        setPhase('Aiming');
        phaseRef.current = 'Aiming';
        setTurn('han');
        turnRef.current = 'han';
      }
      return;
    }
    shooterSideRef.current = piece.side;
    for (const b of worldRef.current?.runnerBodies ?? []) {
      wakeBody(b);
    }
    const vel = velocityFromShot(power, angle, tuningRef.current);
    applyShot(body, vel.x, vel.y);
    aimRef.current = null;
    previewRef.current = null;
    dragRef.current = null;
    simFrameRef.current = 0;
    restFrameRef.current = 0;
    awaitingRestRef.current = true;
    setPhase('Simulating');
    phaseRef.current = 'Simulating';
    turnsPlayedRef.current += 1;
    setTurnsPlayed(turnsPlayedRef.current);
  }, []);

  const beginCpuTurn = useCallback(() => {
    clearCpuTimers();
    setPhase('CpuThinking');
    phaseRef.current = 'CpuThinking';
    previewRef.current = null;

    const t1 = window.setTimeout(() => {
      const allies = livePieces(
        piecesRef.current,
        bodyByPieceRef.current
      ).filter((p) => p.side === 'cho');
      const enemies = livePieces(
        piecesRef.current,
        bodyByPieceRef.current
      ).filter((p) => p.side === 'han');
      const shot = planCpuShot(
        difficulty,
        allies,
        enemies,
        tuningRef.current
      );
      if (!shot) {
        setPhase('GameOver');
        phaseRef.current = 'GameOver';
        setWinner('draw');
        winnerRef.current = 'draw';
        return;
      }
      previewRef.current = {
        pieceId: shot.pieceId,
        power: shot.power,
        angle: shot.angle,
      };

      const t2 = window.setTimeout(() => {
        fireShot(shot.pieceId, shot.power, shot.angle);
      }, cpuPreviewDelayMs(difficulty));
      cpuTimersRef.current.push(t2);
    }, cpuThinkDelayMs(difficulty));
    cpuTimersRef.current.push(t1);
  }, [clearCpuTimers, difficulty, fireShot]);

  const endSimulation = useCallback(() => {
    const pieces = piecesRef.current;
    let w = checkWinner(pieces);
    if (!w) {
      w = resolveTurnLimit(pieces, turnsPlayedRef.current, MAX_TURNS);
    }
    if (w) {
      clearCpuTimers();
      setWinner(w);
      winnerRef.current = w;
      if (w === 'han') {
        onHanWinRef.current?.();
      }
      setPhase('GameOver');
      phaseRef.current = 'GameOver';
      return;
    }

    awaitingRestRef.current = false;
    restFrameRef.current = 0;
    simFrameRef.current = 0;

    const next = otherSide(shooterSideRef.current);
    setTurn(next);
    turnRef.current = next;
    setPhase('Aiming');
    phaseRef.current = 'Aiming';

    if (next === 'cho') {
      beginCpuTurn();
    }
  }, [beginCpuTurn, clearCpuTimers]);

  const removeOutOfBoard = useCallback(() => {
    const pieces = piecesRef.current;
    const world = worldRef.current;
    if (!world) {
      return false;
    }
    let changed = false;
    for (const piece of pieces) {
      if (!piece.alive) {
        continue;
      }
      const body = bodyByPieceRef.current.get(piece.id);
      if (!body) {
        continue;
      }
      const { x, y } = body.position;
      if (!isInsideBoard(x, y)) {
        piece.alive = false;
        removeBody(world, body);
        bodyByPieceRef.current.delete(piece.id);
        changed = true;
      }
    }
    if (changed) {
      refreshCounts(pieces);
    }
    return changed;
  }, [refreshCounts]);

  const resetGame = useCallback(() => {
    clearCpuTimers();
    teardownWorld();
    aimRef.current = null;
    previewRef.current = null;
    dragRef.current = null;

    const spawns: SpawnPiece[] = createInitialPieces();
    const bodies = spawns.map((p) =>
      createPieceBody(p.x, p.y, p.id, p.kind, tuningRef.current)
    );
    const bodyMap = new Map<string, Matter.Body>();
    spawns.forEach((p, i) => {
      p.bodyId = bodies[i].id;
      bodyMap.set(p.id, bodies[i]);
    });

    piecesRef.current = spawns.map(({ x, y, ...rest }) => {
      void x;
      void y;
      return rest;
    });
    bodyByPieceRef.current = bodyMap;
    worldRef.current = createPhysicsWorld(bodies);

    setPhase('Aiming');
    phaseRef.current = 'Aiming';
    setTurn('han');
    turnRef.current = 'han';
    turnsPlayedRef.current = 0;
    setTurnsPlayed(0);
    setWinner(null);
    winnerRef.current = null;
    shooterSideRef.current = 'han';
    awaitingRestRef.current = false;
    simFrameRef.current = 0;
    restFrameRef.current = 0;
    refreshCounts(piecesRef.current);
  }, [clearCpuTimers, refreshCounts, teardownWorld]);

  const findOwnPieceAt = useCallback(
    (x: number, y: number, side: Side): string | null => {
      const pieces = livePieces(piecesRef.current, bodyByPieceRef.current).filter(
        (p) => p.side === side
      );
      for (const p of pieces) {
        if (Math.hypot(p.x - x, p.y - y) <= getPieceRadius(p.kind) * 1.12) {
          return p.id;
        }
      }
      return null;
    },
    []
  );

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    const scale = canvas.width / WORLD_W;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    renderFrame(ctx, {
      pieces: syncDrawPieces(piecesRef.current, bodyByPieceRef.current),
      aim: aimRef.current,
      previewShot: previewRef.current,
      tuning: tuningRef.current,
      winner: winnerRef.current,
    });
  }, [canvasRef]);

  const loop = useCallback(() => {
    const world = worldRef.current;
    if (world && phaseRef.current === 'Simulating' && awaitingRestRef.current) {
      stepPhysics(world, tuningRef.current);
      removeOutOfBoard();
      simFrameRef.current += 1;

      const w = checkWinner(piecesRef.current);
      if (w) {
        awaitingRestRef.current = false;
        clearCpuTimers();
        setWinner(w);
        winnerRef.current = w;
        setPhase('GameOver');
        phaseRef.current = 'GameOver';
      } else {
        const bodies = world.runnerBodies;
        const atRest = allBodiesAtRest(bodies, tuningRef.current);
        if (atRest) {
          restFrameRef.current += 1;
        } else {
          restFrameRef.current = 0;
        }
        const restNeed = tuningRef.current.restFramesRequired;
        const settled =
          (atRest && restFrameRef.current >= restNeed) ||
          simFrameRef.current >= SIM_MAX_FRAMES;
        if (settled) {
          endSimulation();
        }
      }
    }
    paint();
    rafRef.current = requestAnimationFrame(loop);
  }, [clearCpuTimers, endSimulation, paint, removeOutOfBoard]);

  loopRef.current = loop;

  useEffect(() => {
    resetGame();
    const tick = () => {
      loopRef.current();
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearCpuTimers();
      teardownWorld();
    };
  }, [clearCpuTimers, resetGame, teardownWorld]);

  useEffect(() => {
    if (difficultyRef.current === difficulty) {
      return;
    }
    difficultyRef.current = difficulty;
    resetGame();
  }, [difficulty, resetGame]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (phaseRef.current !== 'Aiming' || turnRef.current !== 'han' || winnerRef.current) {
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const { x, y } = clientToWorld(canvas, e.clientX, e.clientY);
      const id = findOwnPieceAt(x, y, 'han');
      if (!id) {
        return;
      }
      canvas.setPointerCapture(e.pointerId);
      dragRef.current = { pieceId: id };
      aimRef.current = { pieceId: id, power: 0, angle: -Math.PI / 2 };
    },
    [canvasRef, findOwnPieceAt]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = dragRef.current;
      if (!drag || phaseRef.current !== 'Aiming') {
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const body = bodyByPieceRef.current.get(drag.pieceId);
      if (!body) {
        return;
      }
      const { x: px, y: py } = clientToWorld(canvas, e.clientX, e.clientY);
      const { power, angle } = pointerDragToAim(
        body.position.x,
        body.position.y,
        px,
        py,
        'han',
        tuningRef.current
      );
      aimRef.current = { pieceId: drag.pieceId, power, angle };
    },
    [canvasRef]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (canvas?.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      const drag = dragRef.current;
      if (!drag || phaseRef.current !== 'Aiming') {
        dragRef.current = null;
        return;
      }
      const body = bodyByPieceRef.current.get(drag.pieceId);
      if (!canvas || !body) {
        dragRef.current = null;
        aimRef.current = null;
        return;
      }
      const { x: px, y: py } = clientToWorld(canvas, e.clientX, e.clientY);
      const { power, angle } = pointerDragToAim(
        body.position.x,
        body.position.y,
        px,
        py,
        'han',
        tuningRef.current
      );
      dragRef.current = null;
      aimRef.current = null;
      if (!isValidShot(power, tuningRef.current)) {
        return;
      }
      fireShot(drag.pieceId, power, angle);
    },
    [canvasRef, fireShot]
  );

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    fitCanvas(canvas, CANVAS_MAX_CSS_WIDTH);
    paint();
  }, [canvasRef, paint]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  return {
    phase,
    turn,
    turnsPlayed,
    winner,
    hanCount,
    choCount,
    maxTurns: MAX_TURNS,
    resetGame,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}