import type { MazeGrid } from '../engine/maze';
import type { PacMan } from '../entities/pacman';
import type { Ghost } from '../entities/ghost';
import type { Fruit } from '../entities/fruit';

/**
 * Scaffold stub for MOD-RENDERER (Canvas Renderer).
 *
 * This file exists so consumers declared elsewhere in the repo contract
 * (e.g. GameplayScreen.tsx) can import against the agreed signatures before
 * the owning "Canvas Renderer" assignment lands the real drawing logic.
 * Replacing these bodies with the real maze/sprite rendering is the job of
 * that assignment; this stub intentionally performs only minimal, safe
 * canvas operations so the app remains runnable in the meantime.
 */

export function renderMaze(ctx: CanvasRenderingContext2D, _maze: MazeGrid, _scale: number): void {
  void ctx;
}

export function renderPacman(ctx: CanvasRenderingContext2D, _pacman: PacMan, _scale: number): void {
  void ctx;
}

export function renderGhost(ctx: CanvasRenderingContext2D, _ghost: Ghost, _scale: number): void {
  void ctx;
}

export function renderFruit(ctx: CanvasRenderingContext2D, _fruit: Fruit, _scale: number): void {
  void ctx;
}
