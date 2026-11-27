import { lazy, type ComponentType } from 'react';
import { formatRecordSeconds, readRecord } from '@/lib/gameRecords';

export type GameCategory =
  | 'arcade'
  | 'puzzle'
  | 'board'
  | 'reflex'
  | 'casual';

export const CATEGORY_LABEL: Record<GameCategory, string> = {
  arcade: '아케이드',
  puzzle: '퍼즐',
  board: '보드',
  reflex: '반응·기억',
  casual: '운·언어',
};

export const CATEGORY_ORDER: GameCategory[] = [
  'arcade',
  'puzzle',
  'board',
  'reflex',
  'casual',
];

export type GameMeta = {
  id: string;
  slug: string;
  title: string;
  category: GameCategory;
  description: string;
  estimate: string;
  /** 보드·모드 규격 (하단 메타) */
  spec?: string;
  /** 제한 시간·회차·승점 등 (하단 메타) */
  limit?: string;
  /** 미완성이어도 플레이 가능 — 홈·게임 화면에 개발 중 표시 */
  inDevelopment?: boolean;
  recordHint?: (value: string | null) => string | null;
  component: ComponentType;
};

export const DEVELOPMENT_BADGE_LABEL = '개발 중';
export const DEVELOPMENT_NOTICE =
  '개발 중입니다. 기능은 동작하지만 내용·규칙이 바뀔 수 있습니다.';

const load = (factory: () => Promise<{ default: ComponentType }>) =>
  lazy(factory);

export const gameRegistry: GameMeta[] = [
  {
    id: 'janggi-flick',
    slug: 'janggi-flick',
    title: '장기 알까기',
    category: 'arcade',
    description: '장기알을 밀어 상대 알을 판 밖으로 보내세요.',
    estimate: '약 5~10분',
    recordHint: (v) => (v ? `승리 ${v}회` : null),
    component: load(() => import('./janggi-flick/JanggiFlickGame')),
  },
  {
    id: 'brick-breaker',
    slug: 'brick-breaker',
    title: '벽돌깨기',
    category: 'arcade',
    description: '패들로 공을 튕겨 벽돌을 모두 부수세요.',
    estimate: '약 3~8분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./brick-breaker/BrickBreakerGame')),
  },
  {
    id: 'tetris',
    slug: 'tetris',
    title: '테트리스',
    category: 'arcade',
    description: '줄을 채워 없애며 점수를 올리세요.',
    estimate: '약 5~15분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./tetris/TetrisGame')),
  },
  {
    id: 'bullet-dodge',
    slug: 'bullet-dodge',
    title: '총알 피하기',
    category: 'arcade',
    description: '방향키로 비행기를 조종해 사방의 총알을 피하세요.',
    estimate: '약 1~5분',
    recordHint: (v) => (v ? `최장 생존 ${formatRecordSeconds(Number(v))}` : null),
    component: load(() => import('./bullet-dodge/BulletDodgeGame')),
  },
  {
    id: 'snake',
    slug: 'snake',
    title: '스네이크',
    category: 'arcade',
    description: '방향키로 뱀을 움직여 먹이를 먹으세요.',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./snake/SnakeGame')),
  },
  {
    id: 'flappy',
    slug: 'flappy',
    title: '플래피 점프',
    category: 'arcade',
    description: '파이프 사이를 날며 최고 점수에 도전하세요.',
    estimate: '약 1~3분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./flappy/FlappyGame')),
  },
  {
    id: 'space-invaders',
    slug: 'space-invaders',
    title: '우주 침략자',
    category: 'arcade',
    description: '침략자를 맞추고 웨이브를 돌파하세요.',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./space-invaders/SpaceInvadersGame')),
  },
  {
    id: 'pong',
    slug: 'pong',
    title: '팽',
    category: 'arcade',
    description: 'CPU와 팽 대결을 펼치세요.',
    limit: '5점 선승',
    estimate: '약 2~4분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./pong/PongGame')),
  },
  {
    id: 'mine-sweeper',
    slug: 'mine-sweeper',
    title: '지뢰찾기',
    category: 'puzzle',
    description: '프리셋 난이도, 첫 클릭은 항상 안전합니다.',
    estimate: '약 3~15분',
    recordHint: (v) => (v ? `초급 최단 ${formatRecordSeconds(Number(v))}` : null),
    component: load(() => import('./mine-sweeper/MineSweeperGame')),
  },
  {
    id: 'card-match',
    slug: 'card-match',
    title: '카드 짝 맞추기',
    category: 'puzzle',
    description: '같은 그림 카드를 짝지으세요.',
    spec: '쉬움 보드',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `쉬움 최단 ${formatRecordSeconds(Number(v))}` : null),
    component: load(() => import('./card-match/CardMatchGame')),
  },
  {
    id: 'number-baseball',
    slug: 'number-baseball',
    title: '숫자야구',
    category: 'puzzle',
    description: '1~9 중복 없는 3자리 숫자를 맞추세요.',
    estimate: '약 3~8분',
    recordHint: (v) => (v ? `최소 시도 ${v}번` : null),
    component: load(() => import('./number-baseball/NumberBaseballGame')),
  },
  {
    id: 'tile-2048',
    slug: 'tile-2048',
    title: '2048',
    category: 'puzzle',
    description: '방향키로 타일을 합쳐 2048에 도전하세요.',
    estimate: '약 3~10분',
    recordHint: (v) => (v ? `최고 타일 ${v}` : null),
    component: load(() => import('./tile-2048/Tile2048Game')),
  },
  {
    id: 'sum-ten',
    slug: 'sum-ten',
    title: '사과게임',
    category: 'puzzle',
    description: '숫자를 골라 합이 10이 되면 제거하세요.',
    spec: '합 10',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `최고 ${v}점` : null),
    component: load(() => import('./sum-ten/SumTenGame')),
  },
  {
    id: 'sudoku-mini',
    slug: 'sudoku-mini',
    title: '미니 스도쿠',
    category: 'puzzle',
    description: '빈 칸에 숫자를 채워 규칙을 맞추세요.',
    spec: '6×6',
    estimate: '약 3~8분',
    recordHint: (v) => (v ? `쉬움 최단 ${formatRecordSeconds(Number(v))}` : null),
    component: load(() => import('./sudoku-mini/SudokuMiniGame')),
  },
  {
    id: 'lights-out',
    slug: 'lights-out',
    title: '라이츠 아웃',
    category: 'puzzle',
    description: '불을 모두 끄는 최소 클릭에 도전하세요.',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `최소 ${v}클릭` : null),
    component: load(() => import('./lights-out/LightsOutGame')),
  },
  {
    id: 'slide-15',
    slug: 'slide-15',
    title: '15 퍼즐',
    category: 'puzzle',
    description: '타일을 밀어 1~15를 순서대로 맞추세요.',
    estimate: '약 2~8분',
    recordHint: (v) => (v ? `최단 ${formatRecordSeconds(Number(v))}` : null),
    component: load(() => import('./slide-15/Slide15Game')),
  },
  {
    id: 'tic-tac-toe',
    slug: 'tic-tac-toe',
    title: '틱택토',
    category: 'board',
    description: 'CPU와 승부하고, 난이도를 선택하세요.',
    spec: '3×3',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `승리 ${v}판` : null),
    component: load(() => import('./tic-tac-toe/TicTacToeGame')),
  },
  {
    id: 'gomoku',
    slug: 'gomoku',
    title: '오목',
    category: 'board',
    description: '흑으로 5목을 먼저 완성하면 승리합니다.',
    spec: '9×9',
    estimate: '약 3~8분',
    recordHint: (v) => (v ? `승리 ${v}회` : null),
    component: load(() => import('./gomoku/GomokuGame')),
  },
  {
    id: 'connect-four',
    slug: 'connect-four',
    title: '커넥트 포',
    category: 'board',
    description: '말을 놓아 가로·세로·대각으로 네 개를 이으세요.',
    spec: '7×6',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `승리 ${v}회` : null),
    component: load(() => import('./connect-four/ConnectFourGame')),
  },
  {
    id: 'reversi',
    slug: 'reversi',
    title: '오델로',
    category: 'board',
    description: '흑으로 CPU와 오델로 대결을 펼치세요.',
    spec: '6×6',
    estimate: '약 3~8분',
    recordHint: (v) => (v ? `승리 ${v}회` : null),
    component: load(() => import('./reversi/ReversiGame')),
  },
  {
    id: 'battleship',
    slug: 'battleship',
    title: '해적왕',
    category: 'board',
    description: '적 함선을 모두 격침하세요.',
    spec: '5×5',
    estimate: '약 2~5분',
    recordHint: (v) => (v ? `승리 최소 ${v}턴` : null),
    component: load(() => import('./battleship/BattleshipGame')),
  },
  {
    id: 'response-check',
    slug: 'response-check',
    title: '반응속도 체크',
    category: 'reflex',
    description: '신호가 뜨면 최대한 빠르게 반응하세요.',
    limit: '5회 측정',
    estimate: '약 1분',
    recordHint: (v) => (v ? `최고 ${v}ms` : null),
    component: load(() => import('./response-check/ResponseCheckGame')),
  },
  {
    id: 'rock-paper-scissors',
    slug: 'rock-paper-scissors',
    title: '가위바위보',
    category: 'reflex',
    description: '타이밍에 맞춰 컴퓨터를 이기세요.',
    limit: '3판 2선승',
    estimate: '약 2분',
    recordHint: (v) => (v ? `최고 연승 ${v}` : null),
    component: load(() => import('./rock-paper-scissors/RockPaperScissorsGame')),
  },
  {
    id: 'simon',
    slug: 'simon',
    title: '기억력 게임',
    category: 'reflex',
    description: 'Simon 패턴을 순서대로 따라 하세요.',
    estimate: '약 1~3분',
    recordHint: (v) => (v ? `최고 ${v}단계` : null),
    component: load(() => import('./simon/SimonGame')),
  },
  {
    id: 'whack-a-mole',
    slug: 'whack-a-mole',
    title: '두더지 잡기',
    category: 'reflex',
    description: '나타나는 두더지를 빠르게 잡으세요.',
    limit: '30초',
    estimate: '약 1분',
    recordHint: (v) => (v ? `최다 ${v}마리` : null),
    component: load(() => import('./whack-a-mole/WhackAMoleGame')),
  },
  {
    id: 'stroop',
    slug: 'stroop',
    title: '색 이름 맞추기',
    category: 'reflex',
    description: '글자 뜻과 칠한 색이 같은지 판별하세요.',
    limit: '30초',
    estimate: '약 1분',
    recordHint: (v) => (v ? `최다 정답 ${v}개` : null),
    component: load(() => import('./stroop/StroopGame')),
  },
  {
    id: 'word-connect',
    slug: 'word-connect',
    title: '끝말잇기',
    category: 'casual',
    description: '사전 단어로 끝말잇기, 연속 성공에 도전하세요.',
    estimate: '약 2~5분',
    inDevelopment: true,
    recordHint: (v) => (v ? `최고 연속 ${v}번` : null),
    component: load(() => import('./word-connect/WordConnectGame')),
  },
  {
    id: 'lotto',
    slug: 'lotto',
    title: '로또추첨기',
    category: 'casual',
    description: '내 번호를 고르고 당첨 개수를 맞춰 보세요.',
    estimate: '약 1분',
    recordHint: (v) => (v ? `최고 적중 ${v}개` : null),
    component: load(() => import('./lotto/LottoGame')),
  },
  {
    id: 'typing-30',
    slug: 'typing-30',
    title: '타자',
    category: 'casual',
    description: '제시된 문장을 빠르고 정확하게 입력하세요. 한글은 두벌식 자소, 영어는 문자 기준입니다.',
    limit: '30초',
    estimate: '약 1분',
    recordHint: () => {
      const ko = readRecord('typing-30-ko');
      const en = readRecord('typing-30-en');
      const parts: string[] = [];
      if (ko) {
        parts.push(`한글 ${ko}타`);
      }
      if (en) {
        parts.push(`영어 ${en}타`);
      }
      return parts.length ? parts.join(' · ') : null;
    },
    component: load(() => import('./typing-30/Typing30Game')),
  },
  {
    id: 'hangul-quiz',
    slug: 'hangul-quiz',
    title: '초성 퀴즈',
    category: 'casual',
    description: '초성과 힌트로 단어를 맞추세요. Space로 힌트를 열 수 있습니다.',
    limit: '30초',
    estimate: '약 1분',
    recordHint: (v) => (v ? `최다 ${v}개` : null),
    component: load(() => import('./hangul-quiz/HangulQuizGame')),
  },
];

export function listGamesByCategory(): Record<GameCategory, GameMeta[]> {
  const out = {} as Record<GameCategory, GameMeta[]>;
  for (const cat of CATEGORY_ORDER) {
    out[cat] = gameRegistry.filter((g) => g.category === cat);
  }
  return out;
}

export function getGameBySlug(slug: string): GameMeta | undefined {
  return gameRegistry.find((g) => g.slug === slug);
}

export type GameMetaSurface = 'card' | 'play';

/** 홈 카드: 예상 소요만 (기록은 카드 하단 별도) */
export function listGameMetaRows(
  game: GameMeta,
  surface: GameMetaSurface = 'play'
): { label: string; value: string }[] {
  if (surface === 'card') {
    return [{ label: '예상 소요', value: game.estimate }];
  }
  const rows: { label: string; value: string }[] = [];
  if (game.spec) {
    rows.push({ label: '규격', value: game.spec });
  }
  if (game.limit) {
    rows.push({ label: '제한', value: game.limit });
  }
  rows.push({ label: '예상 소요', value: game.estimate });
  return rows;
}

export function getRecordDisplay(slug: string): string | null {
  const game = getGameBySlug(slug);
  if (!game?.recordHint) {
    return null;
  }
  return game.recordHint(readRecord(slug));
}