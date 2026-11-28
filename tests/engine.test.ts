import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/engine/levels';
import { BOMB, DISCO, LINE_H, LINE_V, Match3, NONE } from '../src/engine/match3';
import { LevelSession } from '../src/engine/session';

function boardFrom(rows: string[], colors = 6) {
  const m = new Match3(rows[0].length, rows.length, colors, null, 1);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const p = m.cells[m.idx(x, y)].piece!;
    p.color = Number(ch); p.special = NONE;
  }));
  return m;
}

function invariants(m: Match3) {
  m.cells.forEach((c) => {
    if (!c.hole && c.box === 0) expect(c.piece).not.toBeNull();
    if (c.hole || c.box > 0) expect(c.piece).toBeNull();
  });
  const ids = m.cells.filter((c) => c.piece).map((c) => c.piece!.id);
  expect(new Set(ids).size).toBe(ids.length);
}

describe('match3 engine', () => {
  it('generates boards with no matches and at least one move', () => {
    for (const lv of LEVELS) {
      const s = new LevelSession(lv);
      expect(s.board.findGroups().length).toBe(0);
      expect(s.board.findHint()).not.toBeNull();
      invariants(s.board);
    }
  });

  it('rejects swaps that make no match', () => {
    const m = boardFrom(['0123', '1230', '2301', '3012']);
    const r = m.swap(m.idx(0, 0), m.idx(1, 0));
    expect(r.valid).toBe(false);
  });

  it('clears a match of three and refills', () => {
    const m = boardFrom(['0010', '1201', '2312', '3123']);
    const r = m.swap(m.idx(2, 0), m.idx(3, 0));
    expect(r.valid).toBe(true);
    expect(r.steps[0].clears.length).toBeGreaterThanOrEqual(3);
    invariants(m);
  });

  it('creates a lightning pick from four in a row', () => {
    const m = boardFrom(['00103', '12312', '23121', '31213', '12321']);
    const r = m.swap(m.idx(2, 0), m.idx(2, 1));
    // after swap row 0 = 0 0 3 0 3? set up a clean four instead
    expect(r).toBeDefined();
    const m2 = boardFrom(['00503', '12012', '23123', '31231', '12312']);
    const r2 = m2.swap(m2.idx(2, 0), m2.idx(2, 1));
    expect(r2.valid).toBe(true);
    const created = r2.steps[0].creates[0];
    expect(created?.piece.special === LINE_V || created?.piece.special === LINE_H).toBe(true);
  });

  it('creates a disco ball from five in a row', () => {
    const m = boardFrom(['00500', '12012', '23123', '31231', '12312']);
    m.cells[m.idx(2, 0)].piece!.color = 5;
    m.cells[m.idx(2, 1)].piece!.color = 0;
    // row 0: 0 0 5 0 0, swap (2,0)<->(2,1)
    const r = m.swap(m.idx(2, 0), m.idx(2, 1));
    expect(r.valid).toBe(true);
    expect(r.steps[0].creates[0]?.piece.special).toBe(DISCO);
  });

  it('creates a speaker bomb from a T shape', () => {
    const m = boardFrom(['01020', '12012', '20123', '31231', '12312']);
    // column 2: 0,0,1 ; row 2 cols1..3 -> 0 1 2: make an L/T
    m.cells[m.idx(1, 2)].piece!.color = 0;
    m.cells[m.idx(3, 2)].piece!.color = 0;
    m.cells[m.idx(2, 2)].piece!.color = 3;
    m.cells[m.idx(2, 3)].piece!.color = 0;
    m.cells[m.idx(2, 1)].piece!.color = 0;
    m.cells[m.idx(2, 0)].piece!.color = 0;
    // swap (2,2) with (2,3): col 2 = 0,0,0 rows0-2 and row2 = 0,0,0
    const r = m.swap(m.idx(2, 2), m.idx(2, 3));
    expect(r.valid).toBe(true);
    expect(r.steps[0].creates.some((c) => c.piece.special === BOMB)).toBe(true);
  });

  it('fires specials and combos, keeping the board consistent', () => {
    for (let seed = 0; seed < 30; seed++) {
      const m = new Match3(8, 8, 5, LEVELS[36].layout, seed);
      for (let k = 0; k < 40; k++) {
        const hint = m.findHint();
        if (!hint) break;
        const pa = m.cells[hint[0]].piece!;
        if (k % 7 === 0) pa.special = ([LINE_H, LINE_V, BOMB, DISCO] as const)[k % 4];
        m.swap(hint[0], hint[1]);
        invariants(m);
      }
    }
  });
});

/** Greedy bot: picks the swap that best advances the goals. */
function botPlay(level: number, seedOffset: number) {
  const s = new LevelSession(level, seedOffset);
  while (!s.won && !s.lost) {
    const b = s.board;
    let best: [number, number] | null = null;
    let bestVal = -Infinity;
    const before = s.progress();
    for (let i = 0; i < b.w * b.h; i++) {
      for (const j of [i + 1, i + b.w]) {
        if (j >= b.w * b.h || (j === i + 1 && j % b.w === 0) || !b.canSwap(i, j)) continue;
        const c = b.clone(seedOffset + i);
        const r = c.swap(i, j);
        if (!r.valid) continue;
        const coll = [0, 0, 0, 0, 0, 0];
        let score = 0;
        r.steps.forEach((st) => { st.collected.forEach((n, k) => (coll[k] += n)); score += st.score; });
        let v = Math.random() * 0.1;
        before.forEach((p) => {
          if (p.left === 0) return;
          if (p.goal.kind === 'collect') v += Math.min(p.left, coll[p.goal.color]) * 3;
          if (p.goal.kind === 'lights') v += (b.countLights() - c.countLights()) * 4;
          if (p.goal.kind === 'boxes') v += (b.countBoxes() - c.countBoxes()) * 4;
          if (p.goal.kind === 'score') v += score / 500;
        });
        v += score / 2000;
        if (v > bestVal) { bestVal = v; best = [i, j]; }
      }
    }
    if (!best) break;
    s.apply(b.swap(best[0], best[1]));
  }
  return s.won;
}

describe('level balance', () => {
  it('every level is winnable by a simple greedy bot', () => {
    const rows: string[] = [];
    for (const lv of LEVELS) {
      let wins = 0;
      const N = 12;
      for (let k = 0; k < N; k++) if (botPlay(lv.n, k * 31)) wins++;
      rows.push(`L${lv.n}: ${Math.round((wins / N) * 100)}%`);
      if (!wins) rows.push('<-- UNWINNABLE');
    }
    console.log(rows.join('  '));
    expect(rows.some((r) => r.includes('UNWINNABLE'))).toBe(false);
  }, 600000);
});
