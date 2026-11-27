import { useCallback, useMemo, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { drawLottoNumbers, type LottoDraw } from './logic/lotto';

const REVEAL_MS = 700;

function LottoGame() {
  const [picks, setPicks] = useState<number[]>([]);
  const [draw, setDraw] = useState<LottoDraw | null>(null);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [bonus, setBonus] = useState<number | null>(null);
  const [phase, setPhase] = useState<'pick' | 'drawing' | 'done'>('pick');
  const [matchCount, setMatchCount] = useState(0);

  const togglePick = (n: number) => {
    if (phase !== 'pick') {
      return;
    }
    setPicks((prev) => {
      if (prev.includes(n)) {
        return prev.filter((x) => x !== n);
      }
      if (prev.length >= 6) {
        return prev;
      }
      return [...prev, n].sort((a, b) => a - b);
    });
  };

  const startDraw = useCallback(() => {
    if (picks.length !== 6) {
      return;
    }
    const d = drawLottoNumbers();
    setDraw(d);
    setPhase('drawing');
    setRevealed([]);
    setBonus(null);
    let step = 0;
    const tick = () => {
      if (step < d.main.length) {
        setRevealed((r) => [...r, d.main[step]]);
        step += 1;
        window.setTimeout(tick, REVEAL_MS);
      } else {
        setBonus(d.bonus);
        const mainSet = new Set(d.main);
        const matched = picks.filter((p) => mainSet.has(p)).length;
        setMatchCount(matched);
        recordBestHigh('lotto', matched);
        setPhase('done');
      }
    };
    window.setTimeout(tick, REVEAL_MS);
  }, [picks]);

  const reset = () => {
    setPicks([]);
    setDraw(null);
    setRevealed([]);
    setBonus(null);
    setPhase('pick');
    setMatchCount(0);
  };

  const nums = useMemo(() => Array.from({ length: 45 }, (_, i) => i + 1), []);

  return (
    <div className="game-panel">
      <p className="game-record-line">1~45에서 6개를 고른 뒤 추첨하세요.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 360 }}>
        {nums.map((n) => {
          const selected = picks.includes(n);
          const drawn = revealed.includes(n);
          return (
            <button
              key={n}
              type="button"
              className={`lotto-ball ${selected ? 'lotto-ball--mine' : ''}`}
              style={{ opacity: drawn ? 1 : 1 }}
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
        <button type="button" onClick={startDraw} disabled={picks.length !== 6}>
          추첨 시작
        </button>
      )}
      {draw && (
        <>
          <div>당첨 숫자</div>
          <div>
            {revealed.map((n) => (
              <span key={n} className="lotto-ball">
                {n}
              </span>
            ))}
          </div>
          <div>보너스</div>
          <div>
            {bonus !== null ? (
              <span className="lotto-ball lotto-ball--bonus">{bonus}</span>
            ) : (
              '—'
            )}
          </div>
        </>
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