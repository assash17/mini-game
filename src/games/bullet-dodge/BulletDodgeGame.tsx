import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { fitCanvasToDisplay } from '@/games/shared/canvas';
import {
  createDodgeState,
  LOGIC_H,
  LOGIC_W,
  startDodgeGame,
  stepDodge,
  type DodgeState,
  type InputState,
} from './logic/bulletDodge';
import { drawDodge } from './render/draw';
import './bullet-dodge.css';

const MAX_CSS_W = 480;

const emptyInput = (): InputState => ({
  up: false,
  down: false,
  left: false,
  right: false,
});

function BulletDodgeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<DodgeState>(createDodgeState());
  const lastTs = useRef(0);
  const keysRef = useRef<InputState>(emptyInput());
  const recordedRef = useRef(false);
  const [hud, setHud] = useState({
    status: 'ready' as DodgeState['status'],
    survivedSec: 0,
  });

  const syncHud = useCallback((s: DodgeState) => {
    setHud({ status: s.status, survivedSec: s.survivedSec });
  }, []);

  const reset = useCallback(() => {
    stateRef.current = createDodgeState();
    recordedRef.current = false;
    lastTs.current = 0;
    syncHud(stateRef.current);
  }, [syncHud]);

  const startGame = useCallback(() => {
    stateRef.current = startDodgeGame();
    recordedRef.current = false;
    lastTs.current = 0;
    syncHud(stateRef.current);
  }, [syncHud]);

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
      const dt = Math.min(32, Math.max(0, ts - lastTs.current));
      lastTs.current = ts;

      const before = stateRef.current;
      if (before.status === 'playing' && dt > 0) {
        stateRef.current = stepDodge(before, dt, keysRef.current);
        const after = stateRef.current;
        if (
          after.status !== before.status ||
          after.survivedSec !== before.survivedSec
        ) {
          syncHud(after);
        }
        if (after.status === 'over' && !recordedRef.current) {
          recordedRef.current = true;
          recordBestHigh('bullet-dodge', after.survivedSec);
        }
      }

      drawDodge(ctx, stateRef.current);
      requestAnimationFrame(frame);
    };

    stateRef.current = createDodgeState();
    syncHud(stateRef.current);
    requestAnimationFrame(frame);

    return () => {
      running = false;
    };
  }, [syncHud]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const k = keysRef.current;
      switch (e.code) {
        case 'ArrowUp':
          k.up = true;
          break;
        case 'ArrowDown':
          k.down = true;
          break;
        case 'ArrowLeft':
          k.left = true;
          break;
        case 'ArrowRight':
          k.right = true;
          break;
        default:
          break;
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = keysRef.current;
      switch (e.code) {
        case 'ArrowUp':
          k.up = false;
          break;
        case 'ArrowDown':
          k.down = false;
          break;
        case 'ArrowLeft':
          k.left = false;
          break;
        case 'ArrowRight':
          k.right = false;
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  return (
    <div className="game-panel bullet-dodge">
      <p className="game-record-line">
        생존 {hud.survivedSec}초
        {hud.status === 'playing' ? ' · 진행 중' : ''}
      </p>
      <p className="game-record-line">
        방향키로 비행기를 움직이고 총알을 피하세요. 시간이 지날수록 총알이
        많아집니다.
      </p>
      {hud.status === 'ready' && (
        <button type="button" onClick={startGame}>
          게임 시작
        </button>
      )}
      <div className="game-canvas-wrap">
        <canvas ref={canvasRef} width={LOGIC_W} height={LOGIC_H} />
      </div>
      {hud.status === 'over' && (
        <>
          <div className="game-panel__message game-panel__message--fail game-feedback-pop">
            충돌! 생존 {hud.survivedSec}초
          </div>
          <button type="button" onClick={reset}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default BulletDodgeGame;