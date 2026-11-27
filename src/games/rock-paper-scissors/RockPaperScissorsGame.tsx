import { useEffect, useReducer, useRef } from 'react';
import {
  compareHands,
  HAND_EMOJI,
  HAND_LABEL,
  type Hand,
  HANDS,
  nextHand,
} from './logic/rsp';

const CYCLE_MS = 100;

type State = {
  computerHand: Hand;
  result: string;
  score: number;
  running: boolean;
};

type Action =
  | { type: 'TICK' }
  | { type: 'START' }
  | { type: 'STOP' }
  | { type: 'OUTCOME'; outcome: 'win' | 'lose' | 'draw' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'TICK':
      return { ...state, computerHand: nextHand(state.computerHand) };
    case 'START':
      return { ...state, running: true };
    case 'STOP':
      return { ...state, running: false };
    case 'OUTCOME': {
      const messages = {
        win: '이겼습니다.',
        lose: '졌습니다.',
        draw: '비겼습니다.',
      };
      const delta = action.outcome === 'win' ? 1 : action.outcome === 'lose' ? -1 : 0;
      return {
        ...state,
        running: false,
        result: messages[action.outcome],
        score: state.score + delta,
      };
    }
    default:
      return state;
  }
}

const initialState: State = {
  computerHand: 'R',
  result: '',
  score: 0,
  running: false,
};

function RockPaperScissorsGame() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!state.running) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => dispatch({ type: 'TICK' }), CYCLE_MS);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.running]);

  const handleStart = () => dispatch({ type: 'START' });

  const handlePick = (player: Hand) => {
    if (!state.running) {
      return;
    }
    dispatch({ type: 'STOP' });
    const outcome = compareHands(player, state.computerHand);
    dispatch({ type: 'OUTCOME', outcome });
  };

  return (
    <div className="game-panel">
      <div>컴퓨터 선택</div>
      <div
        style={{ fontSize: '4rem', lineHeight: 1 }}
        aria-label={HAND_LABEL[state.computerHand]}
      >
        {HAND_EMOJI[state.computerHand]}
      </div>
      <div>내 선택</div>
      {HANDS.map((hand) => (
        <button
          key={hand}
          type="button"
          onClick={() => handlePick(hand)}
          disabled={!state.running}
        >
          {HAND_LABEL[hand]}
        </button>
      ))}
      <button type="button" onClick={handleStart}>
        {state.running ? '진행 중…' : '시작 / 재시작'}
      </button>
      {state.result && <div>{state.result}</div>}
      <div>점수: {state.score}</div>
    </div>
  );
}

export default RockPaperScissorsGame;