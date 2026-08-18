import { describe, it, expect } from 'vitest';
import { MazeGrid, createMazeFromLayout, TILE_SIZE } from '../engine/maze';
import { LEVEL_1_LAYOUT, POWER_PELLET_POSITIONS, TUNNEL_ROWS, GHOST_HOUSE_BOUNDS } from '../data/mazeLayout';

describe('MazeGrid', () => {
  it('[US-001#1] createMazeFromLayout produces a grid matching LEVEL_1_LAYOUT dimensions', () => {
    const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
    expect(maze.getRows()).toBe(LEVEL_1_LAYOUT.length);
    expect(maze.getCols()).toBe(LEVEL_1_LAYOUT[0].length);
  });

  it('[US-001#1] wall tiles are created for W characters', () => {
    const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
    // Row 0 is all walls
    for (let col = 0; col < maze.getCols(); col++) {
      const tile = maze.getTile(0, col);
      expect(tile).not.toBeNull();
      expect(tile!.type).toBe('wall');
    }
  });

  it('[US-001#1] corridor tiles with dots are created for . characters', () => {
    const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
    // Row 1, col 1 should be a dot (LEVEL_1_LAYOUT[1][1] = '.')
    const tile = maze.getTile(1, 1);
    expect(tile).not.toBeNull();
    expect(tile!.type).toBe('dot');
    expect(tile!.eaten).toBe(false);
  });

  it('[US-001#2] exactly 4 power pellets are at POWER_PELLET_POSITIONS', () => {
    const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
    let pelletCount = 0;
    const grid = maze.getGrid();
    for (let row = 0; row < maze.getRows(); row++) {
      for (let col = 0; col < grid[row].length; col++) {
        if (grid[row][col].type === 'pellet') {
          pelletCount++;
        }
      }
    }
    expect(pelletCount).toBe(4);

    // Verify each position from POWER_PELLET_POSITIONS
    for (const [col, row] of POWER_PELLET_POSITIONS) {
      const tile = maze.getTile(row, col);
      expect(tile).not.toBeNull();
      expect(tile!.type).toBe('pellet');
    }
  });

  it('[US-001#3] tunnel tiles are created for T characters in TUNNEL_ROWS', () => {
    const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
    for (const tunnelRow of TUNNEL_ROWS) {
      // Check that at least some tiles in this row are tunnel type
      let hasTunnel = false;
      for (let col = 0; col < maze.getCols(); col++) {
        const tile = maze.getTile(tunnelRow, col);
        if (tile && tile.type === 'tunnel') {
          hasTunnel = true;
          break;
        }
      }
      expect(hasTunnel).toBe(true);
    }
  });

  it('[US-001#3] ghost house tiles are created for G characters within GHOST_HOUSE_BOUNDS', () => {
    const maze = createMazeFromLayout(LEVEL_1_LAYOUT);
    const { topLeft, bottomRight } = GHOST_HOUSE_BOUNDS;
    let hasGhostHouse = false;
    for (let row = topLeft.row; row <= bottomRight.row; row++) {
      for (let col = topLeft.col; col <= bottomRight.col; col++) {
        const tile = maze.getTile(row, col);
        if (tile && tile.type === 'ghostHouse') {
          hasGhostHouse = true;
        }
      }
    }
    expect(hasGhostHouse).toBe(true);
  });

  it('[US-001#4] getRemainingDots returns correct count and decrements on eatDot', () => {
    const maze = createMazeFromLayout(['W.oW']);
    // Should have 2 edible items (dot + pellet)
    expect(maze.getRemainingDots()).toBe(2);

    // Eat the dot at col 1
    const eaten = maze.eatDot(0, 1);
    expect(eaten).toBe(true);
    expect(maze.getRemainingDots()).toBe(1);

    // Eat the pellet at col 2
    const eaten2 = maze.eatDot(0, 2);
    expect(eaten2).toBe(true);
    expect(maze.getRemainingDots()).toBe(0);
  });

  it('[US-001#4] eatDot returns false for already-eaten tiles', () => {
    const maze = createMazeFromLayout(['W.W']);
    maze.eatDot(0, 1);
    const result = maze.eatDot(0, 1);
    expect(result).toBe(false);
    expect(maze.getRemainingDots()).toBe(0);
  });

  it('[US-001#4] eatDot returns false for wall tiles', () => {
    const maze = createMazeFromLayout(['WWW']);
    const result = maze.eatDot(0, 0);
    expect(result).toBe(false);
  });

  it('isWall returns true for wall tiles and false for non-wall tiles', () => {
    const maze = createMazeFromLayout(['W.T']);
    expect(maze.isWall(0, 0)).toBe(true);
    expect(maze.isWall(0, 1)).toBe(false);
    expect(maze.isWall(0, 2)).toBe(false);
  });

  it('isWall returns true for out-of-bounds coordinates', () => {
    const maze = createMazeFromLayout(['W.W']);
    expect(maze.isWall(-1, 0)).toBe(true);
    expect(maze.isWall(0, 99)).toBe(true);
  });

  it('getTile returns null for out-of-bounds coordinates', () => {
    const maze = createMazeFromLayout(['W.W']);
    expect(maze.getTile(-1, 0)).toBeNull();
    expect(maze.getTile(0, 99)).toBeNull();
  });

  it('TILE_SIZE is a positive number', () => {
    expect(TILE_SIZE).toBeGreaterThan(0);
    expect(typeof TILE_SIZE).toBe('number');
  });

  it('corridor tiles are created for _ characters', () => {
    const maze = createMazeFromLayout(['W_W']);
    const tile = maze.getTile(0, 1);
    expect(tile).not.toBeNull();
    expect(tile!.type).toBe('corridor');
  });
});
