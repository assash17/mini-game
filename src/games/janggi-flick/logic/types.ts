export type Side = 'han' | 'cho';

export type PieceKind =
  | 'general'
  | 'guard'
  | 'elephant'
  | 'horse'
  | 'chariot'
  | 'cannon'
  | 'soldier';

export type Difficulty = 'practice' | 'easy' | 'medium' | 'hard';

export type Phase = 'Aiming' | 'Simulating' | 'CpuThinking' | 'GameOver';

export type Winner = Side | 'draw' | null;

export type PieceState = {
  id: string;
  side: Side;
  kind: PieceKind;
  alive: boolean;
  bodyId: number | null;
};

export type AimPreview = {
  pieceId: string;
  power: number;
  angle: number;
} | null;

export type ShotPlan = {
  pieceId: string;
  power: number;
  angle: number;
};