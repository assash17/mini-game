import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { drawLottoNumbers, pickRandomLottoNumber, type LottoDraw } from './logic/lotto';

const REVEAL_MS = 700;
const MAIN_COUNT = 6;

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

function LottoGame() {
  const [picks, setPicks] = useState<number[]>([]);
  const [draw, setDraw] = useState<LottoDraw | null>(null);
  /** 당첨 본번호 공개 개수 (0~6) */
  const [mainShown, setMainShown] = useState(0);
  const [bonusShown, setBonusShown] = useState(false);
  const [phase, setPhase] = useState<'pick' | 'drawing' | 'done'>('pick');
  const [matchCount, setMatchCount] = useState(0);
  const drawRunId = useRef(0);
  const picksRef = useRef(picks);
  picksRef.current = picks;

  const togglePick = (n: number) => {
    if (phase !== 'pick') {
      return;
    }
    setPicks((prev) => {
      if (prev.includes(n)) {
        return prev.filter((x) => x !== n);
      }
      if (prev.length >= MAIN_COUNT) {
        return prev;
      }
      return [...prev, n].sort((a, b) => a - b);
    });
  };

  const addRandomPick = () => {
    if (phase !== 'pick') {
      return;
    }
    setPicks((prev) => {
      if (prev.length >= MAIN_COUNT) {
        return prev;
      }
      const n = pickRandomLottoNumber(prev);
      if (n === null) {
        return prev;
      }
      return [...prev, n].sort((a, b) => a - b);
    });
  };

  const startDraw = useCallback(() => {
    if (picksRef.current.length !== MAIN_COUNT) {
      return;
    }
    const d = drawLottoNumbers();
    drawRunId.current += 1;
    setDraw(d);
    setMainShown(0);
    setBonusShown(false);
    setMatchCount(0);
    setPhase('drawing');
  }, []);

  useEffect(() => {
    if (phase !== 'drawing' || !draw) {
      return;
    }
    const runId = drawRunId.current;
    let cancelled = false;
    setMainShown(0);
    setBonusShown(false);

    const run = async () => {
      await wait(REVEAL_MS);
      for (let i = 1; i <= MAIN_COUNT; i++) {
        if (cancelled || runId !== drawRunId.current) {
          return;
        }
        setMainShown(i);
        await wait(REVEAL_MS);
      }
      if (cancelled || runId !== drawRunId.current) {
        return;
      }
      setBonusShown(true);
      await wait(REVEAL_MS);
      if (cancelled || runId !== drawRunId.current) {
        return;
      }
      const mainSet = new Set(draw.main);
      const matched = picksRef.current.filter((p) => mainSet.has(p)).length;
      setMatchCount(matched);
      recordBestHigh('lotto', matched);
      setPhase('done');
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [phase, draw]);

  const reset = () => {
    drawRunId.current += 1;
    setPicks([]);
    setDraw(null);
    setMainShown(0);
    setBonusShown(false);
    setPhase('pick');
    setMatchCount(0);
  };

  const nums = useMemo(() => Array.from({ length: 45 }, (_, i) => i + 1), []);

  const showDraw = draw !== null && phase !== 'pick';

  return (
    <div className="game-panel">
      <p className="game-record-line">1~45에서 6개를 고른 뒤 추첨하세요.</p>

      {showDraw && draw && (
        <div className="lotto-results" aria-live="polite">
          <div className="lotto-results__label">당첨 숫자</div>
          <div className="lotto-results__row lotto-results__row--main">
            {draw.main.map((num, i) => {
              const visible = i < mainShown;
              return (
                <span
                  key={`main-${i}`}
                  className={`lotto-ball lotto-ball--draw${
                    visible ? '' : ' lotto-ball--pending'
                  }`}
                >
                  {visible ? num : '·'}
                </span>
              );
            })}
          </div>
          <div className="lotto-results__label">보너스</div>
          <div className="lotto-results__row">
            <span
              className={`lotto-ball lotto-ball--bonus lotto-ball--draw${
                bonusShown ? '' : ' lotto-ball--pending'
              }`}
            >
              {bonusShown ? draw.bonus : '·'}
            </span>
          </div>
        </div>
      )}

      <div className="lotto-pick-grid">
        {nums.map((n) => {
          const selected = picks.includes(n);
          return (
            <button
              key={n}
              type="button"
              className={`lotto-ball ${selected ? 'lotto-ball--mine' : ''}`}
              onClick={() => togglePick(n)}
              disabled={phase !== 'pick'}
            >
              {n}
            </button>
          );
        })}
      </div>
      <p>내 번호: {picks.join(', ') || '—'}</p>
      {phase === 'pick' && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={addRandomPick}
            disabled={picks.length >= MAIN_COUNT}
          >
            랜덤 번호 ({picks.length}/6)
          </button>
          <button type="button" onClick={startDraw} disabled={picks.length !== MAIN_COUNT}>
            추첨 시작
          </button>
        </div>
      )}
      {phase === 'done' && (
        <>
          <div className="game-panel__message game-panel__message--success game-feedback-pop">
            {matchCount}개 일치
            {draw && picks.includes(draw.bonus) ? ' (+보너스)' : ''}
          </div>
          <button type="button" onClick={reset}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default LottoGame;