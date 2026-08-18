import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  renderMaze,
  renderPacman,
  renderGhost,
  renderFruit,
} from '../render/canvasRenderer';
import { createMazeFromLayout, TILE_SIZE } from '../engine/maze';
import { LEVEL_1_LAYOUT } from '../data/mazeLayout';
import * as storage from '../persistence/storage';

/* ------------------------------------------------------------------ */
/*  Canvas 2D context mock                                             */
/* ------------------------------------------------------------------ */

function createMockContext(): CanvasRenderingContext2D {
  const calls: Array<{ method: string; args: unknown[] }> = [];

  const handler: ProxyHandler<Record<string, unknown>> = {
    get(_target, prop: string) {
      if (prop === '__calls') return calls;
      if (prop === 'canvas') return { width: 800, height: 600 };
      // Return a function that records calls
      if (typeof prop === 'string') {
        if (!_target[prop] || typeof _target[prop] === 'function') {
          return (...args: unknown[]) => {
            calls.push({ method: prop, args });
          };
        }
        return _target[prop];
      }
    },
    set(_target, prop: string, value: unknown) {
      _target[prop] = value;
      calls.push({ method: `set_${prop}`, args: [value] });
      return true;
    },
  };

  return new Proxy({} as Record<string, unknown>, handler) as unknown as CanvasRenderingContext2D;
}

function getCalls(ctx: CanvasRenderingContext2D): Array<{ method: string; args: unknown[] }> {
  return (ctx as unknown as { __calls: Array<{ method: string; args: unknown[] }> }).__calls;
}

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe('canvasRenderer', () => {
  let ctx: CanvasRenderingContext2D;

  beforeEach(() => {
    ctx = createMockContext();
    vi.restoreAllMocks();
  });

  describe('renderMaze', () => {
    it('[US-001#1] renders all wall and corridor tiles from a layout', () => {
      const maze = createMazeFromLayout(['W.W', 'W.W', 'WWW']);
      renderMaze(ctx, maze);
      const calls = getCalls(ctx);

      // Should have fillRect calls for walls and corridors
      const fillRectCalls = calls.filter((c) => c.method === 'fillRect');
      expect(fillRectCalls.length).toBeGreaterThan(0);
    });

    it('[US-001#2] renders dots and pellets at their positions', () => {
      const maze = createMazeFromLayout(['W.oW']);
      renderMaze(ctx, maze);
      const calls = getCalls(ctx);

      // Should have arc calls for dots and pellets
      const arcCalls = calls.filter((c) => c.method === 'arc');
      expect(arcCalls.length).toBeGreaterThanOrEqual(2); // at least dot + pellet
    });

    it('[US-001#2] does not render eaten dots', () => {
      const maze = createMazeFromLayout(['W.W']);
      maze.eatDot(0, 1);
      renderMaze(ctx, maze);
      const calls = getCalls(ctx);

      // The dot arc should not be drawn since it's eaten
      // Only fillRect for the corridor background
      const arcCalls = calls.filter((c) => c.method === 'arc');
      expect(arcCalls.length).toBe(0);
    });

    it('[US-001#3] renders tunnel tiles distinctly', () => {
      const maze = createMazeFromLayout(['TWT']);
      renderMaze(ctx, maze);
      const calls = getCalls(ctx);

      // Tunnel tiles should set a distinct fill color
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#111111',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('[US-001#3] renders ghost house tiles distinctly', () => {
      const maze = createMazeFromLayout(['WGW']);
      renderMaze(ctx, maze);
      const calls = getCalls(ctx);

      // Ghost house should set its distinct fill color
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#000000',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('[US-001#1] renders the full LEVEL_1_LAYOUT without errors', () => {
      const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
      expect(() => renderMaze(ctx, maze)).not.toThrow();
    });
  });

  describe('renderPacman', () => {
    it('renders Pac-Man facing right with open mouth', () => {
      renderPacman(ctx, {
        x: 5,
        y: 5,
        direction: 'right',
        mouthAngle: 0.2,
        moving: true,
      });
      const calls = getCalls(ctx);

      // Should draw a yellow filled arc
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#FFFF00',
      );
      expect(fillStyleSets.length).toBe(1);

      const arcCalls = calls.filter((c) => c.method === 'arc');
      expect(arcCalls.length).toBeGreaterThan(0);
    });

    it('renders Pac-Man with closed mouth as full circle', () => {
      renderPacman(ctx, {
        x: 5,
        y: 5,
        direction: 'left',
        mouthAngle: 0,
        moving: false,
      });
      const calls = getCalls(ctx);

      const arcCalls = calls.filter((c) => c.method === 'arc');
      // Full circle: one arc call with 0 to 2*PI
      expect(arcCalls.length).toBe(1);
      expect(arcCalls[0].args[3]).toBeCloseTo(0);
      expect(arcCalls[0].args[4]).toBeCloseTo(Math.PI * 2);
    });

    it('renders Pac-Man in all four directions without errors', () => {
      const directions: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'down', 'left', 'right'];
      for (const dir of directions) {
        const dirCtx = createMockContext();
        expect(() =>
          renderPacman(dirCtx, {
            x: 5,
            y: 5,
            direction: dir,
            mouthAngle: 0.15,
            moving: true,
          }),
        ).not.toThrow();
      }
    });
  });

  describe('renderGhost', () => {
    it('renders a ghost in chase mode with default palette color', () => {
      vi.spyOn(storage, 'getSetting').mockReturnValue(null);

      renderGhost(ctx, {
        x: 5,
        y: 5,
        name: 'blinky',
        direction: 'right',
        mode: 'chase',
        frightenedTimer: 0,
        isFlashing: false,
      });
      const calls = getCalls(ctx);

      // Should set blinky's red color
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#FF0000',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('uses colorblind palette when setting is enabled', () => {
      vi.spyOn(storage, 'getSetting').mockReturnValue('true');

      renderGhost(ctx, {
        x: 5,
        y: 5,
        name: 'blinky',
        direction: 'right',
        mode: 'chase',
        frightenedTimer: 0,
        isFlashing: false,
      });
      const calls = getCalls(ctx);

      // Should set blinky's colorblind color (#D55E00)
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#D55E00',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('renders frightened ghost in blue', () => {
      renderGhost(ctx, {
        x: 5,
        y: 5,
        name: 'pinky',
        direction: 'up',
        mode: 'frightened',
        frightenedTimer: 100,
        isFlashing: false,
      });
      const calls = getCalls(ctx);

      // Should use frightened blue color
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#2121DE',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('renders flashing ghost alternating blue/white', () => {
      // Test with frightenedTimer that produces white flash
      renderGhost(ctx, {
        x: 5,
        y: 5,
        name: 'inky',
        direction: 'down',
        mode: 'frightened',
        frightenedTimer: 0, // Math.floor(0/8) % 2 === 0 → white
        isFlashing: true,
      });
      const calls = getCalls(ctx);

      // Should use white color for flashing
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#FFFFFF',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('renders eaten ghost as eyes only (no body fill)', () => {
      renderGhost(ctx, {
        x: 5,
        y: 5,
        name: 'clyde',
        direction: 'left',
        mode: 'eaten',
        frightenedTimer: 0,
        isFlashing: false,
      });
      const calls = getCalls(ctx);

      // Should draw eyes (white circles + blue pupils) but no body
      const arcCalls = calls.filter((c) => c.method === 'arc');
      expect(arcCalls.length).toBe(4); // 2 eye whites + 2 pupils

      // Should NOT have quadraticCurveTo (body wavy bottom)
      const curveCalls = calls.filter((c) => c.method === 'quadraticCurveTo');
      expect(curveCalls.length).toBe(0);
    });

    it('accepts a palette override parameter', () => {
      const customPalette = { blinky: '#AABBCC', pinky: '#112233', inky: '#445566', clyde: '#778899' };
      renderGhost(
        ctx,
        {
          x: 5,
          y: 5,
          name: 'blinky',
          direction: 'right',
          mode: 'scatter',
          frightenedTimer: 0,
          isFlashing: false,
        },
        customPalette,
      );
      const calls = getCalls(ctx);

      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#AABBCC',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });
  });

  describe('renderFruit', () => {
    it('renders a cherry fruit', () => {
      renderFruit(ctx, { x: 14, y: 17, name: 'cherry' });
      const calls = getCalls(ctx);

      // Should draw red circles for cherries
      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#FF0000',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('renders a strawberry fruit', () => {
      renderFruit(ctx, { x: 14, y: 17, name: 'strawberry' });
      const calls = getCalls(ctx);
      expect(calls.length).toBeGreaterThan(0);
    });

    it('renders a bell fruit', () => {
      renderFruit(ctx, { x: 14, y: 17, name: 'bell' });
      const calls = getCalls(ctx);
      expect(calls.length).toBeGreaterThan(0);
    });

    it('renders a key fruit', () => {
      renderFruit(ctx, { x: 14, y: 17, name: 'key' });
      const calls = getCalls(ctx);
      expect(calls.length).toBeGreaterThan(0);
    });

    it('renders a generic round fruit for orange', () => {
      renderFruit(ctx, { x: 14, y: 17, name: 'orange' });
      const calls = getCalls(ctx);

      const fillStyleSets = calls.filter(
        (c) => c.method === 'set_fillStyle' && c.args[0] === '#FF8800',
      );
      expect(fillStyleSets.length).toBeGreaterThan(0);
    });

    it('renders unknown fruit type without error', () => {
      expect(() => renderFruit(ctx, { x: 14, y: 17, name: 'unknown' })).not.toThrow();
    });
  });
});
