import { useEffect, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { TYPING_SAMPLES } from '@/data/typingSamples';

const ROUND_MS = 30_000;

function Typing30Game() {
  const [line, setLine] = useState(0);
  const [input, setInput] = useState('');
  const [chars, setChars] = useState(0);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(30);
  const startMs = useRef(0);
  const recorded = useRef(false);

  const target = TYPING_SAMPLES[line % TYPING_SAMPLES.length];

  const start = () => {
    setLine(0);
    setInput('');
    setChars(0);
    setStarted(true);
    setLeft(30);
    startMs.current = Date.now();
    recorded.current = false;
  };

  useEffect(() => {
    if (!started) {
      return;
    }
    const id = setInterval(() => {
      const elapsed = Date.now() - startMs.current;
      const remain = Math.max(0, ROUND_MS - elapsed);
      setLeft(Math.ceil(remain / 1000));
      if (remain <= 0) {
        clearInterval(id);
        const cpm = Math.round((chars / 30) * 60);
        recordBestHigh('typing-30', cpm);
        recorded.current = true;
        setStarted(false);
      }
    }, 200);
    return () => clearInterval(id);
  }, [started, chars]);

  const onChange = (v: string) => {
    if (!started) {
      return;
    }
    for (let i = 0; i < v.length; i++) {
      if (v[i] !== target[i]) {
        return;
      }
    }
    const prevLen = input.length;
    setInput(v);
    if (v.length > prevLen) {
      setChars((c) => c + (v.length - prevLen));
    }
    if (v === target) {
      setLine((l) => l + 1);
      setInput('');
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        30초 타자 · 남은 {left}초 · 맞은 글자 {chars}
      </p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <p className="typing-target">{target}</p>
      <input
        className="typing-input"
        value={input}
        onChange={(e) => onChange(e.target.value)}
        disabled={!started}
        autoComplete="off"
      />
    </div>
  );
}

export default Typing30Game;