import { useCallback, useEffect, useRef, useState } from 'react';
import { drawLottoNumbers, type LottoDraw } from './logic/lotto';

const REVEAL_MS = 1000;

function LottoGame() {
  const [draw, setDraw] = useState<LottoDraw>(() => drawLottoNumbers());
  const [revealed, setRevealed] = useState<number[]>([]);
  const [bonus, setBonus] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const stepRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    stepRef.current = 0;
    setRevealed([]);
    setBonus(null);
    setFinished(false);
    setDraw(drawLottoNumbers());
  }, []);

  useEffect(() => {
    if (finished) {
      return;
    }

    const step = stepRef.current;
    if (step < draw.main.length) {
      timerRef.current = setTimeout(() => {
        setRevealed((prev) => [...prev, draw.main[step]]);
        stepRef.current += 1;
      }, REVEAL_MS);
    } else if (step === draw.main.length) {
      timerRef.current = setTimeout(() => {
        setBonus(draw.bonus);
        stepRef.current += 1;
        setFinished(true);
      }, REVEAL_MS);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [revealed, bonus, finished, draw]);

  return (
    <div className="game-panel">
      <div>당첨 숫자</div>
      <ul>
        {revealed.map((n, i) => (
          <li key={i}>{n}</li>
        ))}
      </ul>
      <div>보너스 숫자</div>
      <div>{bonus ?? '—'}</div>
      {finished && <button onClick={reset}>다시 추첨</button>}
    </div>
  );
}

export default LottoGame;