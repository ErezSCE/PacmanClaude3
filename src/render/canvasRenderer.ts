import { TILE_SIZE, MazeGrid } from '../engine/maze';
import { DEFAULT_GHOST_COLORS, COLORBLIND_GHOST_COLORS } from '../config/colorPalettes';
import { getSetting } from '../persistence/storage';
import type { Direction, GhostMode, GhostName } from '../types';

/* ------------------------------------------------------------------ */
/*  Color constants                                                    */
/* ------------------------------------------------------------------ */

const WALL_COLOR = '#2121DE';
const WALL_BORDER_COLOR = '#3333FF';
const CORRIDOR_COLOR = '#000000';
const DOT_COLOR = '#FFB8AE';
const PELLET_COLOR = '#FFB8AE';
const TUNNEL_COLOR = '#111111';
const GHOST_HOUSE_COLOR = '#000000';
const GHOST_HOUSE_DOOR_COLOR = '#FFB8FF';
const FRIGHTENED_COLOR = '#2121DE';
const FRIGHTENED_FLASH_WHITE = '#FFFFFF';
const EATEN_EYES_WHITE = '#FFFFFF';
const EATEN_EYES_PUPIL = '#2121DE';

/* ------------------------------------------------------------------ */
/*  Fruit colors / shapes                                              */
/* ------------------------------------------------------------------ */

const FRUIT_COLORS: Record<string, string> = {
  cherry: '#FF0000',
  strawberry: '#FF3366',
  orange: '#FF8800',
  apple: '#00FF00',
  melon: '#00CC00',
  galaxian: '#FFFF00',
  bell: '#FFD700',
  key: '#00CCFF',
};

/* ------------------------------------------------------------------ */
/*  Helper: get active ghost palette                                   */
/* ------------------------------------------------------------------ */

function getGhostPalette(): Record<string, string> {
  const pref = getSetting('colorblind_palette_enabled');
  if (pref === 'true' || pref === '1') {
    return COLORBLIND_GHOST_COLORS;
  }
  return DEFAULT_GHOST_COLORS;
}

/* ------------------------------------------------------------------ */
/*  Direction → rotation angle (radians)                               */
/* ------------------------------------------------------------------ */

function directionToAngle(direction: Direction): number {
  switch (direction) {
    case 'right':
      return 0;
    case 'down':
      return Math.PI / 2;
    case 'left':
      return Math.PI;
    case 'up':
      return (3 * Math.PI) / 2;
  }
}

/* ------------------------------------------------------------------ */
/*  renderMaze                                                         */
/* ------------------------------------------------------------------ */

export interface RenderMazeOptions {
  pelletPulsePhase?: number;
}

/**
 * Renders the full maze onto the given canvas 2D context.
 * Draws walls, corridors, dots, power pellets (with optional pulse),
 * tunnel openings, and the ghost house.
 */
export function renderMaze(
  ctx: CanvasRenderingContext2D,
  maze: MazeGrid,
  options?: RenderMazeOptions,
): void {
  const rows = maze.getRows();
  const grid = maze.getGrid();
  const pulsePhase = options?.pelletPulsePhase ?? 0;

  for (let row = 0; row < rows; row++) {
    const rowLen = grid[row].length;
    for (let col = 0; col < rowLen; col++) {
      const tile = grid[row][col];
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;

      switch (tile.type) {
        case 'wall':
          drawWall(ctx, x, y, maze, row, col);
          break;

        case 'dot':
          ctx.fillStyle = CORRIDOR_COLOR;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if (!tile.eaten) {
            drawDot(ctx, x, y);
          }
          break;

        case 'pellet':
          ctx.fillStyle = CORRIDOR_COLOR;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if (!tile.eaten) {
            drawPellet(ctx, x, y, pulsePhase);
          }
          break;

        case 'tunnel':
          ctx.fillStyle = TUNNEL_COLOR;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          break;

        case 'ghostHouse':
          drawGhostHouse(ctx, x, y, maze, row, col);
          break;

        case 'corridor':
          ctx.fillStyle = CORRIDOR_COLOR;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          break;

        case 'empty':
        default:
          ctx.fillStyle = CORRIDOR_COLOR;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          break;
      }
    }
  }
}

function drawWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  maze: MazeGrid,
  row: number,
  col: number,
): void {
  ctx.fillStyle = WALL_COLOR;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  // Draw border lines on edges adjacent to non-wall tiles
  ctx.strokeStyle = WALL_BORDER_COLOR;
  ctx.lineWidth = 1;

  const top = maze.getTile(row - 1, col);
  const bottom = maze.getTile(row + 1, col);
  const left = maze.getTile(row, col - 1);
  const right = maze.getTile(row, col + 1);

  if (top && top.type !== 'wall') {
    ctx.beginPath();
    ctx.moveTo(x, y + 0.5);
    ctx.lineTo(x + TILE_SIZE, y + 0.5);
    ctx.stroke();
  }
  if (bottom && bottom.type !== 'wall') {
    ctx.beginPath();
    ctx.moveTo(x, y + TILE_SIZE - 0.5);
    ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE - 0.5);
    ctx.stroke();
  }
  if (left && left.type !== 'wall') {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, y);
    ctx.lineTo(x + 0.5, y + TILE_SIZE);
    ctx.stroke();
  }
  if (right && right.type !== 'wall') {
    ctx.beginPath();
    ctx.moveTo(x + TILE_SIZE - 0.5, y);
    ctx.lineTo(x + TILE_SIZE - 0.5, y + TILE_SIZE);
    ctx.stroke();
  }
}

function drawDot(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  const centerX = x + TILE_SIZE / 2;
  const centerY = y + TILE_SIZE / 2;
  const radius = TILE_SIZE * 0.1;

  ctx.fillStyle = DOT_COLOR;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawPellet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pulsePhase: number,
): void {
  const centerX = x + TILE_SIZE / 2;
  const centerY = y + TILE_SIZE / 2;
  // Pulse between 0.25 and 0.4 of TILE_SIZE
  const baseRadius = TILE_SIZE * 0.3;
  const pulseAmount = TILE_SIZE * 0.1;
  const radius = baseRadius + Math.sin(pulsePhase) * pulseAmount;

  ctx.fillStyle = PELLET_COLOR;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawGhostHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  maze: MazeGrid,
  row: number,
  col: number,
): void {
  ctx.fillStyle = GHOST_HOUSE_COLOR;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  // Draw a pink door line at the top of the ghost house if the tile above is not ghostHouse
  const above = maze.getTile(row - 1, col);
  if (above && above.type !== 'ghostHouse') {
    ctx.fillStyle = GHOST_HOUSE_DOOR_COLOR;
    ctx.fillRect(x, y, TILE_SIZE, 2);
  }
}

/* ------------------------------------------------------------------ */
/*  renderPacman                                                       */
/* ------------------------------------------------------------------ */

export interface PacManRenderState {
  x: number;
  y: number;
  direction: Direction;
  mouthAngle: number;
  moving: boolean;
}

/**
 * Renders Pac-Man with chomp animation and directional orientation.
 * mouthAngle ranges from 0 (closed) to ~0.25 (wide open), representing
 * the half-angle of the mouth opening in units of PI.
 */
export function renderPacman(
  ctx: CanvasRenderingContext2D,
  pacman: PacManRenderState,
): void {
  const centerX = pacman.x * TILE_SIZE + TILE_SIZE / 2;
  const centerY = pacman.y * TILE_SIZE + TILE_SIZE / 2;
  const radius = TILE_SIZE * 0.45;
  const baseAngle = directionToAngle(pacman.direction);

  // mouthAngle: 0 = closed, 0.25 = fully open (quarter circle each side)
  const mouthHalf = pacman.mouthAngle * Math.PI;

  ctx.fillStyle = '#FFFF00';
  ctx.beginPath();

  if (mouthHalf < 0.01) {
    // Mouth closed — full circle
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  } else {
    // Draw pac-man with mouth
    ctx.moveTo(centerX, centerY);
    ctx.arc(
      centerX,
      centerY,
      radius,
      baseAngle + mouthHalf,
      baseAngle - mouthHalf + Math.PI * 2,
    );
    ctx.closePath();
  }

  ctx.fill();
}

/* ------------------------------------------------------------------ */
/*  renderGhost                                                        */
/* ------------------------------------------------------------------ */

export interface GhostRenderState {
  x: number;
  y: number;
  name: GhostName;
  direction: Direction;
  mode: GhostMode;
  frightenedTimer: number;
  isFlashing: boolean;
}

/**
 * Renders a ghost with the appropriate visual state:
 * - Normal (chase/scatter): ghost body in palette color with directional eyes
 * - Frightened: solid blue body with simple face
 * - Flashing: alternating blue/white during last 2 seconds of fright
 * - Eaten: eyes only traveling back to ghost house
 */
export function renderGhost(
  ctx: CanvasRenderingContext2D,
  ghost: GhostRenderState,
  paletteOverride?: Record<string, string>,
): void {
  const centerX = ghost.x * TILE_SIZE + TILE_SIZE / 2;
  const centerY = ghost.y * TILE_SIZE + TILE_SIZE / 2;
  const size = TILE_SIZE * 0.9;

  if (ghost.mode === 'eaten') {
    drawGhostEyes(ctx, centerX, centerY, size, ghost.direction);
    return;
  }

  if (ghost.mode === 'frightened') {
    const useWhite = ghost.isFlashing && Math.floor(ghost.frightenedTimer / 8) % 2 === 0;
    const bodyColor = useWhite ? FRIGHTENED_FLASH_WHITE : FRIGHTENED_COLOR;
    drawGhostBody(ctx, centerX, centerY, size, bodyColor);
    drawFrightenedFace(ctx, centerX, centerY, size, useWhite);
    return;
  }

  // Normal mode (chase or scatter)
  const palette = paletteOverride ?? getGhostPalette();
  const color = palette[ghost.name] ?? '#FF0000';
  drawGhostBody(ctx, centerX, centerY, size, color);
  drawGhostEyes(ctx, centerX, centerY, size, ghost.direction);
}

function drawGhostBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
): void {
  const halfW = size / 2;
  const halfH = size / 2;
  const top = cy - halfH;
  const bottom = cy + halfH;
  const left = cx - halfW;
  const right = cx + halfW;

  ctx.fillStyle = color;
  ctx.beginPath();

  // Rounded top (semicircle)
  ctx.arc(cx, top + halfW, halfW, Math.PI, 0, false);

  // Right side down
  ctx.lineTo(right, bottom);

  // Wavy bottom (3 bumps)
  const bumpWidth = size / 3;
  const bumpHeight = size * 0.15;
  for (let i = 0; i < 3; i++) {
    const bx = right - i * bumpWidth;
    ctx.quadraticCurveTo(
      bx - bumpWidth / 2,
      bottom - bumpHeight,
      bx - bumpWidth,
      bottom,
    );
  }

  ctx.closePath();
  ctx.fill();
}

function drawGhostEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  direction: Direction,
): void {
  const eyeRadius = size * 0.14;
  const pupilRadius = size * 0.07;
  const eyeOffsetX = size * 0.18;
  const eyeY = cy - size * 0.08;

  // Pupil offset based on direction
  let pupilDx = 0;
  let pupilDy = 0;
  const pupilShift = size * 0.06;

  switch (direction) {
    case 'right':
      pupilDx = pupilShift;
      break;
    case 'left':
      pupilDx = -pupilShift;
      break;
    case 'up':
      pupilDy = -pupilShift;
      break;
    case 'down':
      pupilDy = pupilShift;
      break;
  }

  // Left eye
  ctx.fillStyle = EATEN_EYES_WHITE;
  ctx.beginPath();
  ctx.arc(cx - eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = EATEN_EYES_PUPIL;
  ctx.beginPath();
  ctx.arc(cx - eyeOffsetX + pupilDx, eyeY + pupilDy, pupilRadius, 0, Math.PI * 2);
  ctx.fill();

  // Right eye
  ctx.fillStyle = EATEN_EYES_WHITE;
  ctx.beginPath();
  ctx.arc(cx + eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = EATEN_EYES_PUPIL;
  ctx.beginPath();
  ctx.arc(cx + eyeOffsetX + pupilDx, eyeY + pupilDy, pupilRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawFrightenedFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  isWhite: boolean,
): void {
  const faceColor = isWhite ? '#FF0000' : '#FFFFFF';

  // Simple dot eyes
  const eyeRadius = size * 0.06;
  const eyeOffsetX = size * 0.15;
  const eyeY = cy - size * 0.1;

  ctx.fillStyle = faceColor;
  ctx.beginPath();
  ctx.arc(cx - eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  // Wavy mouth
  const mouthY = cy + size * 0.12;
  const mouthWidth = size * 0.35;
  ctx.strokeStyle = faceColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - mouthWidth, mouthY);
  const segments = 4;
  const segWidth = (mouthWidth * 2) / segments;
  for (let i = 0; i < segments; i++) {
    const sx = cx - mouthWidth + i * segWidth;
    const dir = i % 2 === 0 ? -1 : 1;
    ctx.quadraticCurveTo(
      sx + segWidth / 2,
      mouthY + dir * size * 0.06,
      sx + segWidth,
      mouthY,
    );
  }
  ctx.stroke();
}

/* ------------------------------------------------------------------ */
/*  renderFruit                                                        */
/* ------------------------------------------------------------------ */

export interface FruitRenderState {
  x: number;
  y: number;
  name: string;
}

/**
 * Renders a bonus fruit at its maze position.
 * Each fruit type has a distinct color and simple geometric shape.
 */
export function renderFruit(
  ctx: CanvasRenderingContext2D,
  fruit: FruitRenderState,
): void {
  const centerX = fruit.x * TILE_SIZE + TILE_SIZE / 2;
  const centerY = fruit.y * TILE_SIZE + TILE_SIZE / 2;
  const radius = TILE_SIZE * 0.35;
  const color = FRUIT_COLORS[fruit.name] ?? '#FFFFFF';

  ctx.fillStyle = color;

  switch (fruit.name) {
    case 'cherry':
      drawCherry(ctx, centerX, centerY, radius);
      break;
    case 'strawberry':
      drawStrawberry(ctx, centerX, centerY, radius);
      break;
    case 'bell':
      drawBell(ctx, centerX, centerY, radius);
      break;
    case 'key':
      drawKey(ctx, centerX, centerY, radius);
      break;
    default:
      // Generic round fruit (orange, apple, melon, galaxian)
      drawRoundFruit(ctx, centerX, centerY, radius, color);
      break;
  }
}

function drawCherry(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  const cherryR = r * 0.55;

  // Two cherries
  ctx.fillStyle = '#FF0000';
  ctx.beginPath();
  ctx.arc(cx - cherryR, cy + cherryR * 0.5, cherryR, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + cherryR, cy + cherryR * 0.5, cherryR, 0, Math.PI * 2);
  ctx.fill();

  // Stems
  ctx.strokeStyle = '#00AA00';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - cherryR, cy + cherryR * 0.5 - cherryR);
  ctx.quadraticCurveTo(cx, cy - r, cx + cherryR, cy + cherryR * 0.5 - cherryR);
  ctx.stroke();
}

function drawStrawberry(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.fillStyle = '#FF3366';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 1.2, cy, cx + r * 0.5, cy + r);
  ctx.lineTo(cx - r * 0.5, cy + r);
  ctx.quadraticCurveTo(cx - r * 1.2, cy, cx, cy - r);
  ctx.fill();

  // Leaf
  ctx.fillStyle = '#00AA00';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r, r * 0.5, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.8, cy + r * 0.6);
  ctx.quadraticCurveTo(cx - r * 0.8, cy - r, cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.8, cy - r, cx + r * 0.8, cy + r * 0.6);
  ctx.lineTo(cx - r * 0.8, cy + r * 0.6);
  ctx.fill();

  // Clapper
  ctx.fillStyle = '#CC9900';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.7, r * 0.15, 0, Math.PI * 2);
  ctx.fill();
}

function drawKey(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  // Key head (circle)
  ctx.fillStyle = '#00CCFF';
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.3, r * 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Key shaft
  ctx.fillRect(cx - r * 0.1, cy, r * 0.2, r * 0.8);

  // Key teeth
  ctx.fillRect(cx + r * 0.1, cy + r * 0.4, r * 0.2, r * 0.1);
  ctx.fillRect(cx + r * 0.1, cy + r * 0.6, r * 0.2, r * 0.1);
}

function drawRoundFruit(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.2, cy - r * 0.2, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}
