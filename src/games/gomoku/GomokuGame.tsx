import { useEffect, useRef, useState } from 'react';
import { readRecord, writeRecord } from '@/lib/gameRecords';
import {
  checkWin,
  emptyBoard,
  pickCpuMove,
  type Board,
  type Cell,
} from './logic/gomoku';

type Result = '' | 'win' | 'lose';

function GomokuGame() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<Result>('');
  const [wins, setWins] = useState(() => Number(readRecord('gomoku') ?? 0));
  const counted = useRef(false);

  const human: Cell = 'B';
  const cpu: Cell = 'W';

  const start = () => {
    setBoard(emptyBoard());
    setResult('');
    setStarted(true);
    counted.current = false;
  };

  useEffect(() => {
    if (!started || result) {
      return;
    }
    const hasHuman = board.some((row) => row.some((c) => c === human));
    if (!hasHuman) {
      return;
    }
    const t = window.setTimeout(() => {
      const move = pickCpuMove(board, cpu, human);
      if (!move) {
        return;
      }
      const [r, c] = move;
      const next = board.map((row) => [...row]) as Board;
      next[r][c] = cpu;
      setBoard(next);
      if (checkWin(next, r, c, cpu)) {
        setResult('lose');
      }
    }, 400);
    return () => clearTimeout(t);
  }, [board, result, started, cpu, human]);

  useEffect(() => {
    if (result === 'win' && !counted.current) {
      counted.current = true;
      setWins((w) => {
        const n = w + 1;
        writeRecord('gomoku', String(n));
        return n;
      });
    }
  }, [result]);

  const onCell = (r: number, c: number) => {
    if (!started || result || board[r][c] !== '') {
      return;
    }
    const next = board.map((row) => [...row]) as Board;
    next[r][c] = human;
    setBoard(next);
    if (checkWin(next, r, c, human)) {
      setResult('win');
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">9×9 오목 · 내 흑(●) · 누적 승리 {wins}</p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <table className="gomoku-board">
        <tbody>
          {board.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td
                  key={c}
                  onClick={() => onCell(r, c)}
                  className={
                    cell === 'B' ? 'gomoku--b' : cell === 'W' ? 'gomoku--w' : ''
                  }
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {result && (
        <>
          <div className="game-panel__message game-feedback-pop">
            {result === 'win' ? '승리!' : '패배'}
          </div>
          <button type="button" onClick={start}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default GomokuGame;