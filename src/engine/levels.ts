import type { LayoutCell } from './match3';

export type Goal =
  | { kind: 'collect'; color: number; count: number }
  | { kind: 'lights'; count: number }
  | { kind: 'boxes'; count: number }
  | { kind: 'score'; count: number };

export interface LevelDef {
  n: number;
  album: number;
  w: number;
  h: number;
  moves: number;
  colors: number;
  layout: (LayoutCell | null)[];
  goals: Goal[];
  seed: number;
  /** Short intro hint shown on the level card. */
  hint?: string;
}

export const LEVELS_PER_ALBUM = 8;
export const ALBUM_COUNT = 5;
export const TOTAL_LEVELS = LEVELS_PER_ALBUM * ALBUM_COUNT;

// Layout masks: '.' tile, '#' hole, 'l' spotlight, 'L' double spotlight,
// 'c' flight case, 'C' reinforced flight case.
const T: Record<string, string[]> = {
  full: ['........', '........', '........', '........', '........', '........', '........', '........'],
  cut: ['#......#', '........', '........', '........', '........', '........', '........', '#......#'],
  cross: ['##....##', '##....##', '........', '........', '........', '........', '##....##', '##....##'],
  diamond: ['##....##', '#......#', '........', '........', '........', '........', '#......#', '##....##'],
  pillars: ['........', '........', '........', '..#..#..', '..#..#..', '........', '........', '........'],
  hourglass: ['........', '#......#', '##....##', '###..###', '###..###', '##....##', '#......#', '........'],
  lCenter: ['........', '........', '..llll..', '..llll..', '..llll..', '..llll..', '........', '........'],
  lRing: ['........', '.llllll.', '.l....l.', '.l....l.', '.l....l.', '.l....l.', '.llllll.', '........'],
  lBottom: ['........', '........', '........', '........', '........', 'llllllll', 'llllllll', 'llllllll'],
  lX: ['l......l', '.l....l.', '..l..l..', '...ll...', '...ll...', '..l..l..', '.l....l.', 'l......l'],
  lCross: ['##.ll.##', '##.ll.##', '...ll...', 'llllllll', 'llllllll', '...ll...', '##.ll.##', '##.ll.##'],
  lFull: ['llllllll', 'llllllll', 'llllllll', 'llllllll', 'llllllll', 'llllllll', 'llllllll', 'llllllll'],
  lDouble: ['........', '.LLLLLL.', '.L....L.', '.L.ll.L.', '.L.ll.L.', '.L....L.', '.LLLLLL.', '........'],
  bRow: ['........', '........', '........', '........', 'cccccccc', '........', '........', '........'],
  bCorners: ['cc....cc', 'cc....cc', '........', '........', '........', '........', 'cc....cc', 'cc....cc'],
  bBottom: ['........', '........', '........', '........', '........', 'cccccccc', 'cccccccc', 'CCCCCCCC'],
  bMaze: ['........', '.cc..cc.', '.c....c.', '...CC...', '...CC...', '.c....c.', '.cc..cc.', '........'],
  bWall: ['........', '........', 'cc.cc.cc', '........', '........', 'CC.CC.CC', '........', '........'],
  bHeavy: ['........', '........', '..CCCC..', '.cCCCCc.', '.cCCCCc.', '..CCCC..', '........', '........'],
  mStage: ['........', '........', '........', 'llllllll', 'llllllll', 'cccccccc', 'cccccccc', '........'],
  mVault: ['ll....ll', 'lc....cl', '........', '...CC...', '...CC...', '........', 'lc....cl', 'll....ll'],
  mSpot: ['#......#', '........', '..llll..', '.lcllcl.', '.lcllcl.', '..llll..', '........', '#......#'],
  mGold: ['........', 'cccccccc', 'llllllll', 'llllllll', 'llllllll', 'llllllll', 'cccccccc', '........'],
  cOrbit: ['##.ll.##', '#.l..l.#', '.l.cc.l.', 'l.cCCc.l', 'l.cCCc.l', '.l.cc.l.', '#.l..l.#', '##.ll.##'],
  cRings: ['#LLLLLL#', 'L......L', 'L.cccc.L', 'L.c##c.L', 'L.c##c.L', 'L.cccc.L', 'L......L', '#LLLLLL#'],
  cMoon: ['..####..', '.l....l.', 'l......l', 'l..CC..l', 'l..CC..l', 'l......l', '.l....l.', '..####..'],
  cTotal: ['LLLLLLLL', 'L.cccc.L', 'L.cCCc.L', 'L.cCCc.L', 'L.cCCc.L', 'L.cCCc.L', 'L.cccc.L', 'LLLLLLLL'],
};

function parse(mask: string[]): (LayoutCell | null)[] {
  const out: (LayoutCell | null)[] = [];
  for (const row of mask) {
    for (const ch of row) {
      switch (ch) {
        case '#': out.push({ hole: true }); break;
        case 'l': out.push({ light: 1 }); break;
        case 'L': out.push({ light: 2 }); break;
        case 'c': out.push({ box: 1 }); break;
        case 'C': out.push({ box: 2 }); break;
        default: out.push(null);
      }
    }
  }
  return out;
}

function countIn(layout: (LayoutCell | null)[], k: 'light' | 'box') {
  return layout.reduce((n, c) => n + (c && c[k] ? 1 : 0), 0);
}

// [template, moves, colours, goals, hint]
// goals: 'c<color>:<count>' collect, 'L' all spotlights, 'B' all cases, 's:<score>'
type Row = [string, number, number, string, string?];
const TABLE: Row[] = [
  // First Light — collect & learn the specials
  ['full', 20, 4, 'c0:12', 'Match three gold stars in a row.'],
  ['full', 20, 5, 'c1:15,c2:15', 'Match four in a line to make a lightning pick.'],
  ['cut', 20, 5, 'c3:20,c0:20', 'Match in an L or T shape to build a speaker bomb.'],
  ['full', 22, 5, 'c4:25,c1:25', 'Match five to create a disco ball.'],
  ['diamond', 22, 5, 'c2:28,c4:28'],
  ['pillars', 22, 5, 'c0:30,c3:30,c1:20', 'Swap two power-ups together for a huge combo.'],
  ['cross', 24, 5, 'c4:32,c2:32'],
  ['hourglass', 26, 5, 'c1:35,c0:35,c2:25'],
  // Midnight City — spotlights
  ['lCenter', 22, 5, 'L', 'Clear pieces on the glowing tiles to light the rooftop.'],
  ['lRing', 22, 5, 'L,c3:20'],
  ['lX', 22, 5, 'L,c0:25'],
  ['lBottom', 25, 5, 'L', 'Spotlights low down — power-ups help!'],
  ['lCross', 24, 5, 'L,c2:25'],
  ['lDouble', 26, 5, 'L', 'Bright tiles need two hits.'],
  ['lFull', 28, 5, 'L'],
  ['lDouble', 26, 6, 'L,c4:20'],
  // Wild Hearts — flight cases
  ['bRow', 22, 5, 'B', 'Match next to flight cases to break them open.'],
  ['bCorners', 22, 5, 'B,c1:25'],
  ['bWall', 24, 5, 'B', 'Reinforced cases take two hits.'],
  ['bMaze', 25, 5, 'B,c4:25'],
  ['bBottom', 28, 5, 'B'],
  ['bHeavy', 26, 5, 'B,c0:30'],
  ['bMaze', 26, 6, 'B,c3:25'],
  ['bBottom', 30, 5, 'B'],
  // Afterglow — mixed goals
  ['mStage', 26, 5, 'L,B'],
  ['mSpot', 26, 5, 'L,B,c0:20'],
  ['mVault', 26, 5, 'L,B'],
  ['mGold', 28, 5, 'L,B', 'The golden stage — light it all.'],
  ['lRing', 26, 6, 'L,s:15000'],
  ['bHeavy', 26, 6, 'B,c1:30,c4:30'],
  ['mSpot', 26, 6, 'L,B,c2:25'],
  ['mGold', 32, 5, 'L,B,s:25000'],
  // Eclipse — cosmic layouts
  ['cOrbit', 26, 5, 'L,B', 'Holes in the sky — pieces fall around them.'],
  ['cMoon', 26, 5, 'L,B'],
  ['cRings', 34, 5, 'L,B'],
  ['cOrbit', 26, 6, 'L,B,c5:25'],
  ['cTotal', 30, 5, 'L,B'],
  ['cMoon', 26, 6, 'L,B,c0:30'],
  ['cRings', 34, 5, 'L,B,s:25000'],
  ['cTotal', 34, 5, 'L,B,c1:30', 'Totality. The final show.'],
];

function build(row: Row, index: number): LevelDef {
  const [tpl, moves, colors, goalSpec, hint] = row;
  const layout = parse(T[tpl]);
  const goals: Goal[] = goalSpec.split(',').map((g) => {
    if (g === 'L') return { kind: 'lights', count: countIn(layout, 'light') };
    if (g === 'B') return { kind: 'boxes', count: countIn(layout, 'box') };
    if (g.startsWith('s:')) return { kind: 'score', count: Number(g.slice(2)) };
    const [c, n] = g.slice(1).split(':');
    return { kind: 'collect', color: Number(c), count: Number(n) };
  });
  return {
    n: index + 1,
    album: Math.floor(index / LEVELS_PER_ALBUM),
    w: 8,
    h: 8,
    moves,
    colors,
    layout,
    goals,
    seed: 1000 + index * 7919,
    hint,
  };
}

export const LEVELS: LevelDef[] = TABLE.map(build);

export function getLevel(n: number): LevelDef {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, n - 1))];
}

/** 1–3 stars based on moves left after the goals are complete. */
export function starRating(level: LevelDef, movesLeft: number) {
  const frac = movesLeft / level.moves;
  if (frac >= 0.3) return 3;
  if (frac >= 0.12) return 2;
  return 1;
}
