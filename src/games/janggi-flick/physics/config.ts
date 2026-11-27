export const COLS = 9;
export const ROWS = 10;

/**
 * 실제 장기판: 가로·세로 격자 간격 약 5.0~5.8cm (평균 5.5cm).
 * UI는 예전 대비 1.5× 확대 — 1px ≈ 5.5/72 ≈ 0.076cm.
 */
export const REAL_CELL_CM = 5.5;
const LEGACY_CELL = 48;
const BOARD_SCALE = 1.5;

export const CELL = Math.round(LEGACY_CELL * BOARD_SCALE);

export const BOARD_W = CELL * (COLS - 1);
export const BOARD_H = CELL * (ROWS - 1);

/** 졸(兵) 약 2.85cm 지름 → 반지름 1.425cm (칸 대비 지름 ≈ 52%) */
export const REAL_SOLDIER_RADIUS_CM = 1.425;
export const PIECE_R = CELL * (REAL_SOLDIER_RADIUS_CM / REAL_CELL_CM);

export const PAD = Math.round(24 * BOARD_SCALE);

export const WORLD_W = BOARD_W + PAD * 2;
export const WORLD_H = BOARD_H + PAD * 2;

export const BOARD_LEFT = PAD;
export const BOARD_TOP = PAD;
export const BOARD_RIGHT = PAD + BOARD_W;
export const BOARD_BOTTOM = PAD + BOARD_H;

/** 최대 당김 ≈ 5칸 (손가락 당김 거리), power 2는 그 2배까지 */
export const MAX_PULL = CELL * 5;
export const MAX_LATERAL = Math.round(100 * BOARD_SCALE);
export const MAX_AIM_OFFSET = 0.9;
export const MIN_POWER = 0.08;
export const MAX_POWER = 2;

/**
 * 손가락 튕김: 가벼운 졸이 판 가로(~44cm)를 약 0.5~0.7초에 건너는 수준 (px/틱 @60Hz).
 */
export const MAX_SPEED = 28;
export const MAX_SHOT_SPEED = MAX_SPEED * MAX_POWER;
export const MIN_SHOT_SPEED = 2.4;

/** 연쇄 충돌 속도 제한 (최대 슛의 1.22배) */
export const VELOCITY_CAP = Math.round(MAX_SHOT_SPEED * 1.22);

export const REST_SPEED = 0.1;
export const REST_ANGULAR = 0.06;
export const REST_FRAMES_REQUIRED = 14;
export const SIM_MAX_FRAMES = 540;

export const MAX_TURNS = 120;

/**
 * 목각 조각·유칠/옻칠 판면 (얼음판 X).
 * Matter에는 바닥 바디가 없어 frictionAir + TABLE_DRAG 로 판면 마찰을 보완.
 */
export const PIECE_FRICTION = 0.44;
export const PIECE_FRICTION_STATIC = 0.82;
/** 슬라이드 감쇠 — 낮을수록 미끄러움 (판면+미세 공기) */
export const PIECE_FRICTION_AIR = 0.078;
/** 목각 직격: 작용·반작용(튕김)이 보이되 과한 탄공은 아님 */
export const PIECE_RESTITUTION = 0.34;

/** 매 틱 판면 감속 — 속도 구간별 (빠를수록 약하게, 충돌 직후 밀려남 유지) */
export const TABLE_DRAG_FAST = 0.998;
export const TABLE_DRAG_FAST_MIN_SPEED = 11;
export const TABLE_DRAG_MID = 0.994;
export const TABLE_DRAG_MID_MIN_SPEED = 3;
export const TABLE_DRAG_SLOW = 0.991;
export const TABLE_DRAG_SLOW_MUL = 0.945;
export const TABLE_DRAG_SPEED_BREAK = 2.6;
export const TABLE_ANGULAR_DRAG = 0.965;

/** 졸 질량 목표 ~10g에 맞춘 밀도 (Octagon 면적 기준) */
const OCTAGON_AREA_FACTOR = 4 * Math.sin(Math.PI / 8);
const SOLDIER_AREA = OCTAGON_AREA_FACTOR * PIECE_R * PIECE_R;
const TARGET_SOLDIER_MASS_G = 10;
export const PIECE_DENSITY = TARGET_SOLDIER_MASS_G / SOLDIER_AREA;

export const ARROW_MAX_LEN = Math.round(120 * BOARD_SCALE);

export const CPU_DELAY_MS = 550;
export const CPU_PREVIEW_MS = 400;