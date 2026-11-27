import { useReducer } from 'react';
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

type Action = { type: 'CLICK'; row: number; col: number } | { type: 'RESET' };

function reducer(state: State, action: Action): State {
  if (state.winner !== '' && action.type === 'CLICK') {
    return state;
  }

  switch (action.type) {
    case 'CLICK': {
      if (state.board[action.row][action.col] !== '') {
        return state;
      }
      const board = state.board.map((row) => [...row]);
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
        board: INITIAL_BOARD.map((row) => [...row]),
        turn: 'O',
        winner: '',
      };
    default:
      return state;
  }
}

const initialState: State = {
  board: INITIAL_BOARD.map((row) => [...row]),
  turn: 'O',
  winner: '',
};

function TicTacToeGame() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div className="game-panel">
      <table>
        <tbody>
          {state.board.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => (
                <td
                  key={colIndex}
                  onClick={() =>
                    dispatch({ type: 'CLICK', row: rowIndex, col: colIndex })
                  }
                  style={{
                    border: '1px solid var(--color-border)',
                    width: 80,
                    height: 80,
                    textAlign: 'center',
                    fontSize: '1.5rem',
                    cursor: state.winner ? 'default' : 'pointer',
                  }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {state.winner && (
        <div>
          승리자: {state.winner === 'draw' ? '무승부입니다.' : state.winner}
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