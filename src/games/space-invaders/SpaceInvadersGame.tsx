import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { fitCanvasToDisplay } from '@/games/shared/canvas';
import {
  createInvaders,
  drawInvaders,
  LOGIC_H,
  LOGIC_W,
  startInvaders,
  stepInvaders,
  type InvadersState,
} from './logic/spaceInvaders';

const MAX_CSS_W = 480;

function SpaceInvadersGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(createInvaders());
  const keys = useRef({ left: false, right: false, fire: false });
  const lastTs = useRef(0);
  const recorded = useRef(false);
  const [hud, setHud] = useState({ status: 'ready' as InvadersState['status'], score: 0 });

  const sync = useCallback((s: InvadersState) => {
    setHud({ status: s.status, score: s.score });
  }, []);

  const start = useCallback(() => {
    stateRef.current = startInvaders();
    recorded.current = false;
    lastTs.current = 0;
    sync(stateRef.current);
  }, [sync]);

  useEffect(() => {
    const setKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        keys.current.left = down;
      }
      if (e.key === 'ArrowRight' || e.key === 'd') {
        keys.current.right = down;
      }
      if (e.code === 'Space') {
        keys.current.fire = down;
        if (down) {
          e.preventDefault();
        }
      }
    };
    const kd = (e: KeyboardEvent) => setKey(e, true);
    const ku = (e: KeyboardEvent) => setKey(e, false);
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
        stateRef.current = stepInvaders(
          before,
          dt,
          keys.current.left,
          keys.current.right,
          keys.current.fire
        );
        if (stateRef.current.status === 'over' && !recorded.current) {
          recorded.current = true;
          recordBestHigh('space-invaders', stateRef.current.score);
        }
        sync(stateRef.current);
      }
      drawInvaders(ctx, stateRef.current);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => {
      running = false;
    };
  }, [sync]);

  return (
    <div className="game-panel">
      <p className="game-record-line">좌우 + 스페이스 발사 · 점수 {hud.score}</p>
      {hud.status === 'ready' && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      {hud.status === 'over' && (
        <>
          <div className="game-panel__message">게임 오버 · {hud.score}점</div>
          <button type="button" onClick={start}>
            다시 하기
          </button>
        </>
      )}
      <canvas ref={canvasRef} className="game-canvas" />
    </div>
  );
}

export default SpaceInvadersGame;