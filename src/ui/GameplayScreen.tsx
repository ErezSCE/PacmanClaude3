import { useCallback, useEffect, useRef, useState } from 'react';
import type { MazeGrid } from '../engine/maze';
import type { PacMan } from '../entities/pacman';
import type { Ghost } from '../entities/ghost';
import type { Fruit } from '../entities/fruit';
import { renderMaze, renderPacman, renderGhost, renderFruit } from '../render/canvasRenderer';

/**
 * Base (unscaled) maze dimensions in tiles, matching the classic Pac-Man
 * grid used across the engine modules. These are only used to derive the
 * aspect ratio and a sensible default canvas size; the real tile size and
 * layout are supplied by the Maze Module once wired in by the integration
 * assignment.
 */
export const BASE_MAZE_COLS = 28;
export const BASE_MAZE_ROWS = 31;
export const BASE_TILE_SIZE = 16;

export interface GameplayScreenProps {
  /** Current maze grid to render, once available from the engine. */
  mazeGrid?: MazeGrid | null;
  /** Current Pac-Man entity to render, once available from the engine. */
  pacman?: PacMan | null;
  /** Current ghost entities to render, once available from the engine. */
  ghosts?: Ghost[];
  /** Current bonus fruit to render, if any. */
  fruit?: Fruit | null;
  /**
   * Optional hook invoked every animation frame after the built-in render
   * calls, giving the game loop/integration layer a chance to draw extra
   * overlays or drive per-frame game logic without owning the canvas.
   */
  onFrame?: (ctx: CanvasRenderingContext2D, scale: number) => void;
}

interface CanvasSize {
  width: number;
  height: number;
}

/**
 * Computes the largest scale factor (down to a floor of 0.1) that fits the
 * base maze aspect ratio inside the given container dimensions, so the
 * canvas remains legible and free of horizontal scroll/pixelation from
 * 375px phone widths up to 2560px desktop widths.
 */
export function computeScale(containerWidth: number, containerHeight: number): number {
  const baseWidth = BASE_MAZE_COLS * BASE_TILE_SIZE;
  const baseHeight = BASE_MAZE_ROWS * BASE_TILE_SIZE;

  if (containerWidth <= 0) return 0.1;

  const widthScale = containerWidth / baseWidth;
  const heightScale = containerHeight > 0 ? containerHeight / baseHeight : widthScale;
  const nextScale = Math.min(widthScale, heightScale);

  return Number.isFinite(nextScale) && nextScale > 0 ? Math.max(nextScale, 0.1) : 0.1;
}

export default function GameplayScreen({
  mazeGrid = null,
  pacman = null,
  ghosts = [],
  fruit = null,
  onFrame,
}: GameplayScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [canvasSize, setCanvasSize] = useState<CanvasSize>({
    width: BASE_MAZE_COLS * BASE_TILE_SIZE,
    height: BASE_MAZE_ROWS * BASE_TILE_SIZE,
  });

  const recomputeSize = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const nextScale = computeScale(rect.width, rect.height);
    const baseWidth = BASE_MAZE_COLS * BASE_TILE_SIZE;
    const baseHeight = BASE_MAZE_ROWS * BASE_TILE_SIZE;

    setScale(nextScale);
    setCanvasSize({
      width: Math.max(1, Math.round(baseWidth * nextScale)),
      height: Math.max(1, Math.round(baseHeight * nextScale)),
    });
  }, []);

  useEffect(() => {
    recomputeSize();

    const handleWindowResize = () => recomputeSize();
    window.addEventListener('resize', handleWindowResize);

    let resizeObserver: ResizeObserver | undefined;
    if (containerRef.current && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => recomputeSize());
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleWindowResize);
      resizeObserver?.disconnect();
    };
  }, [recomputeSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;

    const renderFrame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mazeGrid) renderMaze(ctx, mazeGrid, scale);
      if (pacman) renderPacman(ctx, pacman, scale);
      ghosts.forEach((ghost) => renderGhost(ctx, ghost, scale));
      if (fruit) renderFruit(ctx, fruit, scale);

      onFrame?.(ctx, scale);

      frameId = requestAnimationFrame(renderFrame);
    };

    frameId = requestAnimationFrame(renderFrame);

    return () => cancelAnimationFrame(frameId);
  }, [mazeGrid, pacman, ghosts, fruit, onFrame, scale]);

  return (
    <div
      ref={containerRef}
      className="gameplay-screen"
      data-testid="gameplay-screen"
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="gameplay-canvas"
        width={canvasSize.width}
        height={canvasSize.height}
        role="img"
        aria-label="Pac-Man maze"
        style={{
          width: `${canvasSize.width}px`,
          height: `${canvasSize.height}px`,
          maxWidth: '100%',
          maxHeight: '100%',
          display: 'block',
        }}
      />
    </div>
  );
}
