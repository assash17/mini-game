import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { fitCanvasToDisplay } from '@/games/shared/canvas';
import { useKeyboard } from '@/games/shared/useKeyboard';
import { dropIntervalMs } from './logic/scoring';
import {
  COLOR_FILL,
  createTetrisState,
  gravityStep,
  hardDrop,
  moveLeft,
  moveRight,
  PIECE_COLOR,
  pieceCellsForPreview,
  rotateCW,
  softDrop,
  type PieceId,
  type TetrisState,
} from './logic/tetris';
import { drawTetris, LOGIC_H, LOGIC_W } from './render/draw';
import './tetris.css';

const MAX_CSS_W = 280;

function NextPreview({ id }: { id: PieceId }) {
  const cells = pieceCellsForPreview(id);
  const color = COLOR_FILL[PIECE_COLOR[id]];
  return (
    <CardMini cells={cells} color={color} label={id} />
  );
}

function CardMini({
  cells,
  color,
  label,
}: {
  cells: [number, number][];
  color: string;
  label: string;
}) {
  const size = 14;
  return (
    <div className="tetris-next">
      <div className="tetris-next__label">다음 ({label})</div>
      <svg width={size * 4 + 4} height={size * 4 + 4} className="tetris-next__svg">
        {cells.map(([c, r], i) => (
          <rect
            key={i}
            x={c * size + 2}
            y={r * size + 2}
            width={size - 2}
            height={size - 2}
            fill={color}
            rx={2}
          />
        ))}
      </svg>
    </div>
  );
}

function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<TetrisState>(createTetrisState());
  const [hud, setHud] = useState({
    score: 0,
    lines: 0,
    level: 1,
    next: 'T' as PieceId,
    phase: 'playing' as TetrisState['phase'],
  });
  const recordedRef = useRef(false);
  const dropAcc = useRef(0);
  const lastTs = useRef(0);

  const syncHud = useCallback((s: TetrisState) => {
    setHud({
      score: s.score,
      lines: s.lines,
      level: s.level,
      next: s.next,
      phase: s.phase,
    });
    stateRef.current = s;
  }, []);

  const reset = useCallback(() => {
    const s = createTetrisState();
    recordedRef.current = false;
    dropAcc.current = 0;
    lastTs.current = 0;
    syncHud(s);
  }, [syncHud]);

  const apply = useCallback(
    (fn: (s: TetrisState) => TetrisState) => {
      const next = fn(stateRef.current);
      syncHud(next);
      if (next.phase === 'over' && !recordedRef.current) {
        recordedRef.current = true;
        recordBestHigh('tetris', next.score);
      }
    },
    [syncHud]
  );

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = fitCanvasToDisplay(canvas, LOGIC_W, LOGIC_H, MAX_CSS_W);
    if (ctx) {
      drawTetris(ctx, stateRef.current);
    }
  }, []);

  useEffect(() => {
    reset();
  }, [reset]);

  useEffect(() => {
    let id = 0;
    const tick = (ts: number) => {
      if (!lastTs.current) {
        lastTs.current = ts;
      }
      const dt = ts - lastTs.current;
      lastTs.current = ts;
      paint();

      const s = stateRef.current;
      if (s.phase === 'playing') {
        dropAcc.current += dt;
        const interval = dropIntervalMs(s.level);
        if (dropAcc.current >= interval) {
          dropAcc.current = 0;
          apply(gravityStep);
        }
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [apply, paint, reset]);

  useKeyboard(hud.phase === 'playing', (code) => {
    switch (code) {
      case 'ArrowLeft':
        apply(moveLeft);
        break;
      case 'ArrowRight':
        apply(moveRight);
        break;
      case 'ArrowDown':
        apply(softDrop);
        break;
      case 'ArrowUp':
      case 'KeyX':
        apply(rotateCW);
        break;
      case 'Space':
        apply(hardDrop);
        break;
      default:
        break;
    }
  });

  return (
    <div className="game-panel tetris">
      <p className="game-record-line">
        점수 {hud.score} · 줄 {hud.lines} · 레벨 {hud.level}
      </p>
      <p className="game-record-line">
        ← → 이동 · ↓ 내리기 · ↑/X 회전 · Space 하드드롭
      </p>
      <div className="tetris-layout">
        <div className="game-canvas-wrap">
          <canvas ref={canvasRef} width={LOGIC_W} height={LOGIC_H} />
        </div>
        <NextPreview id={hud.next} />
      </div>
      {hud.phase === 'over' && (
        <>
          <div className="game-panel__message game-panel__message--fail game-feedback-pop">
            게임 오버 · 점수 {hud.score}
          </div>
          <button type="button" onClick={reset}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default TetrisGame;