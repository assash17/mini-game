import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { useKeyboard } from '@/games/shared/useKeyboard';
import {
  COLS,
  createSnake,
  ROWS,
  setDir,
  stepSnake,
  type Dir,
  type SnakeState,
} from './logic/snake';

const TICK_MS = 140;

function SnakeGame() {
  const stateRef = useRef<SnakeState>(createSnake());
  const [snap, setSnap] = useState<SnakeState>(createSnake);
  const [playing, setPlaying] = useState(false);
  const recorded = useRef(false);

  const start = () => {
    stateRef.current = createSnake();
    setSnap(stateRef.current);
    setPlaying(true);
    recorded.current = false;
  };

  const sync = useCallback((s: SnakeState) => {
    setSnap({ ...s, body: [...s.body] });
  }, []);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const id = setInterval(() => {
      stateRef.current = stepSnake(stateRef.current);
      sync(stateRef.current);
      if (stateRef.current.over) {
        setPlaying(false);
        if (!recorded.current) {
          recorded.current = true;
          recordBestHigh('snake', stateRef.current.score);
        }
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [playing, sync]);

  useKeyboard(playing, (code) => {
    const map: Record<string, Dir> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };
    if (map[code]) {
      stateRef.current = setDir(stateRef.current, map[code]);
    }
  });

  const bodySet = new Set(snap.body.map((p) => `${p.x},${p.y}`));
  const head = snap.body[0];

  return (
    <div className="game-panel">
      <p className="game-record-line">점수 {snap.score}</p>
      {!playing && !snap.over && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <div
        className="snake-grid"
        style={{ '--snake-cols': COLS } as React.CSSProperties}
      >
        {Array.from({ length: ROWS * COLS }, (_, i) => {
          const x = i % COLS;
          const y = Math.floor(i / COLS);
          const isHead = head && head.x === x && head.y === y;
          const isBody = bodySet.has(`${x},${y}`);
          const isFood = snap.food.x === x && snap.food.y === y;
          let cls = 'snake-cell';
          if (isHead) {
            cls += ' snake-cell--head';
          } else if (isBody) {
            cls += ' snake-cell--body';
          } else if (isFood) {
            cls += ' snake-cell--food';
          }
          return <div key={i} className={cls} />;
        })}
      </div>
      {snap.over && (
        <>
          <div className="game-panel__message game-feedback-pop">게임 오버</div>
          <button type="button" onClick={start}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default SnakeGame;