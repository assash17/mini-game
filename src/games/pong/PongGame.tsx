import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { fitCanvasToDisplay } from '@/games/shared/canvas';
import {
  createPong,
  drawPong,
  LOGIC_H,
  LOGIC_W,
  startPong,
  stepPong,
  type PongState,
} from './logic/pong';

const MAX_CSS_W = 480;

function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(createPong());
  const keys = useRef({ up: false, down: false });
  const lastTs = useRef(0);
  const recorded = useRef(false);
  const [hud, setHud] = useState({ status: 'ready' as PongState['status'], score: 0 });

  const sync = useCallback((s: PongState) => {
    setHud({ status: s.status, score: s.playerScore });
  }, []);

  const start = useCallback(() => {
    stateRef.current = startPong();
    recorded.current = false;
    lastTs.current = 0;
    sync(stateRef.current);
  }, [sync]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === 'ArrowUp' || e.key === 'w') {
        keys.current.up = down;
      }
      if (e.key === 'ArrowDown' || e.key === 's') {
        keys.current.down = down;
      }
    };
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, []);

  useEffect(() => {
    let running = true;
    const frame = (ts: number) => {
      if (!running) {
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas) {
        requestAnimationFrame(frame);
        return;
      }
      const ctx = fitCanvasToDisplay(canvas, LOGIC_W, LOGIC_H, MAX_CSS_W);
      if (!ctx) {
        requestAnimationFrame(frame);
        return;
      }
      if (!lastTs.current) {
        lastTs.current = ts;
      }
      const dt = Math.min(32, ts - lastTs.current);
      lastTs.current = ts;
      const before = stateRef.current;
      if (before.status === 'playing' && dt > 0) {
        stateRef.current = stepPong(before, dt, keys.current.up, keys.current.down);
        if (stateRef.current.status === 'over' && !recorded.current) {
          recorded.current = true;
          recordBestHigh('pong', stateRef.current.playerScore);
        }
        sync(stateRef.current);
      }
      drawPong(ctx, stateRef.current);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => {
      running = false;
    };
  }, [sync]);

  return (
    <div className="game-panel">
      <p className="game-record-line">
        ↑↓ 조작 · 선 5점 · 점수 {hud.score}
      </p>
      {hud.status === 'ready' && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      {hud.status === 'over' && (
        <>
          <div className="game-panel__message">게임 종료 · {hud.score}점</div>
          <button type="button" onClick={start}>
            다시 하기
          </button>
        </>
      )}
      <canvas ref={canvasRef} className="game-canvas" />
    </div>
  );
}

export default PongGame;