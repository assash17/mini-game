import { useCallback, useRef, useState } from 'react';
import {
  evaluateGuess,
  generateAnswer,
  GUESS_LENGTH,
} from './logic/numberBaseball';

function NumberBaseballGame() {
  const [answer, setAnswer] = useState(() => generateAnswer());
  const [input, setInput] = useState('');
  const [result, setResult] = useState({ strike: 0, ball: 0 });
  const [tries, setTries] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const won = result.strike === GUESS_LENGTH;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (input.length !== GUESS_LENGTH || won) {
        return;
      }
      const { strike, ball } = evaluateGuess(input, answer);
      setResult({ strike, ball });
      setTries((prev) => [...prev, input]);
      setInput('');
      inputRef.current?.focus();
    },
    [input, answer, won]
  );

  const handleRestart = () => {
    setAnswer(generateAnswer());
    setInput('');
    setResult({ strike: 0, ball: 0 });
    setTries([]);
    inputRef.current?.focus();
  };

  return (
    <div className="game-panel">
      <div>
        {result.strike}S {result.ball}B ({GUESS_LENGTH}자리)
      </div>
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          maxLength={GUESS_LENGTH}
          value={input}
          onChange={(e) => setInput(e.target.value.replace(/\D/g, '').slice(0, GUESS_LENGTH))}
          disabled={won}
        />
        <button type="submit" disabled={won}>
          입력
        </button>
      </form>
      <ul>
        {tries.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
      {won && (
        <>
          <div className="game-panel__message game-panel__message--success">정답!</div>
          <button type="button" onClick={handleRestart}>
            재시작
          </button>
        </>
      )}
    </div>
  );
}

export default NumberBaseballGame;