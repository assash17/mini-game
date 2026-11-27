import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { fitCanvasToDisplay } from '@/games/shared/canvas';
import {
  createFlappy,
  drawFlappy,
  jump,
  LOGIC_H,
  LOGIC_W,
  startFlappy,
  stepFlappy,
  type FlappyState,
} from './logic/flappy';

const MAX_CSS_W = 400;

function FlappyGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(createFlappy());
  const recorded = useRef(false);
  const [hud, setHud] = useState({ status: 'ready' as FlappyState['status'], score: 0 });

  const sync = useCallback((s: FlappyState) => {
    setHud({ status: s.status, score: s.score });
  }, []);

  const start = useCallback(() => {
    stateRef.current = startFlappy();
    recorded.current = false;
    sync(stateRef.current);
  }, [sync]);

  const doJump = useCallback(() => {
    stateRef.current = jump(stateRef.current);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        doJump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doJump]);

  useEffect(() => {
    let running = true;
    const frame = () => {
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
      const before = stateRef.current;
      if (before.status === 'playing') {
        stateRef.current = stepFlappy(before);
        if (stateRef.current.status === 'over' && !recorded.current) {
          recorded.current = true;
          recordBestHigh('flappy', stateRef.current.score);
        }
        sync(stateRef.current);
      }
      drawFlappy(ctx, stateRef.current);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => {
      running = false;
    };
  }, [sync]);

  return (
    <div className="game-panel">
      <p className="game-record-line">스페이스/클릭으로 점프 · 점수 {hud.score}</p>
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
      <canvas
        ref={canvasRef}
        className="game-canvas"
        onClick={() => {
          if (hud.status === 'playing') {
            doJump();
          }
        }}
      />
    </div>
  );
}

export default FlappyGame;