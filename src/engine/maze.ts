import type { Tile } from '../types';

/** Size of each tile in pixels */
export const TILE_SIZE = 16;

/**
 * Represents the maze grid: walls, corridors, dots, power pellets, tunnel, ghost house.
 * Tracks remaining dots and exposes tile queries for movement/collision logic.
 */
export class MazeGrid {
  private grid: Tile[][];
  private dotCount: number;

  constructor(grid: Tile[][]) {
    this.grid = grid;
    this.dotCount = 0;
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const t = grid[row][col].type;
        if (t === 'dot' || t === 'pellet') {
          if (!grid[row][col].eaten) {
            this.dotCount++;
          }
        }
      }
    }
  }

  getRows(): number {
    return this.grid.length;
  }

  getCols(): number {
    return this.grid.length > 0 ? this.grid[0].length : 0;
  }

  getTile(row: number, col: number): Tile | null {
    if (row < 0 || row >= this.getRows() || col < 0 || col >= this.getCols()) {
      return null;
    }
    return this.grid[row][col];
  }

  isWall(row: number, col: number): boolean {
    const tile = this.getTile(row, col);
    return tile ? tile.type === 'wall' : true;
  }

  getRemainingDots(): number {
    return this.dotCount;
  }

  eatDot(row: number, col: number): boolean {
    const tile = this.getTile(row, col);
    if (tile && (tile.type === 'dot' || tile.type === 'pellet') && !tile.eaten) {
      tile.eaten = true;
      this.dotCount--;
      return true;
    }
    return false;
  }

  getGrid(): Tile[][] {
    return this.grid;
  }
}

/**
 * Creates a MazeGrid from a layout definition.
 * Layout uses characters: W=wall, .=dot, o=pellet, _=empty corridor, T=tunnel, G=ghost house, D=ghost house door
 */
export function createMazeFromLayout(layout: string[]): MazeGrid {
  const grid: Tile[][] = [];
  for (let row = 0; row < layout.length; row++) {
    const rowTiles: Tile[] = [];
    for (let col = 0; col < layout[row].length; col++) {
      const char = layout[row][col];
      let type: Tile['type'];
      switch (char) {
        case 'W':
          type = 'wall';
          break;
        case '.':
          type = 'dot';
          break;
        case 'o':
          type = 'pellet';
          break;
        case 'T':
          type = 'tunnel';
          break;
        case 'G':
        case 'D':
          type = 'ghostHouse';
          break;
        case '_':
          type = 'corridor';
          break;
        default:
          type = 'empty';
          break;
      }
      rowTiles.push({ type, eaten: false });
    }
    grid.push(rowTiles);
  }
  return new MazeGrid(grid);
}
