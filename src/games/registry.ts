import { lazy, type ComponentType } from 'react';

export type GameMeta = {
  id: string;
  slug: string;
  title: string;
  description: string;
  component: ComponentType;
};

const load = (factory: () => Promise<{ default: ComponentType }>) =>
  lazy(factory);

export const gameRegistry: GameMeta[] = [
  {
    id: 'word-connect',
    slug: 'word-connect',
    title: '끝말잇기',
    description: '이전 단어의 마지막 글자로 이어지는 단어를 입력하세요.',
    component: load(() => import('./word-connect/WordConnectGame')),
  },
  {
    id: 'number-baseball',
    slug: 'number-baseball',
    title: '숫자야구',
    description: '1~9 중복 없는 3자리 숫자를 맞추세요.',
    component: load(() => import('./number-baseball/NumberBaseballGame')),
  },
  {
    id: 'response-check',
    slug: 'response-check',
    title: '반응속도 체크',
    description: '초록색이 되면 빠르게 클릭해 반응 시간을 재세요.',
    component: load(() => import('./response-check/ResponseCheckGame')),
  },
  {
    id: 'rock-paper-scissors',
    slug: 'rock-paper-scissors',
    title: '가위바위보',
    description: '순환하는 컴퓨터 손을 보고 승부를 내세요.',
    component: load(() => import('./rock-paper-scissors/RockPaperScissorsGame')),
  },
  {
    id: 'lotto',
    slug: 'lotto',
    title: '로또추첨기',
    description: '1~45 번호 중 당첨·보너스 번호를 추첨합니다.',
    component: load(() => import('./lotto/LottoGame')),
  },
  {
    id: 'tic-tac-toe',
    slug: 'tic-tac-toe',
    title: '틱택토',
    description: '3×3 보드에서 O와 X가 번갈아 승부합니다.',
    component: load(() => import('./tic-tac-toe/TicTacToeGame')),
  },
  {
    id: 'mine-sweeper',
    slug: 'mine-sweeper',
    title: '지뢰찾기',
    description: '지뢰를 피해 모든 안전한 칸을 열어보세요.',
    component: load(() => import('./mine-sweeper/MineSweeperGame')),
  },
];

export function getGameBySlug(slug: string): GameMeta | undefined {
  return gameRegistry.find((g) => g.slug === slug);
}