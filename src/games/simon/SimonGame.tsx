import { useCallback, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';

const PADS = [
  { id: 0, label: 'A', color: '#e53e3e' },
  { id: 1, label: 'B', color: '#3182ce' },
  { id: 2, label: 'C', color: '#38a169' },
  { id: 3, label: 'D', color: '#d69e2e' },
];

type Phase = 'ready' | 'showing' | 'input' | 'over';

function SimonGame() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIndex, setInputIndex] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [level, setLevel] = useState(0);
  const busy = useRef(false);

  const playSequence = useCallback(async (seq: number[]) => {
    busy.current = true;
    setPhase('showing');
    for (const id of seq) {
      setLit(id);
      await new Promise((r) => setTimeout(r, 480));
      setLit(null);
      await new Promise((r) => setTimeout(r, 160));
    }
    setPhase('input');
    setInputIndex(0);
    busy.current = false;
  }, []);

  const start = async () => {
    const next = [Math.floor(Math.random() * 4)];
    setSequence(next);
    setLevel(1);
    await playSequence(next);
  };

  const extendAndShow = async (prev: number[]) => {
    const pad = Math.floor(Math.random() * 4);
    const next = [...prev, pad];
    setSequence(next);
    setLevel(next.length);
    await playSequence(next);
  };

  const onPad = (id: number) => {
    if (phase !== 'input' || busy.current) {
      return;
    }
    setLit(id);
    window.setTimeout(() => setLit(null), 150);
    const expected = sequence[inputIndex];
    if (id !== expected) {
      recordBestHigh('simon', Math.max(1, sequence.length - 1));
      setPhase('over');
      return;
    }
    const ni = inputIndex + 1;
    if (ni >= sequence.length) {
      void extendAndShow(sequence);
    } else {
      setInputIndex(ni);
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        단계 {level}
        {phase === 'over' ? ` · 최종 ${Math.max(0, level - 1)}단계` : ''}
      </p>
      {phase === 'ready' && (
        <button type="button" onClick={() => void start()}>
          게임 시작
        </button>
      )}
      <div className="simon-pads">
        {PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="simon-pad"
            style={{
              background: lit === p.id ? p.color : '#2d3a4f',
              borderColor: p.color,
            }}
            onClick={() => onPad(p.id)}
            disabled={phase === 'showing' || phase === 'ready'}
          >
            {p.label}
          </button>
        ))}
      </div>
      {phase === 'over' && (
        <button type="button" onClick={() => { setPhase('ready'); setLevel(0); }}>
          다시 하기
        </button>
      )}
    </div>
  );
}

export default SimonGame;