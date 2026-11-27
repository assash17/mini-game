import { useCallback, useEffect, useRef, useState } from 'react';
import { readRecord, recordBestHigh } from '@/lib/gameRecords';
import { failMessage, pickCpuWord, validateConnect } from './logic/wordConnect';

function WordConnectGame() {
  const [target, setTarget] = useState('시작');
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [fail, setFail] = useState('');
  const [history, setHistory] = useState<string[]>(['시작']);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() =>
    Number(readRecord('word-connect') ?? 0)
  );
  const [cpuMode, setCpuMode] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const used = useRef(new Set(['시작']));

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (clearTimer.current) {
        clearTimeout(clearTimer.current);
      }
    };
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const word = input.trim();
      const validation = validateConnect(target, word, used.current);
      if (!validation.ok) {
        setFail(failMessage(validation.reason));
        setResult('땡');
        setStreak(0);
      } else {
        used.current.add(word);
        setHistory((h) => [...h, word]);
        setTarget(word);
        setResult('딩동댕');
        setFail('');
        setStreak((s) => {
          const n = s + 1;
          if (recordBestHigh('word-connect', n)) {
            setBestStreak(n);
          } else {
            setBestStreak((b) => Math.max(b, n));
          }
          return n;
        });
        if (cpuMode) {
          window.setTimeout(() => {
            const cpu = pickCpuWord(word, used.current);
            if (!cpu) {
              setFail('CPU가 이어갈 단어가 없습니다. 당신 승!');
              return;
            }
            used.current.add(cpu);
            setHistory((h) => [...h, `CPU: ${cpu}`]);
            setTarget(cpu);
          }, 500);
        }
      }
      setInput('');

      if (clearTimer.current) {
        clearTimeout(clearTimer.current);
      }
      clearTimer.current = setTimeout(() => setResult(''), 2000);
      inputRef.current?.focus();
    },
    [target, input, cpuMode]
  );

  const handleReset = () => {
    used.current = new Set(['시작']);
    setTarget('시작');
    setHistory(['시작']);
    setStreak(0);
    setInput('');
    setResult('');
    setFail('');
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        연속 <span className="game-streak">{streak}</span> · 최고 {bestStreak}
      </p>
      <label>
        <input
          type="checkbox"
          checked={cpuMode}
          onChange={(e) => setCpuMode(e.target.checked)}
        />{' '}
        CPU 대전
      </label>
      <div className="game-panel__message">현재 단어: {target}</div>
      <form onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="단어 입력"
        />
        <button type="submit">입력</button>
      </form>
      {result && (
        <div
          className={`game-panel__message game-feedback-pop ${
            result === '딩동댕' ? 'game-panel__message--success' : 'game-panel__message--fail'
          }`}
        >
          {result}
        </div>
      )}
      {fail && <p className="game-panel__message--fail">{fail}</p>}
      <ol style={{ textAlign: 'left', maxHeight: 120, overflow: 'auto' }}>
        {history.map((w, i) => (
          <li key={`${w}-${i}`}>{w}</li>
        ))}
      </ol>
      <button type="button" onClick={handleReset}>
        처음부터
      </button>
    </div>
  );
}

export default WordConnectGame;