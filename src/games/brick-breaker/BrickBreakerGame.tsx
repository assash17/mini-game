import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { clientToLogic, fitCanvasToDisplay } from '@/games/shared/canvas';
import { useKeyboard } from '@/games/shared/useKeyboard';
import {
  createBreakerState,
  launchBall,
  LOGIC_H,
  LOGIC_W,
  setPaddleX,
  stepBreaker,
  type BreakerState,
} from './logic/brickBreaker';
import { drawBreaker } from './render/draw';
import './brick-breaker.css';

const MAX_CSS_W = 520;
const SERVE_LAUNCH_MS = 600;

function BrickBreakerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<BreakerState>(createBreakerState());
  const lastTs = useRef(0);
  const keysRef = useRef({ left: false, right: false });
  const mouseTargetX = useRef<number | null>(null);
  const lastPaddleX = useRef(LOGIC_W / 2);
  const serveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hud, setHud] = useState<{
    score: number;
    lives: number;
    status: BreakerState['status'];
  }>({ score: 0, lives: 3, status: 'ready' });
  const recordedRef = useRef(false);

  const clearServeTimer = useCallback(() => {
    if (serveTimer.current) {
      clearTimeout(serveTimer.current);
      serveTimer.current = null;
    }
  }, []);

  const syncHud = useCallback((s: BreakerState) => {
    setHud({ score: s.score, lives: s.lives, status: s.status });
  }, []);

  const scheduleServe = useCallback(() => {
    clearServeTimer();
    serveTimer.current = setTimeout(() => {
      stateRef.current = launchBall(stateRef.current);
      syncHud(stateRef.current);
      serveTimer.current = null;
    }, SERVE_LAUNCH_MS);
  }, [clearServeTimer, syncHud]);

  const reset = useCallback(() => {
    clearServeTimer();
    stateRef.current = createBreakerState();
    recordedRef.current = false;
    mouseTargetX.current = null;
    lastPaddleX.current = stateRef.current.paddleX;
    lastTs.current = 0;
    syncHud(stateRef.current);
  }, [clearServeTimer, syncHud]);

  const startGame = useCallback(() => {
    clearServeTimer();
    stateRef.current = launchBall(stateRef.current);
    syncHud(stateRef.current);
  }, [clearServeTimer, syncHud]);

  const tryLaunch = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'ready' || s.status === 'serving') {
      clearServeTimer();
      stateRef.current = launchBall(s);
      syncHud(stateRef.current);
    }
  }, [clearServeTimer, syncHud]);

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

      let s = stateRef.current;
      const canMovePaddle =
        s.status === 'ready' ||
        s.status === 'serving' ||
        s.status === 'playing';

      if (canMovePaddle) {
        let px = s.paddleX;
        if (mouseTargetX.current !== null) {
          px = mouseTargetX.current;
        } else {
          const speed = 0.42;
          if (keysRef.current.left) {
            px -= speed * dt;
          }
          if (keysRef.current.right) {
            px += speed * dt;
          }
        }
        s = setPaddleX(s, px);
      }

      if (s.status === 'playing' && dt > 0) {
        const paddleVx = (s.paddleX - lastPaddleX.current) / Math.max(dt, 1);
        lastPaddleX.current = s.paddleX;
        const before = s;
        s = stepBreaker(s, dt, paddleVx);
        if (s.status === 'serving' && before.status === 'playing') {
          scheduleServe();
        }
        if (
          s.status !== before.status ||
          s.score !== before.score ||
          s.lives !== before.lives
        ) {
          syncHud(s);
        }
        if (
          (s.status === 'won' || s.status === 'lost') &&
          !recordedRef.current
        ) {
          recordedRef.current = true;
          recordBestHigh('brick-breaker', s.score);
        }
      } else {
        lastPaddleX.current = s.paddleX;
      }

      stateRef.current = s;
      drawBreaker(ctx, s);
      requestAnimationFrame(frame);
    };

    stateRef.current = createBreakerState();
    lastTs.current = 0;
    syncHud(stateRef.current);
    requestAnimationFrame(frame);

    return () => {
      running = false;
      clearServeTimer();
    };
  }, [clearServeTimer, scheduleServe, syncHud]);

  const paddleActive =
    hud.status === 'ready' ||
    hud.status === 'serving' ||
    hud.status === 'playing';

  useKeyboard(paddleActive, (code) => {
    if (code === 'ArrowLeft') {
      keysRef.current.left = true;
    }
    if (code === 'ArrowRight') {
      keysRef.current.right = true;
    }
    if (code === 'Space') {
      tryLaunch();
    }
  });

  useEffect(() => {
    const up = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft') {
        keysRef.current.left = false;
      }
      if (e.code === 'ArrowRight') {
        keysRef.current.right = false;
      }
    };
    window.addEventListener('keyup', up);
    return () => window.removeEventListener('keyup', up);
  }, []);

  const movePaddleToClientX = useCallback((clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const s = stateRef.current;
    if (
      s.status !== 'ready' &&
      s.status !== 'serving' &&
      s.status !== 'playing'
    ) {
      return;
    }
    const { x } = clientToLogic(canvas, clientX, 0, LOGIC_W, LOGIC_H);
    mouseTargetX.current = x;
    stateRef.current = setPaddleX(stateRef.current, x);
  }, []);

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    movePaddleToClientX(e.clientX);
    tryLaunch();
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    movePaddleToClientX(e.clientX);
  };

  const onCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="game-panel brick-breaker">
      <p className="game-record-line">
        점수 {hud.score} · 생명 {hud.lives}
      </p>
      <p className="game-record-line">
        마우스로 하단 막대를 움직이고, 클릭 또는 Space로 공을 쏩니다.
      </p>
      {hud.status === 'ready' && (
        <button type="button" onClick={startGame}>
          게임 시작
        </button>
      )}
      {hud.status === 'serving' && (
        <p className="game-record-line">잠시 후 공이 나갑니다… (클릭해서 바로 시작)</p>
      )}
      <div className="game-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={LOGIC_W}
          height={LOGIC_H}
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUp}
          onPointerCancel={onCanvasPointerUp}
        />
      </div>
      {hud.status === 'won' && (
        <div className="game-panel__message game-panel__message--success game-feedback-pop">
          클리어! 점수 {hud.score}
        </div>
      )}
      {hud.status === 'lost' && (
        <div className="game-panel__message game-panel__message--fail game-feedback-pop">
          게임 오버 · 점수 {hud.score}
        </div>
      )}
      {(hud.status === 'won' || hud.status === 'lost') && (
        <button type="button" onClick={reset}>
          다시 하기
        </button>
      )}
    </div>
  );
}

export default BrickBreakerGame;