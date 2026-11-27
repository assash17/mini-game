import { useCallback, useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';

const ROUND_MS = 30_000;
const HOLES = 9;

type Phase = 'ready' | 'playing' | 'done';

function WhackAMoleGame() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [hits, setHits] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [leftMs, setLeftMs] = useState(ROUND_MS);
  const endAt = useRef(0);
  const moleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recorded = useRef(false);

  const clearMole = () => {
    if (moleTimer.current) {
      clearTimeout(moleTimer.current);
      moleTimer.current = null;
    }
  };

  const scheduleMole = useCallback(() => {
    const delay = 280 + Math.random() * 520;
    moleTimer.current = setTimeout(() => {
      setActive(Math.floor(Math.random() * HOLES));
      moleTimer.current = setTimeout(() => {
        setActive(null);
        scheduleMole();
      }, 520 + Math.random() * 380);
    }, delay);
  }, []);

  const start = () => {
    clearMole();
    recorded.current = false;
    setHits(0);
    setPhase('playing');
    endAt.current = Date.now() + ROUND_MS;
    setLeftMs(ROUND_MS);
    scheduleMole();
  };

  useEffect(() => {
    if (phase !== 'playing') {
      return;
    }
    const id = setInterval(() => {
      const left = endAt.current - Date.now();
      if (left <= 0) {
        setLeftMs(0);
        setPhase('done');
        setActive(null);
        clearMole();
        return;
      }
      setLeftMs(left);
    }, 100);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && !recorded.current) {
      recorded.current = true;
      recordBestHigh('whack-a-mole', hits);
    }
  }, [phase, hits]);

  const whack = (i: number) => {
    if (phase !== 'playing' || active !== i) {
      return;
    }
    setHits((h) => h + 1);
    setActive(null);
    clearMole();
    scheduleMole();
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        {phase === 'playing'
          ? `남은 ${Math.ceil(leftMs / 1000)}초 · 타수 ${hits}`
          : phase === 'done'
            ? `종료 · 타수 ${hits}`
            : '30초 동안 두더지를 잡으세요.'}
      </p>
      {phase === 'ready' && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <div className="mole-grid">
        {Array.from({ length: HOLES }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`mole-hole${active === i ? ' mole-hole--up' : ''}`}
            onClick={() => whack(i)}
            disabled={phase !== 'playing'}
          >
            {active === i ? '🐹' : '·'}
          </button>
        ))}
      </div>
      {phase === 'done' && (
        <button type="button" onClick={start}>
          다시 하기
        </button>
      )}
    </div>
  );
}

export default WhackAMoleGame;