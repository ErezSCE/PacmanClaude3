import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import GameplayScreen, { BASE_MAZE_COLS, BASE_MAZE_ROWS, computeScale } from '../ui/GameplayScreen';

vi.mock('../render/canvasRenderer', () => ({
  renderMaze: vi.fn(),
  renderPacman: vi.fn(),
  renderGhost: vi.fn(),
  renderFruit: vi.fn(),
}));

/** Mocks the container's measured size so the component's ResizeObserver /
 * window-resize based scaling logic has something deterministic to react to. */
function mockContainerSize(width: number, height: number) {
  vi.spyOn(HTMLDivElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width,
    height,
    top: 0,
    left: 0,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
}

describe('GameplayScreen', () => {
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cafSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // jsdom does not implement canvas 2D contexts; stub one out so the
    // component's render loop has something to call into.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    // Keep the animation loop from actually scheduling repeated frames in
    // tests while still exercising the code path.
    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('[US-002#1] fits within a 375px-wide container without overflowing horizontally', () => {
    mockContainerSize(375, 667);

    render(<GameplayScreen />);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    const canvas = screen.getByTestId('gameplay-canvas') as HTMLCanvasElement;
    expect(canvas.width).toBeGreaterThan(0);
    expect(canvas.height).toBeGreaterThan(0);
    // The rendered CSS width must never exceed the 375px container.
    expect(parseFloat(canvas.style.width)).toBeLessThanOrEqual(375);
    // Tiles remain proportionally sized: aspect ratio is preserved.
    const expectedRatio = BASE_MAZE_COLS / BASE_MAZE_ROWS;
    const actualRatio = canvas.width / canvas.height;
    expect(actualRatio).toBeCloseTo(expectedRatio, 2);
  });

  it('[US-002#2] scales up cleanly at a 2560px-wide container without layout breakage', () => {
    mockContainerSize(2560, 1440);

    render(<GameplayScreen />);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    const canvas = screen.getByTestId('gameplay-canvas') as HTMLCanvasElement;
    const smallScale = computeScale(375, 667);
    const largeScale = computeScale(2560, 1440);

    expect(largeScale).toBeGreaterThan(smallScale);
    expect(canvas.width).toBe(Math.round(BASE_MAZE_COLS * 16 * largeScale));
    expect(canvas.height).toBe(Math.round(BASE_MAZE_ROWS * 16 * largeScale));
    // Still fits within its container (no overflow at the large end either).
    expect(parseFloat(canvas.style.width)).toBeLessThanOrEqual(2560);

    const container = screen.getByTestId('gameplay-screen');
    expect(container.style.overflow).toBe('hidden');
  });

  it('[US-002#3] updates canvas dimensions on window resize without remounting', () => {
    mockContainerSize(375, 667);
    render(<GameplayScreen />);

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    const canvas = screen.getByTestId('gameplay-canvas') as HTMLCanvasElement;
    const initialWidth = canvas.width;

    mockContainerSize(2560, 1440);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    const canvasAfterResize = screen.getByTestId('gameplay-canvas') as HTMLCanvasElement;
    // Same DOM node (no reload/remount happened), but dimensions updated.
    expect(canvasAfterResize).toBe(canvas);
    expect(canvasAfterResize.width).toBeGreaterThan(initialWidth);
  });

  it('computeScale derives a proportional fit for a range of container sizes', () => {
    expect(computeScale(375, 667)).toBeGreaterThan(0);
    expect(computeScale(2560, 1440)).toBeGreaterThan(computeScale(375, 667));
    expect(computeScale(0, 0)).toBe(0.1);
  });

  it('invokes the maze/entity renderers and the onFrame hook on each animation frame', () => {
    mockContainerSize(800, 600);
    const onFrame = vi.fn();

    render(<GameplayScreen onFrame={onFrame} />);

    expect(rafSpy).toHaveBeenCalled();
    // Manually invoke the scheduled frame callback to simulate a tick.
    const frameCallback = rafSpy.mock.calls[0][0] as FrameRequestCallback;
    act(() => {
      frameCallback(0);
    });

    expect(onFrame).toHaveBeenCalled();
  });
});
