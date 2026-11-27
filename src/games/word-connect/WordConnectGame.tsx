import { useCallback, useEffect, useRef, useState } from 'react';
import { canConnect } from './logic/wordConnect';

function WordConnectGame() {
  const [target, setTarget] = useState('시작');
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const word = input.trim();
      if (!word) {
        return;
      }
      if (canConnect(target, word)) {
        setResult('딩동댕');
        setTarget(word);
      } else {
        setResult('땡');
      }
      setInput('');

      if (clearTimer.current) {
        clearTimeout(clearTimer.current);
      }
      clearTimer.current = setTimeout(() => setResult(''), 2000);
      inputRef.current?.focus();
    },
    [target, input]
  );

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (clearTimer.current) {
        clearTimeout(clearTimer.current);
      }
    };
  }, []);

  return (
    <div className="game-panel">
      <div className="game-panel__message">현재 단어: {target}</div>
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">입력</button>
      </form>
      {result && (
        <div
          className={`game-panel__message ${
            result === '딩동댕' ? 'game-panel__message--success' : 'game-panel__message--fail'
          }`}
        >
          {result}
        </div>
      )}
    </div>
  );
}

export default WordConnectGame;