import { useEffect, useReducer, useRef, useState } from 'react';
import { readRecord, writeRecord } from '@/lib/gameRecords';
import { pickCpuMove, winningLine, type CpuLevel } from './logic/cpu';
import {
  checkGameResult,
  INITIAL_BOARD,
  otherPlayer,
  type Board,
  type Player,
} from './logic/ticTacToe';

type Winner = Player | 'draw' | '';

type State = {
  board: Board;
  turn: Player;
  winner: Winner;
};

type Action =
  | { type: 'CLICK'; row: number; col: number }
  | { type: 'RESET' }
  | { type: 'CPU'; row: number; col: number };

function reducer(state: State, action: Action): State {
  if (state.winner !== '' && action.type !== 'RESET') {
    return state;
  }

  switch (action.type) {
    case 'CLICK':
    case 'CPU': {
      if (state.board[action.row][action.col] !== '') {
        return state;
      }
      const board = state.board.map((row) => [...row]) as Board;
      const mover = state.turn;
      board[action.row][action.col] = mover;
      const outcome = checkGameResult(board, mover, action.row, action.col);
      if (outcome === 'draw') {
        return { ...state, board, winner: 'draw' };
      }
      if (outcome) {
        return { ...state, board, winner: outcome };
      }
      return { ...state, board, turn: otherPlayer(state.turn) };
    }
    case 'RESET':
      return {
        board: INITIAL_BOARD.map((row) => [...row]) as Board,
        turn: 'O',
        winner: '',
      };
    default:
      return state;
  }
}

const initialState: State = {
  board: INITIAL_BOARD.map((row) => [...row]) as Board,
  turn: 'O',
  winner: '',
};

const LEVELS: { id: CpuLevel; label: string }[] = [
  { id: 'easy', label: '쉬움' },
  { id: 'medium', label: '보통' },
  { id: 'hard', label: '어려움' },
];

function TicTacToeGame() {
  const [level, setLevel] = useState<CpuLevel>('medium');
  const [wins, setWins] = useState(() => Number(readRecord('tic-tac-toe') ?? 0));
  const [state, dispatch] = useReducer(reducer, initialState);
  const countedRef = useRef(false);

  const human: Player = 'O';
  const cpu: Player = 'X';
  const highlight =
    state.winner && state.winner !== 'draw'
      ? winningLine(state.board, state.winner)
      : null;
  const highlightSet = new Set(highlight?.map(([r, c]) => `${r},${c}`) ?? []);

  useEffect(() => {
    if (!state.winner) {
      countedRef.current = false;
      return;
    }
    if (state.winner === human && !countedRef.current) {
      countedRef.current = true;
      setWins((w) => {
        const n = w + 1;
        writeRecord('tic-tac-toe', String(n));
        return n;
      });
    }
  }, [state.winner, human]);

  useEffect(() => {
    if (state.winner !== '' || state.turn !== cpu) {
      return;
    }
    const t = window.setTimeout(() => {
      const move = pickCpuMove(state.board, cpu, human, level);
      if (move) {
        dispatch({ type: 'CPU', row: move[0], col: move[1] });
      }
    }, 320);
    return () => clearTimeout(t);
  }, [state.board, state.turn, state.winner, level, cpu, human]);

  const onCell = (row: number, col: number) => {
    if (state.winner || state.turn !== human) {
      return;
    }
    dispatch({ type: 'CLICK', row, col });
  };

  return (
    <div className="game-panel">
      <label>
        CPU 난이도{' '}
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as CpuLevel)}
        >
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
      <p className="game-record-line">내 차례 O · CPU X · 누적 승리 {wins}</p>
      <table className={`ttt-board ${state.winner ? 'ttt-board--over' : ''}`}>
        <tbody>
          {state.board.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => {
                const winCell = highlightSet.has(`${rowIndex},${colIndex}`);
                return (
                  <td
                    key={colIndex}
                    className={winCell ? 'ttt-win' : undefined}
                    onClick={() => onCell(rowIndex, colIndex)}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {state.winner && (
        <div className="game-panel__message game-feedback-pop">
          {state.winner === 'draw' ? '무승부입니다.' : `승리: ${state.winner}`}
        </div>
      )}
      {state.winner && (
        <button type="button" onClick={() => dispatch({ type: 'RESET' })}>
          다시 하기
        </button>
      )}
      {!state.winner && <div>차례: {state.turn}</div>}
    </div>
  );
}

export default TicTacToeGame;