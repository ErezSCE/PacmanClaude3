/** Maze layout data — FROZEN: do not modify */

/**
 * LEVEL_1_LAYOUT: 31 rows × 28 columns grid.
 * Legend:
 *   W = wall
 *   . = dot (corridor with dot)
 *   o = power pellet
 *   _ = empty corridor (no dot)
 *   T = tunnel
 *   G = ghost house interior
 *   D = ghost house door
 */
export const LEVEL_1_LAYOUT: string[] = [
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'W............WW............W',
  'W.WWWW.WWWWW.WW.WWWWW.WWWWW',
  'WoWWWW.WWWWW.WW.WWWWW.WWWWo',
  'W.WWWW.WWWWW.WW.WWWWW.WWWWW',
  'W..........................W',
  'W.WWWW.WW.WWWWWWWW.WW.WWWWW',
  'W.WWWW.WW.WWWWWWWW.WW.WWWWW',
  'W......WW....WW....WW......W',
  'WWWWWW.WWWWW_WW_WWWWW.WWWWWW',
  'WWWWWW.WWWWW_WW_WWWWW.WWWWWW',
  'WWWWWW.WW__________WW.WWWWWW',
  'WWWWWW.WW_WWW__WWW_WW.WWWWWW',
  'WWWWWW.WW_WGGGGGGW_WW.WWWWWW',
  'TTTTTT.__._WGGGGGGW_.__TTTTTT',
  'WWWWWW.WW_WGGGGGGW_WW.WWWWWW',
  'WWWWWW.WW_WWWWWWWW_WW.WWWWWW',
  'WWWWWW.WW__________WW.WWWWWW',
  'WWWWWW.WW_WWWWWWWW_WW.WWWWWW',
  'WWWWWW.WW_WWWWWWWW_WW.WWWWWW',
  'W............WW............W',
  'W.WWWW.WWWWW.WW.WWWWW.WWWWW',
  'W.WWWW.WWWWW.WW.WWWWW.WWWWW',
  'Wo..WW................WW..oW',
  'WWWWWW.WW.WWWWWWWW.WW.WWWWWW',
  'WWWWWW.WW.WWWWWWWW.WW.WWWWWW',
  'W......WW....WW....WW......W',
  'W.WWWWWWWWWW.WW.WWWWWWWWWW.W',
  'W.WWWWWWWWWW.WW.WWWWWWWWWW.W',
  'W..........................W',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
];

/** Positions of the 4 power pellets (col, row) */
export const POWER_PELLET_POSITIONS: [number, number][] = [
  [1, 3],
  [26, 3],
  [1, 23],
  [26, 23],
];

/** Row indices that contain tunnel segments */
export const TUNNEL_ROWS: number[] = [14];

/** Bounding box of the ghost house { topLeft, bottomRight } in (col, row) */
export const GHOST_HOUSE_BOUNDS = {
  topLeft: { col: 10, row: 13 },
  bottomRight: { col: 17, row: 16 },
} as const;
