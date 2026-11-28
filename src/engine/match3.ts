/**
 * BandApp match-3 engine.
 *
 * Pure game logic with no rendering. Every player action resolves the board
 * synchronously and returns a list of Steps describing exactly what happened
 * (matches, special creations, blasts, falls, refills, blocker damage) so a
 * renderer can replay them as animation.
 */

export const NONE = 0;
export const LINE_H = 1; // lightning pick — clears a row
export const LINE_V = 2; // lightning pick — clears a column
export const BOMB = 3; // speaker bomb — clears surrounding tiles
export const DISCO = 4; // disco ball — clears every piece of one type
export type Special = 0 | 1 | 2 | 3 | 4;

export const COLOR_COUNT = 6;

export interface Piece {
  id: number;
  /** 0..5, or -1 for disco balls. */
  color: number;
  special: Special;
}

export interface Cell {
  hole: boolean;
  piece: Piece | null;
  /** Spotlight tile hit points under the piece (0 = none). */
  light: number;
  /** Flight-case blocker hit points (0 = none). Occupies the cell. */
  box: number;
}

export interface LayoutCell {
  hole?: boolean;
  light?: number;
  box?: number;
}

export interface ClearFx {
  id: number;
  i: number;
  color: number;
  special: Special;
}

export type BlastKind = 'row' | 'col' | 'bomb' | 'disco' | 'cross' | 'bigcross' | 'megabomb' | 'superdisco' | 'hammer';

export interface BlastFx {
  kind: BlastKind;
  i: number;
  color?: number;
  targets?: number[];
  radius?: number;
}

export interface Step {
  clears: ClearFx[];
  creates: { i: number; piece: Piece }[];
  transforms: { i: number; piece: Piece }[];
  blasts: BlastFx[];
  lights: { i: number; v: number }[];
  boxes: { i: number; v: number }[];
  falls: { id: number; from: number; to: number }[];
  spawns: { piece: Piece; to: number; fromRow: number }[];
  shuffle?: { id: number; from: number; to: number }[];
  score: number;
  combo: number;
  collected: number[];
  specialsFired: number;
}

export interface MoveResult {
  valid: boolean;
  steps: Step[];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function emptyStep(combo: number): Step {
  return {
    clears: [],
    creates: [],
    transforms: [],
    blasts: [],
    lights: [],
    boxes: [],
    falls: [],
    spawns: [],
    score: 0,
    combo,
    collected: new Array(COLOR_COUNT).fill(0),
    specialsFired: 0,
  };
}

interface Group {
  cells: number[];
  color: number;
  hasH: boolean;
  hasV: boolean;
  maxLen: number;
  longest: number[];
  longestDir: 'h' | 'v';
  intersections: number[];
}

export class Match3 {
  readonly w: number;
  readonly h: number;
  cells: Cell[];
  colors: number;
  private nextId = 1;
  private rand: () => number;

  constructor(w: number, h: number, colors: number, layout: (LayoutCell | null)[] | null, seed: number) {
    this.w = w;
    this.h = h;
    this.colors = Math.max(3, Math.min(COLOR_COUNT, colors));
    this.rand = mulberry32(seed);
    this.cells = [];
    for (let i = 0; i < w * h; i++) {
      const l = layout?.[i] ?? null;
      this.cells.push({ hole: !!l?.hole, piece: null, light: l?.light ?? 0, box: l?.box ?? 0 });
    }
    this.fillInitial();
  }

  /** Deep copy for look-ahead (uses a fresh random stream). */
  clone(seed = 1): Match3 {
    const m = Object.create(Match3.prototype) as Match3;
    Object.assign(m, {
      w: this.w,
      h: this.h,
      colors: this.colors,
      nextId: this.nextId,
      rand: mulberry32(seed),
      cells: this.cells.map((c) => ({ ...c, piece: c.piece ? { ...c.piece } : null })),
    });
    return m;
  }

  // ------------------------------------------------------------------ helpers
  idx(x: number, y: number) {
    return y * this.w + x;
  }
  xy(i: number): [number, number] {
    return [i % this.w, Math.floor(i / this.w)];
  }
  inside(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  /** Cell can contain a piece right now. */
  holds(i: number) {
    const c = this.cells[i];
    return !c.hole && c.box === 0;
  }
  private newPiece(color: number, special: Special = NONE): Piece {
    return { id: this.nextId++, color, special };
  }
  private randColor() {
    return Math.floor(this.rand() * this.colors);
  }

  countLights() {
    return this.cells.reduce((n, c) => n + (c.light > 0 ? 1 : 0), 0);
  }
  countBoxes() {
    return this.cells.reduce((n, c) => n + (c.box > 0 ? 1 : 0), 0);
  }

  // --------------------------------------------------------------- generation
  private fillInitial() {
    for (let attempt = 0; attempt < 50; attempt++) {
      for (let y = 0; y < this.h; y++) {
        for (let x = 0; x < this.w; x++) {
          const i = this.idx(x, y);
          if (!this.holds(i)) {
            this.cells[i].piece = null;
            continue;
          }
          let color = this.randColor();
          for (let tries = 0; tries < 12 && this.wouldMatchAt(x, y, color); tries++) color = this.randColor();
          this.cells[i].piece = this.newPiece(color);
        }
      }
      if (this.findGroups().length === 0 && this.findHint()) return;
    }
  }

  private colorAt(x: number, y: number): number {
    if (!this.inside(x, y)) return -2;
    const p = this.cells[this.idx(x, y)].piece;
    if (!p || p.special === DISCO) return -2;
    return p.color;
  }

  private wouldMatchAt(x: number, y: number, color: number) {
    return (
      (this.colorAt(x - 1, y) === color && this.colorAt(x - 2, y) === color) ||
      (this.colorAt(x, y - 1) === color && this.colorAt(x, y - 2) === color)
    );
  }

  // ----------------------------------------------------------------- matching
  findGroups(): Group[] {
    const { w, h } = this;
    const runs: { cells: number[]; dir: 'h' | 'v'; color: number }[] = [];
    for (let y = 0; y < h; y++) {
      let x = 0;
      while (x < w) {
        const c = this.colorAt(x, y);
        let e = x + 1;
        if (c >= 0) while (e < w && this.colorAt(e, y) === c) e++;
        if (c >= 0 && e - x >= 3) {
          const cells: number[] = [];
          for (let k = x; k < e; k++) cells.push(this.idx(k, y));
          runs.push({ cells, dir: 'h', color: c });
        }
        x = e;
      }
    }
    for (let x = 0; x < w; x++) {
      let y = 0;
      while (y < h) {
        const c = this.colorAt(x, y);
        let e = y + 1;
        if (c >= 0) while (e < h && this.colorAt(x, e) === c) e++;
        if (c >= 0 && e - y >= 3) {
          const cells: number[] = [];
          for (let k = y; k < e; k++) cells.push(this.idx(x, k));
          runs.push({ cells, dir: 'v', color: c });
        }
        y = e;
      }
    }
    if (!runs.length) return [];
    // Union runs that share a cell (T and L shapes).
    const parent = runs.map((_, i) => i);
    const find = (a: number): number => (parent[a] === a ? a : (parent[a] = find(parent[a])));
    const owner = new Map<number, number>();
    runs.forEach((r, ri) => {
      for (const c of r.cells) {
        const o = owner.get(c);
        if (o !== undefined) parent[find(ri)] = find(o);
        else owner.set(c, ri);
      }
    });
    const byRoot = new Map<number, number[]>();
    runs.forEach((_, ri) => {
      const r = find(ri);
      if (!byRoot.has(r)) byRoot.set(r, []);
      byRoot.get(r)!.push(ri);
    });
    const groups: Group[] = [];
    for (const members of byRoot.values()) {
      const set = new Set<number>();
      let hasH = false;
      let hasV = false;
      let longest = runs[members[0]];
      const hCells = new Set<number>();
      const vCells = new Set<number>();
      for (const ri of members) {
        const r = runs[ri];
        r.cells.forEach((c) => set.add(c));
        if (r.dir === 'h') {
          hasH = true;
          r.cells.forEach((c) => hCells.add(c));
        } else {
          hasV = true;
          r.cells.forEach((c) => vCells.add(c));
        }
        if (r.cells.length > longest.cells.length) longest = r;
      }
      groups.push({
        cells: [...set],
        color: longest.color,
        hasH,
        hasV,
        maxLen: longest.cells.length,
        longest: longest.cells,
        longestDir: longest.dir,
        intersections: [...hCells].filter((c) => vCells.has(c)),
      });
    }
    return groups;
  }

  private specialFor(g: Group): Special {
    if (g.maxLen >= 5) return DISCO;
    if (g.hasH && g.hasV) return BOMB;
    if (g.maxLen === 4) return g.longestDir === 'h' ? LINE_V : LINE_H;
    return NONE;
  }

  // ------------------------------------------------------------------ actions
  isAdjacent(a: number, b: number) {
    const [ax, ay] = this.xy(a);
    const [bx, by] = this.xy(b);
    return Math.abs(ax - bx) + Math.abs(ay - by) === 1;
  }

  canSwap(a: number, b: number) {
    return this.isAdjacent(a, b) && !!this.cells[a].piece && !!this.cells[b].piece;
  }

  private swapPieces(a: number, b: number) {
    const t = this.cells[a].piece;
    this.cells[a].piece = this.cells[b].piece;
    this.cells[b].piece = t;
  }

  /** Attempt a player swap. Invalid swaps leave the board untouched. */
  swap(a: number, b: number): MoveResult {
    if (!this.canSwap(a, b)) return { valid: false, steps: [] };
    const pa = this.cells[a].piece!;
    const pb = this.cells[b].piece!;
    this.swapPieces(a, b);
    // pa now sits at b, pb at a.
    if (pa.special !== NONE && pb.special !== NONE) {
      return { valid: true, steps: this.resolve(this.comboBlast(b, a), [a, b]) };
    }
    if (pa.special === DISCO || pb.special === DISCO) {
      const discoAt = pa.special === DISCO ? b : a;
      const other = pa.special === DISCO ? pb : pa;
      return { valid: true, steps: this.resolve(this.discoBlast(discoAt, other.color), [a, b]) };
    }
    const groups = this.findGroups();
    if (groups.length === 0) {
      // A lone special can always be fired by swapping it.
      if (pa.special !== NONE || pb.special !== NONE) {
        const at = pa.special !== NONE ? b : a;
        return { valid: true, steps: this.resolve({ seeds: [at], blasts: [] }, [a, b]) };
      }
      this.swapPieces(a, b);
      return { valid: false, steps: [] };
    }
    return { valid: true, steps: this.resolve(null, [a, b]) };
  }

  /** Tap a special piece to fire it in place. */
  activate(i: number): MoveResult {
    const p = this.cells[i].piece;
    if (!p || p.special === NONE) return { valid: false, steps: [] };
    if (p.special === DISCO) return { valid: true, steps: this.resolve(this.discoBlast(i, this.mostCommonColor()), [i]) };
    return { valid: true, steps: this.resolve({ seeds: [i], blasts: [] }, [i]) };
  }

  /** Booster: smash a single tile (also damages blockers). */
  hammer(i: number): MoveResult {
    if (this.cells[i].hole) return { valid: false, steps: [] };
    return { valid: true, steps: this.resolve({ seeds: [i], blasts: [{ kind: 'hammer', i }] }, [i]) };
  }

  /** Booster: lightning across a whole row. */
  rowBlast(i: number): MoveResult {
    if (this.cells[i].hole) return { valid: false, steps: [] };
    const [, y] = this.xy(i);
    const seeds: number[] = [];
    for (let x = 0; x < this.w; x++) seeds.push(this.idx(x, y));
    return { valid: true, steps: this.resolve({ seeds, blasts: [{ kind: 'row', i }] }, [i]) };
  }

  /** End-of-level encore: turn random pieces into lightning picks and fire them. */
  encore(count: number): Step[] {
    const candidates: number[] = [];
    this.cells.forEach((c, i) => {
      if (c.piece && c.piece.special === NONE) candidates.push(i);
    });
    const picks: number[] = [];
    while (picks.length < count && candidates.length) {
      const k = Math.floor(this.rand() * candidates.length);
      picks.push(candidates.splice(k, 1)[0]);
    }
    if (!picks.length) return [];
    const t = emptyStep(0);
    for (const i of picks) {
      const p = this.cells[i].piece!;
      p.special = this.rand() < 0.5 ? LINE_H : LINE_V;
      t.transforms.push({ i, piece: { ...p } });
    }
    const steps = this.resolve({ seeds: picks, blasts: [] }, []);
    return [t, ...steps];
  }

  shuffle(): Step {
    const step = emptyStep(0);
    const slots: number[] = [];
    const pieces: Piece[] = [];
    this.cells.forEach((c, i) => {
      if (c.piece && c.piece.special === NONE) {
        slots.push(i);
        pieces.push(c.piece);
      }
    });
    const before = new Map<number, number>();
    slots.forEach((s) => before.set(this.cells[s].piece!.id, s));
    for (let attempt = 0; attempt < 60; attempt++) {
      for (let k = pieces.length - 1; k > 0; k--) {
        const j = Math.floor(this.rand() * (k + 1));
        [pieces[k], pieces[j]] = [pieces[j], pieces[k]];
      }
      slots.forEach((s, k) => (this.cells[s].piece = pieces[k]));
      if (this.findGroups().length === 0 && this.findHint()) break;
      if (attempt > 40) for (const p of pieces) p.color = this.randColor();
    }
    step.shuffle = slots.map((s) => {
      const id = this.cells[s].piece!.id;
      return { id, from: before.get(id)!, to: s };
    });
    return step;
  }

  // ------------------------------------------------------------- blast logic
  private mostCommonColor() {
    const counts = new Array(COLOR_COUNT).fill(0);
    for (const c of this.cells) if (c.piece && c.piece.color >= 0) counts[c.piece.color]++;
    let best = 0;
    for (let k = 1; k < COLOR_COUNT; k++) if (counts[k] > counts[best]) best = k;
    return best;
  }

  private discoBlast(at: number, color: number): Pending {
    const targets: number[] = [at];
    this.cells.forEach((c, i) => {
      if (i !== at && c.piece && c.piece.color === color && c.piece.special !== DISCO) targets.push(i);
    });
    // The disco ball itself is consumed without re-firing.
    const disco = this.cells[at].piece;
    if (disco) disco.special = NONE;
    return { seeds: targets, blasts: [{ kind: 'disco', i: at, color, targets: targets.slice(1) }] };
  }

  /** Two specials swapped into each other. */
  private comboBlast(at: number, from: number): Pending {
    const pa = this.cells[at].piece!;
    const pb = this.cells[from].piece!;
    const sa = pa.special;
    const sb = pb.special;
    const [x, y] = this.xy(at);
    // Consume both so they don't fire individually.
    pa.special = NONE;
    pb.special = NONE;
    const seeds: number[] = [at, from];
    const has = (s: Special) => sa === s || sb === s;
    if (sa === DISCO && sb === DISCO) {
      this.cells.forEach((c, i) => {
        if (!c.hole) seeds.push(i);
      });
      return { seeds, blasts: [{ kind: 'superdisco', i: at }] };
    }
    if (has(DISCO)) {
      const other = sa === DISCO ? sb : sa;
      const otherPiece = sa === DISCO ? pb : pa;
      const color = otherPiece.color;
      const targets: number[] = [];
      const transforms: { i: number; piece: Piece }[] = [];
      this.cells.forEach((c, i) => {
        if (c.piece && c.piece.color === color && c.piece.special !== DISCO && i !== at && i !== from) {
          c.piece.special = other === BOMB ? BOMB : this.rand() < 0.5 ? LINE_H : LINE_V;
          transforms.push({ i, piece: { ...c.piece } });
          targets.push(i);
        }
      });
      return { seeds: [...seeds, ...targets], blasts: [{ kind: 'disco', i: at, color, targets }], transforms };
    }
    if (has(BOMB) && (has(LINE_H) || has(LINE_V))) {
      for (let k = -1; k <= 1; k++) {
        for (let xx = 0; xx < this.w; xx++) if (this.inside(xx, y + k)) seeds.push(this.idx(xx, y + k));
        for (let yy = 0; yy < this.h; yy++) if (this.inside(x + k, yy)) seeds.push(this.idx(x + k, yy));
      }
      return { seeds, blasts: [{ kind: 'bigcross', i: at }] };
    }
    if (sa === BOMB && sb === BOMB) {
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) if (this.inside(x + dx, y + dy)) seeds.push(this.idx(x + dx, y + dy));
      return { seeds, blasts: [{ kind: 'megabomb', i: at, radius: 3 }] };
    }
    // line + line: full cross
    for (let xx = 0; xx < this.w; xx++) seeds.push(this.idx(xx, y));
    for (let yy = 0; yy < this.h; yy++) seeds.push(this.idx(x, yy));
    return { seeds, blasts: [{ kind: 'cross', i: at }] };
  }

  private blastTargets(i: number, p: Piece, step: Step): number[] {
    const [x, y] = this.xy(i);
    const out: number[] = [];
    switch (p.special) {
      case LINE_H:
        for (let xx = 0; xx < this.w; xx++) out.push(this.idx(xx, y));
        step.blasts.push({ kind: 'row', i });
        break;
      case LINE_V:
        for (let yy = 0; yy < this.h; yy++) out.push(this.idx(x, yy));
        step.blasts.push({ kind: 'col', i });
        break;
      case BOMB:
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
            if (this.inside(x + dx, y + dy)) out.push(this.idx(x + dx, y + dy));
          }
        step.blasts.push({ kind: 'bomb', i, radius: 2 });
        break;
      case DISCO: {
        const color = this.mostCommonColor();
        const targets: number[] = [];
        this.cells.forEach((c, k) => {
          if (c.piece && c.piece.color === color) targets.push(k);
        });
        out.push(...targets);
        step.blasts.push({ kind: 'disco', i, color, targets });
        break;
      }
    }
    step.specialsFired++;
    return out;
  }

  /**
   * Clear a set of cells with chain reactions. `matched` cells came from a
   * regular match and also chip adjacent blockers.
   */
  private clearWave(step: Step, seeds: number[], matched: Set<number>, protect: Set<number>) {
    const queue = [...seeds];
    const done = new Set<number>();
    const boxHit = new Set<number>();
    const hitBox = (i: number) => {
      const c = this.cells[i];
      if (c.box > 0 && !boxHit.has(i)) {
        boxHit.add(i);
        c.box--;
        step.boxes.push({ i, v: c.box });
        step.score += 40;
      }
    };
    while (queue.length) {
      const i = queue.shift()!;
      if (done.has(i)) continue;
      done.add(i);
      const c = this.cells[i];
      if (c.hole) continue;
      if (c.box > 0) {
        hitBox(i);
        continue;
      }
      const p = c.piece;
      if (!p) continue;
      if (p.special !== NONE && !protect.has(i)) {
        queue.push(...this.blastTargets(i, p, step));
      }
      c.piece = null;
      step.clears.push({ id: p.id, i, color: p.color, special: p.special });
      if (p.color >= 0) step.collected[p.color]++;
      step.score += 60;
      if (c.light > 0) {
        c.light--;
        step.lights.push({ i, v: c.light });
        step.score += 30;
      }
      if (matched.has(i)) {
        const [x, y] = this.xy(i);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          if (this.inside(x + dx, y + dy)) hitBox(this.idx(x + dx, y + dy));
        }
      }
    }
  }

  // --------------------------------------------------------------- resolution
  private resolve(pending: Pending | null, swapped: number[]): Step[] {
    const steps: Step[] = [];
    let combo = 0;
    let first = true;
    for (let guard = 0; guard < 60; guard++) {
      const groups = this.findGroups();
      if (!groups.length && !(first && pending)) break;
      const step = emptyStep(combo);
      if (first && pending?.transforms) step.transforms.push(...pending.transforms);
      const matched = new Set<number>();
      const creations: { i: number; special: Special; color: number }[] = [];
      for (const g of groups) {
        g.cells.forEach((c) => matched.add(c));
        const sp = this.specialFor(g);
        if (sp === NONE) continue;
        let at: number | undefined;
        if (first) at = swapped.find((s) => g.cells.includes(s));
        if (at === undefined && sp === BOMB && g.intersections.length) at = g.intersections[0];
        if (at === undefined) at = g.longest[Math.floor(g.longest.length / 2)];
        creations.push({ i: at, special: sp, color: sp === DISCO ? -1 : g.color });
        step.score += sp === DISCO ? 600 : sp === BOMB ? 400 : 250;
      }
      if (first && pending) step.blasts.push(...pending.blasts);
      const seeds = [...(first && pending ? pending.seeds : []), ...matched];
      // Pieces that become specials should not fire as part of their own match.
      const protect = new Set<number>();
      this.clearWave(step, seeds, matched, protect);
      for (const cr of creations) {
        if (!this.holds(cr.i) || this.cells[cr.i].piece) continue;
        const piece = this.newPiece(cr.color, cr.special);
        this.cells[cr.i].piece = piece;
        step.creates.push({ i: cr.i, piece: { ...piece } });
      }
      step.score = Math.round(step.score * (1 + combo * 0.5));
      this.applyGravity(step);
      steps.push(step);
      combo++;
      first = false;
    }
    if (!this.findHint()) steps.push(this.shuffle());
    return steps;
  }

  private applyGravity(step: Step) {
    const { w, h } = this;
    const origin = new Map<number, number>();
    const spawnRow = new Map<number, number>();
    const move = (from: number, to: number) => {
      const p = this.cells[from].piece!;
      this.cells[to].piece = p;
      this.cells[from].piece = null;
      if (!origin.has(p.id) && !spawnRow.has(p.id)) origin.set(p.id, from);
    };
    for (let pass = 0; pass < 40; pass++) {
      let changed = false;
      // Vertical drops (pieces pass over holes, stop at blockers).
      for (let x = 0; x < w; x++) {
        for (let y = h - 1; y >= 0; y--) {
          const i = this.idx(x, y);
          if (!this.holds(i) || this.cells[i].piece) continue;
          for (let yy = y - 1; yy >= 0; yy--) {
            const c = this.cells[this.idx(x, yy)];
            if (c.hole) continue;
            if (c.box > 0) break;
            if (c.piece) {
              move(this.idx(x, yy), i);
              changed = true;
              break;
            }
          }
        }
      }
      // Spawn new pieces into empty cells open to the sky.
      for (let x = 0; x < w; x++) {
        const empties: number[] = [];
        for (let y = 0; y < h; y++) {
          const i = this.idx(x, y);
          const c = this.cells[i];
          if (c.hole) continue;
          if (c.box > 0 || c.piece) break;
          empties.push(i);
        }
        empties.forEach((i, k) => {
          const piece = this.newPiece(this.randColor());
          this.cells[i].piece = piece;
          spawnRow.set(piece.id, k - empties.length);
          step.spawns.push({ piece: { ...piece }, to: i, fromRow: k - empties.length });
          changed = true;
        });
      }
      // Diagonal / sideways slides into cells shadowed by blockers. Pieces
      // always flow from cells closer to an open column, so this terminates.
      if (!changed) {
        const dist = this.fillDistances();
        for (let y = h - 1; y >= 0 && !changed; y--) {
          for (let x = 0; x < w && !changed; x++) {
            const i = this.idx(x, y);
            if (!this.holds(i) || this.cells[i].piece || !isFinite(dist[i])) continue;
            for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) {
              const nx = x + dx;
              const ny = y + dy;
              if (!this.inside(nx, ny)) continue;
              const j = this.idx(nx, ny);
              if (this.cells[j].piece && this.holds(j) && dist[j] < dist[i]) {
                move(j, i);
                changed = true;
                break;
              }
            }
          }
        }
      }
      if (!changed) break;
    }
    // Sealed pockets (opened flight cases with no route in): a piece pops out.
    this.cells.forEach((c, i) => {
      if (!this.holds(i) || c.piece) return;
      const piece = this.newPiece(this.randColor());
      c.piece = piece;
      step.spawns.push({ piece: { ...piece }, to: i, fromRow: this.xy(i)[1] });
    });
    // Record final positions.
    this.cells.forEach((c, i) => {
      const p = c.piece;
      if (!p) return;
      if (origin.has(p.id)) {
        const from = origin.get(p.id)!;
        if (from !== i) step.falls.push({ id: p.id, from, to: i });
      }
    });
    // Spawns: replace "to" with the final resting cell.
    const finalPos = new Map<number, number>();
    this.cells.forEach((c, i) => c.piece && finalPos.set(c.piece.id, i));
    step.spawns = step.spawns
      .filter((s) => finalPos.has(s.piece.id))
      .map((s) => {
        const to = finalPos.get(s.piece.id)!;
        const [sx] = this.xy(s.to);
        const [tx, ty] = this.xy(to);
        // Start above the column the piece entered from.
        if (s.fromRow === ty && s.to === to) return { piece: s.piece, to, fromRow: ty };
        const fromRow = sx === tx ? s.fromRow : -1;
        return { piece: s.piece, to, fromRow: Math.min(fromRow, ty - 1) };
      });
  }

  /** Steps from each cell to a column open to the sky (Infinity if sealed). */
  private fillDistances(): number[] {
    const { w, h } = this;
    const dist = new Array(w * h).fill(Infinity);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        const i = this.idx(x, y);
        const c = this.cells[i];
        if (c.hole) continue;
        if (c.box > 0) break;
        dist[i] = 0;
      }
    }
    for (let changed = true, guard = 0; changed && guard < w * h; guard++) {
      changed = false;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = this.idx(x, y);
          if (!this.holds(i)) continue;
          for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            if (!this.inside(nx, ny)) continue;
            const j = this.idx(nx, ny);
            if (this.holds(j) && dist[j] + 1 < dist[i]) {
              dist[i] = dist[j] + 1;
              changed = true;
            }
          }
        }
      }
    }
    return dist;
  }

  // -------------------------------------------------------------------- hints
  /** Every valid swap on the board. */
  findAllHints(): [number, number][] {
    const out: [number, number][] = [];
    const { w, h } = this;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        for (const [dx, dy] of [[1, 0], [0, 1]]) {
          if (!this.inside(x + dx, y + dy)) continue;
          const a = this.idx(x, y);
          const b = this.idx(x + dx, y + dy);
          if (!this.cells[a].piece || !this.cells[b].piece) continue;
          this.swapPieces(a, b);
          const ok = this.matchAround(a) || this.matchAround(b);
          this.swapPieces(a, b);
          if (ok) out.push([a, b]);
        }
    return out;
  }

  /** Colour that a swap would match (for tutorials). */
  matchColorOf(a: number, b: number): number {
    this.swapPieces(a, b);
    const c = this.matchAround(a) ? this.cells[a].piece!.color : this.matchAround(b) ? this.cells[b].piece!.color : -1;
    this.swapPieces(a, b);
    return c;
  }

  findHint(): [number, number] | null {
    const { w, h } = this;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const a = this.idx(x, y);
        const pa = this.cells[a].piece;
        if (!pa) continue;
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
        ]) {
          if (!this.inside(x + dx, y + dy)) continue;
          const b = this.idx(x + dx, y + dy);
          const pb = this.cells[b].piece;
          if (!pb) continue;
          if (pa.special !== NONE || pb.special !== NONE) return [a, b];
          this.swapPieces(a, b);
          const ok = this.matchAround(a) || this.matchAround(b);
          this.swapPieces(a, b);
          if (ok) return [a, b];
        }
      }
    }
    return null;
  }

  private matchAround(i: number) {
    const [x, y] = this.xy(i);
    const c = this.colorAt(x, y);
    if (c < 0) return false;
    let hl = 1;
    for (let k = x - 1; this.colorAt(k, y) === c; k--) hl++;
    for (let k = x + 1; this.colorAt(k, y) === c; k++) hl++;
    if (hl >= 3) return true;
    let vl = 1;
    for (let k = y - 1; this.colorAt(x, k) === c; k--) vl++;
    for (let k = y + 1; this.colorAt(x, k) === c; k++) vl++;
    return vl >= 3;
  }
}

interface Pending {
  seeds: number[];
  blasts: BlastFx[];
  transforms?: { i: number; piece: Piece }[];
}
