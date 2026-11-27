import { useCallback, useRef, useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import {
  evaluateGuess,
  generateAnswer,
  GUESS_LENGTH,
  isValidGuess,
} from './logic/numberBaseball';

type TryRow = { guess: string; strike: number; ball: number };

function NumberBaseballGame() {
  const [answer, setAnswer] = useState(() => generateAnswer());
  const [input, setInput] = useState('');
  const [tries, setTries] = useState<TryRow[]>([]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const won =
    tries.length > 0 &&
    tries[tries.length - 1].strike === GUESS_LENGTH;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (won) {
        return;
      }
      if (!isValidGuess(input)) {
        setError('1~9 사이 숫자 3개, 서로 달라야 합니다.');
        return;
      }
      setError('');
      const { strike, ball } = evaluateGuess(input, answer);
      setTries((prev) => [...prev, { guess: input, strike, ball }]);
      if (strike === GUESS_LENGTH) {
        const count = tries.length + 1;
        recordBestLow('number-baseball', count, String);
      }
      setInput('');
      inputRef.current?.focus();
    },
    [input, answer, won, tries.length]
  );

  const handleRestart = () => {
    setAnswer(generateAnswer());
    setInput('');
    setTries([]);
    setError('');
    inputRef.current?.focus();
  };

  const last = tries[tries.length - 1];

  return (
    <div className="game-panel">
      {last ? (
        <div>
          {last.strike}S {last.ball}B ({GUESS_LENGTH}자리)
        </div>
      ) : (
        <p className="game-record-line">1~9 중복 없이 3자리를 맞춰 보세요.</p>
      )}
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          maxLength={GUESS_LENGTH}
          value={input}
          onChange={(e) => setInput(e.target.value.replace(/\D/g, '').slice(0, GUESS_LENGTH))}
          disabled={won}
          aria-label="추측 숫자"
        />
        <button type="submit" disabled={won}>
          입력
        </button>
      </form>
      {error && <p className="game-panel__message--fail">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>입력</th>
            <th>결과</th>
          </tr>
        </thead>
        <tbody>
          {tries.map((t, i) => (
            <tr key={i}>
              <td>{t.guess}</td>
              <td>
                {t.strike}S {t.ball}B
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {won && (
        <>
          <div className="game-panel__message game-panel__message--success game-feedback-pop">
            {tries.length}번 만에 정답!
          </div>
          <button type="button" onClick={handleRestart}>
            재시작
          </button>
        </>
      )}
    </div>
  );
}

export default NumberBaseballGame;