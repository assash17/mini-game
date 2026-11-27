import {
  BOARD_BOTTOM,
  BOARD_H,
  BOARD_LEFT,
  BOARD_RIGHT,
  BOARD_TOP,
  BOARD_W,
  CELL,
  COLS,
  ROWS,
  WORLD_H,
  WORLD_W,
} from '../physics/config';
import { PIECE_LABEL, sideDisplayName } from '../logic/formation';
import { fallBounds } from '../logic/rules';
import { getPieceRadius, PIECE_SIDES } from '../logic/pieceSpec';
import type { JanggiFlickTuning } from '../physics/tuning';
import type { AimPreview, PieceState, Side, Winner } from '../logic/types';

const SIDE_COLOR: Record<Side, string> = {
  han: '#c53030',
  cho: '#2b6cb0',
};

function pieceLabel(piece: PieceState): string {
  if (piece.kind === 'general') {
    return sideDisplayName(piece.side);
  }
  return PIECE_LABEL[piece.kind];
}

const WOOD_FILL = '#d4a574';
const WOOD_LINE = '#5c4a32';
const WOOD_EDGE = '#3d2f1f';

function drawGrid(ctx: CanvasRenderingContext2D) {
  const { left, top, width, height } = fallBounds;

  ctx.fillStyle = WOOD_FILL;
  ctx.fillRect(left, top, width, height);

  ctx.strokeStyle = WOOD_LINE;
  ctx.lineWidth = 1.5;

  for (let c = 0; c < COLS; c++) {
    const x = BOARD_LEFT + c * CELL;
    ctx.beginPath();
    ctx.moveTo(x, BOARD_TOP);
    ctx.lineTo(x, BOARD_BOTTOM);
    ctx.stroke();
  }
  for (let r = 0; r < ROWS; r++) {
    const y = BOARD_TOP + r * CELL;
    ctx.beginPath();
    ctx.moveTo(BOARD_LEFT, y);
    ctx.lineTo(BOARD_RIGHT, y);
    ctx.stroke();
  }

  const palace = (topRow: number, bottomRow: number) => {
    const x0 = BOARD_LEFT + 3 * CELL;
    const x1 = BOARD_LEFT + 5 * CELL;
    const y0 = BOARD_TOP + topRow * CELL;
    const y1 = BOARD_TOP + bottomRow * CELL;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y0);
    ctx.lineTo(x0, y1);
    ctx.stroke();
  };
  palace(0, 2);
  palace(ROWS - 3, ROWS - 1);

  ctx.strokeStyle = WOOD_EDGE;
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, width, height);

  ctx.strokeStyle = WOOD_LINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(BOARD_LEFT, BOARD_TOP, BOARD_W, BOARD_H);
}

function drawRegularPiece(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation = 0
) {
  const step = (Math.PI * 2) / PIECE_SIDES;
  ctx.beginPath();
  for (let i = 0; i < PIECE_SIDES; i += 1) {
    const a = rotation + step * i;
    const px = x + radius * Math.cos(a);
    const py = y + radius * Math.sin(a);
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  power: number,
  color: string,
  pieceRadius: number,
  tuning: JanggiFlickTuning
) {
  const len = tuning.arrowMaxLen * Math.min(power, tuning.maxPower);
  if (len < 4) {
    return;
  }
  // 화살표 꼬리: 당김 반대쪽(발사 역방향)에서 시작
  const tailX = x - Math.cos(angle) * (pieceRadius * 0.35);
  const tailY = y - Math.sin(angle) * (pieceRadius * 0.35);
  const tx = x + Math.cos(angle) * len;
  const ty = y + Math.sin(angle) * len;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  const head = 10;
  const a1 = angle + Math.PI * 0.85;
  const a2 = angle - Math.PI * 0.85;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx + Math.cos(a1) * head, ty + Math.sin(a1) * head);
  ctx.lineTo(tx + Math.cos(a2) * head, ty + Math.sin(a2) * head);
  ctx.closePath();
  ctx.fill();
}

export type DrawPiece = PieceState & { x: number; y: number; angle: number };

export type DrawFrameOptions = {
  pieces: DrawPiece[];
  aim: AimPreview;
  previewShot: AimPreview;
  tuning: JanggiFlickTuning;
  winner: Winner;
};

function drawWinnerOverlay(ctx: CanvasRenderingContext2D, winner: Winner) {
  if (!winner) {
    return;
  }

  const { left, top, width, height } = fallBounds;
  const cx = left + width / 2;
  const cy = top + height / 2;

  let text = '무승부';
  let textFill = '#94a3b8';
  if (winner === 'han') {
    text = '漢 승리!';
    textFill = SIDE_COLOR.han;
  } else if (winner === 'cho') {
    text = '楚 승리!';
    textFill = SIDE_COLOR.cho;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(left, top, width, height);

  const fontSize = Math.max(32, Math.round(CELL * 0.72));
  ctx.font = `bold ${fontSize}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(3, fontSize * 0.1);
  ctx.fillStyle = textFill;
  ctx.strokeText(text, cx, cy);
  ctx.fillText(text, cx, cy);
  ctx.restore();
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  options: DrawFrameOptions
) {
  ctx.clearRect(0, 0, WORLD_W, WORLD_H);
  ctx.fillStyle = '#1a2332';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  drawGrid(ctx);

  for (const piece of options.pieces) {
    if (!piece.alive) {
      continue;
    }
    const radius = getPieceRadius(piece.kind);
    const fill = SIDE_COLOR[piece.side];
    drawRegularPiece(ctx, piece.x, piece.y, radius, piece.angle);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#1a202c';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${radius * 0.95}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pieceLabel(piece), piece.x, piece.y);
  }

  if (options.aim) {
    const p = options.pieces.find((x) => x.id === options.aim!.pieceId);
    if (p) {
      const color =
        options.aim.power / options.tuning.maxPower > 0.85
          ? '#f6ad55'
          : 'rgba(61, 139, 253, 0.95)';
      drawArrow(
        ctx,
        p.x,
        p.y,
        options.aim.angle,
        options.aim.power,
        color,
        getPieceRadius(p.kind),
        options.tuning
      );
    }
  }

  if (options.previewShot) {
    const p = options.pieces.find((x) => x.id === options.previewShot!.pieceId);
    if (p) {
      drawArrow(
        ctx,
        p.x,
        p.y,
        options.previewShot.angle,
        options.previewShot.power,
        'rgba(246, 173, 85, 0.85)',
        getPieceRadius(p.kind),
        options.tuning
      );
    }
  }

  if (options.winner) {
    drawWinnerOverlay(ctx, options.winner);
  }
}

export function fitCanvas(
  canvas: HTMLCanvasElement,
  maxCssWidth: number
): { scale: number; cssW: number; cssH: number } {
  const ratio = WORLD_W / WORLD_H;
  const cssW = Math.min(maxCssWidth, WORLD_W);
  const cssH = cssW / ratio;
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const scale = canvas.width / WORLD_W;
  return { scale, cssW, cssH };
}

export function clientToWorld(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const nx = (clientX - rect.left) / rect.width;
  const ny = (clientY - rect.top) / rect.height;
  return { x: nx * WORLD_W, y: ny * WORLD_H };
}