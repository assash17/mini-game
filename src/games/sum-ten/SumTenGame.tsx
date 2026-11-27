import { useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import {
  COLS,
  clearAndRefill,
  createGrid,
  selectionSum,
  type Cell,
} from './logic/sumTen';

function key(r: number, c: number) {
  return `${r},${c}`;
}

function SumTenGame() {
  const [started, setStarted] = useState(false);
  const [grid, setGrid] = useState<Cell[][]>(() => createGrid());
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('');

  const start = () => {
    setGrid(createGrid());
    setSelected(new Set());
    setScore(0);
    setMsg('');
    setStarted(true);
  };

  const toggle = (r: number, c: number) => {
    if (!started || grid[r][c] == null) {
      return;
    }
    const k = key(r, c);
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(k)) {
        n.delete(k);
      } else {
        n.add(k);
      }
      return n;
    });
  };

  const confirm = () => {
    const cells = [...selected].map((s) => {
      const [r, c] = s.split(',').map(Number);
      return { r, c };
    });
    const sum = selectionSum(cells, grid);
    if (sum !== 10 || cells.length < 2) {
      setMsg(sum !== 10 ? '합이 10이 아닙니다.' : '2칸 이상 선택하세요.');
      return;
    }
    const { grid: g2, score: add } = clearAndRefill(grid, cells);
    setGrid(g2);
    setSelected(new Set());
    setScore((s) => {
      const n = s + add;
      recordBestHigh('sum-ten', n);
      return n;
    });
    setMsg('딩동댕!');
    window.setTimeout(() => setMsg(''), 800);
  };

  const sum = selectionSum(
    [...selected].map((s) => {
      const [r, c] = s.split(',').map(Number);
      return { r, c };
    }),
    grid
  );

  return (
    <div className="game-panel">
      <p className="game-record-line">점수 {score} · 선택 합 {sum}</p>
      <p className="game-record-line">칸을 골라 합이 10이면 확인</p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <div
        className="sum-ten-grid"
        style={{ '--sum-cols': COLS } as React.CSSProperties}
      >
        {grid.map((row, r) =>
          row.map((v, c) => (
            <button
              key={key(r, c)}
              type="button"
              className={`sum-ten-cell${selected.has(key(r, c)) ? ' sum-ten-cell--on' : ''}${v == null ? ' sum-ten-cell--empty' : ''}`}
              onClick={() => toggle(r, c)}
              disabled={!started || v == null}
            >
              {v ?? ''}
            </button>
          ))
        )}
      </div>
      {started && (
        <button type="button" onClick={confirm}>
          확인 (합 10)
        </button>
      )}
      {msg && <p className="game-record-line">{msg}</p>}
    </div>
  );
}

export default SumTenGame;