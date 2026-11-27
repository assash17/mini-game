import { useReducer, useRef } from 'react';
import './response-check.css';

type Status = 'waiting' | 'ready' | 'now';

type State = {
  status: Status;
  message: string;
  results: number[];
};

type Action =
  | { type: 'READY' }
  | { type: 'NOW' }
  | { type: 'WAITING'; message: string; appendMs?: number };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'READY':
      return {
        ...state,
        status: 'ready',
        message: '초록색이 되면 클릭하세요.',
      };
    case 'NOW':
      return { ...state, status: 'now', message: '지금 클릭!' };
    case 'WAITING': {
      const results = action.appendMs
        ? [...state.results, action.appendMs]
        : state.results;
      return {
        status: 'waiting',
        message: action.message,
        results,
      };
    }
    default:
      return state;
  }
}

const initialState: State = {
  status: 'waiting',
  message: '클릭해서 시작하세요',
  results: [],
};

const MAX_DELAY_MS = 3000;

function ResponseCheckGame() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const delayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTime = useRef<number | null>(null);

  const onScreenClick = () => {
    if (state.status === 'waiting') {
      dispatch({ type: 'READY' });
      delayTimer.current = setTimeout(() => {
        dispatch({ type: 'NOW' });
        startTime.current = Date.now();
      }, Math.floor(Math.random() * MAX_DELAY_MS));
    } else if (state.status === 'ready') {
      if (delayTimer.current) {
        clearTimeout(delayTimer.current);
      }
      dispatch({
        type: 'WAITING',
        message: '초록색이 된 후에 클릭하셔야 합니다.',
      });
    } else if (state.status === 'now' && startTime.current !== null) {
      const ms = Date.now() - startTime.current;
      startTime.current = null;
      dispatch({
        type: 'WAITING',
        message: '클릭해서 시작하세요',
        appendMs: ms,
      });
    }
  };

  const average =
    state.results.length > 0
      ? Math.round(state.results.reduce((a, c) => a + c, 0) / state.results.length)
      : null;

  return (
    <div className="game-panel">
      <button
        type="button"
        className={`response-screen response-screen--${state.status}`}
        onClick={onScreenClick}
      >
        {state.message}
      </button>
      {state.results.length > 0 && (
        <ol>
          {state.results.map((r, i) => (
            <li key={i}>
              <b>반응속도: {r}ms</b>
            </li>
          ))}
        </ol>
      )}
      {average !== null && <div>평균 반응 속도: {average}ms</div>}
    </div>
  );
}

export default ResponseCheckGame;