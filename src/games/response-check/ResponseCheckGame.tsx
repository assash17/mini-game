import { useReducer, useRef } from 'react';
import { recordBestMs } from '@/lib/gameRecords';
import './response-check.css';

const SESSION_ROUNDS = 5;
const MAX_DELAY_MS = 3000;

type Status = 'idle' | 'ready' | 'now' | 'done';

type State = {
  status: Status;
  message: string;
  round: number;
  results: number[];
  earlyClicks: number;
  bestEver: number | null;
};

type Action =
  | { type: 'ARM' }
  | { type: 'READY' }
  | { type: 'NOW' }
  | { type: 'EARLY' }
  | { type: 'HIT'; ms: number }
  | { type: 'RESET' };

function loadBest(): number | null {
  try {
    const v = localStorage.getItem('mini-game-record:response-check');
    return v ? Number(v) : null;
  } catch {
    return null;
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ARM':
      return {
        ...state,
        status: 'ready',
        message: '초록색이 되면 클릭하세요.',
        round: state.round,
      };
    case 'READY':
      return { ...state, status: 'ready', message: '기다리세요…' };
    case 'NOW':
      return { ...state, status: 'now', message: '지금 클릭!' };
    case 'EARLY':
      return {
        ...state,
        status: 'idle',
        message: '너무 빨랐습니다. 다시 시작하세요.',
        earlyClicks: state.earlyClicks + 1,
      };
    case 'HIT': {
      const results = [...state.results, action.ms];
      const round = results.length;
      let bestEver = state.bestEver;
      if (recordBestMs('response-check', action.ms)) {
        bestEver = action.ms;
      } else if (bestEver === null || action.ms < bestEver) {
        bestEver = action.ms;
      }
      if (round >= SESSION_ROUNDS) {
        return {
          ...state,
          status: 'done',
          message: '5회 측정 완료',
          results,
          round,
          bestEver,
        };
      }
      return {
        ...state,
        status: 'idle',
        message: `다음 라운드 (${round}/${SESSION_ROUNDS}) — 클릭해서 시작`,
        results,
        round,
        bestEver,
      };
    }
    case 'RESET':
      return {
        ...initialState,
        bestEver: loadBest(),
      };
    default:
      return state;
  }
}

const initialState: State = {
  status: 'idle',
  message: `클릭해서 시작 (${SESSION_ROUNDS}회)`,
  round: 0,
  results: [],
  earlyClicks: 0,
  bestEver: loadBest(),
};

function ResponseCheckGame() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const delayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTime = useRef<number | null>(null);

  const clearDelay = () => {
    if (delayTimer.current) {
      clearTimeout(delayTimer.current);
      delayTimer.current = null;
    }
  };

  const onScreenClick = () => {
    if (state.status === 'done') {
      return;
    }
    if (state.status === 'idle') {
      dispatch({ type: 'ARM' });
      dispatch({ type: 'READY' });
      delayTimer.current = setTimeout(() => {
        dispatch({ type: 'NOW' });
        startTime.current = Date.now();
      }, Math.floor(Math.random() * MAX_DELAY_MS) + 400);
    } else if (state.status === 'ready') {
      clearDelay();
      dispatch({ type: 'EARLY' });
    } else if (state.status === 'now' && startTime.current !== null) {
      const ms = Date.now() - startTime.current;
      startTime.current = null;
      clearDelay();
      dispatch({ type: 'HIT', ms });
    }
  };

  const resetSession = () => {
    clearDelay();
    startTime.current = null;
    dispatch({ type: 'RESET' });
  };

  const average =
    state.results.length > 0
      ? Math.round(state.results.reduce((a, c) => a + c, 0) / state.results.length)
      : null;
  const best =
    state.results.length > 0 ? Math.min(...state.results) : null;

  return (
    <div className="game-panel">
      <button
        type="button"
        className={`response-screen response-screen--${
          state.status === 'now' ? 'now' : state.status === 'ready' ? 'ready' : 'waiting'
        }`}
        onClick={onScreenClick}
        aria-live="polite"
      >
        {state.message}
      </button>
      {state.bestEver !== null && (
        <p className="game-record-line">개인 최고 {state.bestEver}ms</p>
      )}
      {state.results.length > 0 && (
        <ol>
          {state.results.map((r, i) => (
            <li key={i}>
              <b>
                {i + 1}회: {r}ms
              </b>
            </li>
          ))}
        </ol>
      )}
      {average !== null && (
        <div>
          평균 {average}ms · 이번 최고 {best}ms
        </div>
      )}
      {state.status === 'done' && (
        <button type="button" onClick={resetSession}>
          새 세션
        </button>
      )}
    </div>
  );
}

export default ResponseCheckGame;