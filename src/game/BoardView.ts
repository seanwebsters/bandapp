/**
 * Canvas renderer + input controller for a LevelSession. Replays engine Steps
 * as animation: swaps, pops, beams, shockwaves, falls and particle bursts.
 */
import { sfx } from '../audio/audio';
import { BOMB, DISCO, LINE_H, LINE_V, NONE, type MoveResult, type Piece, type Step } from '../engine/match3';
import type { LevelSession } from '../engine/session';
import { PIECE_COLORS, sprite } from './sprites';

interface V {
  piece: Piece;
  x: number;
  y: number;
  s: number;
  a: number;
  rot: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  kind: 'spark' | 'star' | 'chunk' | 'ring';
  rot: number;
  vr: number;
}

interface Fx {
  kind: 'row' | 'col' | 'ring' | 'ray' | 'flash';
  t0: number;
  dur: number;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  r?: number;
  color: string;
  seed: number;
}

interface Floater {
  x: number;
  y: number;
  text: string;
  t0: number;
  color: string;
}

export type BoosterMode = 'hammer' | 'row' | null;

export interface BoardCallbacks {
  onStep: (step: Step) => void;
  onMoveStart: () => void;
  onMoveEnd: (result: MoveResult) => void;
  onBooster: (mode: Exclude<BoosterMode, null>, i: number) => void;
  /** Return false to veto input (e.g. tutorial restrictions). */
  canInput: () => boolean;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const fallEase = (t: number) => {
  // Accelerate in, then a soft landing bounce.
  if (t < 0.82) {
    const u = t / 0.82;
    return u * u;
  }
  const u = (t - 0.82) / 0.18;
  return 1 - Math.sin(u * Math.PI) * 0.06;
};

export class BoardView {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private session: LevelSession;
  private cb: BoardCallbacks;
  private vis = new Map<number, V>();
  private lights: number[];
  private boxes: number[];
  private particles: Particle[] = [];
  private fx: Fx[] = [];
  private floaters: Floater[] = [];
  private raf = 0;
  private cell = 40;
  private dpr = 1;
  private W = 320;
  private H = 320;
  busy = false;
  private sel: number | null = null;
  private down: { i: number; x: number; y: number; moved: boolean } | null = null;
  private lastInput = performance.now();
  private hint: [number, number] | null = null;
  private shake = 0;
  private bg: HTMLCanvasElement | null = null;
  booster: BoosterMode = null;
  /** Tutorial: only allow this swap. */
  forced: [number, number] | null = null;
  private destroyed = false;
  private font = 'sans-serif';

  constructor(canvas: HTMLCanvasElement, session: LevelSession, cb: BoardCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.session = session;
    this.cb = cb;
    const b = session.board;
    this.lights = b.cells.map((c) => c.light);
    this.boxes = b.cells.map((c) => c.box);
    b.cells.forEach((c, i) => {
      if (c.piece) {
        const [x, y] = b.xy(i);
        this.vis.set(c.piece.id, { piece: { ...c.piece }, x, y, s: 0, a: 1, rot: 0 });
      }
    });
    this.font = getComputedStyle(document.body).getPropertyValue('--font-display').trim() || 'sans-serif';
    // Intro: pieces drop in row by row.
    this.intro();
    canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
    this.loop();
    (window as unknown as { __bandappBoard?: BoardView }).__bandappBoard = this;
  }

  /** Test/debug hook: a valid swap and where to drag it (client coords). */
  debugHint() {
    const h = this.forced ?? this.session.board.findHint();
    if (!h) return null;
    const r = this.canvas.getBoundingClientRect();
    const c = (i: number) => {
      const [x, y] = this.session.board.xy(i);
      return { x: r.left + (x + 0.5) * (r.width / this.session.board.w), y: r.top + (y + 0.5) * (r.height / this.session.board.h) };
    };
    return { a: c(h[0]), b: c(h[1]), busy: this.busy };
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
  }

  resize(cssW: number) {
    const b = this.session.board;
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.cell = Math.floor(cssW / b.w);
    this.W = this.cell * b.w;
    this.H = this.cell * b.h;
    this.canvas.style.width = `${this.W}px`;
    this.canvas.style.height = `${this.H}px`;
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    this.bg = null;
  }

  // -------------------------------------------------------------- animation
  private tween(dur: number, fn: (t: number) => void): Promise<void> {
    return new Promise((res) => {
      const t0 = performance.now();
      const tick = () => {
        if (this.destroyed) return res();
        const t = Math.min(1, (performance.now() - t0) / dur);
        fn(t);
        if (t < 1) requestAnimationFrame(tick);
        else res();
      };
      tick();
    });
  }

  private wait(ms: number) {
    return new Promise<void>((r) => setTimeout(r, ms));
  }

  private async intro() {
    this.busy = true;
    const b = this.session.board;
    const items = [...this.vis.values()];
    items.forEach((v) => {
      v.s = 1;
      v.a = 0;
    });
    const targets = items.map((v) => v.y);
    items.forEach((v) => (v.y = v.y - b.h - 1));
    const starts = items.map((v) => v.y);
    await this.tween(700, (t) => {
      items.forEach((v, k) => {
        const delay = (b.w - (v.x % b.w)) * 0.02 + (b.h - targets[k]) * 0.035;
        const u = Math.max(0, Math.min(1, (t - delay) / Math.max(0.2, 1 - delay - 0.05)));
        v.y = starts[k] + (targets[k] - starts[k]) * fallEase(u);
        v.a = Math.min(1, u * 3);
      });
    });
    items.forEach((v, k) => {
      v.y = targets[k];
      v.a = 1;
    });
    this.busy = false;
    this.lastInput = performance.now();
  }

  private center(i: number): [number, number] {
    const [x, y] = this.session.board.xy(i);
    return [(x + 0.5) * this.cell, (y + 0.5) * this.cell];
  }

  private burst(i: number, color: number, big = false) {
    const [cx, cy] = this.center(i);
    const col = PIECE_COLORS[color]?.glow ?? '#ffffff';
    const n = big ? 16 : 9;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.6 + Math.random() * 1.6) * this.cell * 0.09;
      this.particles.push({
        x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - this.cell * 0.04,
        life: 0, max: 26 + Math.random() * 20, size: this.cell * (0.04 + Math.random() * 0.06),
        color: k % 3 === 0 ? '#ffffff' : col, kind: k % 4 === 0 ? 'star' : 'spark', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      });
    }
    this.particles.push({ x: cx, y: cy, vx: 0, vy: 0, life: 0, max: 18, size: this.cell * 0.5, color: col, kind: 'ring', rot: 0, vr: 0 });
  }

  private chunks(i: number) {
    const [cx, cy] = this.center(i);
    for (let k = 0; k < 10; k++) {
      const a = Math.random() * Math.PI * 2;
      const sp = this.cell * (0.04 + Math.random() * 0.1);
      this.particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - this.cell * 0.08, life: 0, max: 30 + Math.random() * 15, size: this.cell * (0.06 + Math.random() * 0.08), color: k % 2 ? '#8c86a6' : '#3a3352', kind: 'chunk', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 });
    }
  }

  async playSteps(steps: Step[]) {
    for (const step of steps) await this.playStep(step);
  }

  private async playStep(step: Step) {
    const b = this.session.board;
    const now = performance.now();

    if (step.shuffle) {
      this.floaters.push({ x: this.W / 2, y: this.H / 2, text: 'Remix!', t0: now, color: '#ffffff' });
      const moves = step.shuffle.map((m) => ({ v: this.vis.get(m.id)!, from: b.xy(m.from), to: b.xy(m.to) })).filter((m) => m.v);
      await this.tween(520, (t) => {
        const e = easeInOut(t);
        moves.forEach((m) => {
          m.v.x = m.from[0] + (m.to[0] - m.from[0]) * e;
          m.v.y = m.from[1] + (m.to[1] - m.from[1]) * e;
          m.v.s = 1 - Math.sin(t * Math.PI) * 0.35;
        });
      });
      this.cb.onStep(step);
      return;
    }

    // Transforms (pieces becoming specials before firing).
    if (step.transforms.length) {
      step.transforms.forEach((tr) => {
        const v = this.vis.get(tr.piece.id);
        if (v) v.piece = { ...tr.piece };
        this.burst(tr.i, tr.piece.color, false);
      });
      sfx.create();
      await this.wait(260);
    }

    // Blasts
    let boom = false;
    let zap = false;
    let disco = false;
    for (const bl of step.blasts) {
      const [cx, cy] = this.center(bl.i);
      const seed = Math.random() * 1000;
      switch (bl.kind) {
        case 'row':
          this.fx.push({ kind: 'row', t0: now, dur: 420, x: cx, y: cy, color: '#bfe8ff', seed });
          zap = true;
          break;
        case 'col':
          this.fx.push({ kind: 'col', t0: now, dur: 420, x: cx, y: cy, color: '#bfe8ff', seed });
          zap = true;
          break;
        case 'cross':
          this.fx.push({ kind: 'row', t0: now, dur: 480, x: cx, y: cy, color: '#ffe9ff', seed });
          this.fx.push({ kind: 'col', t0: now, dur: 480, x: cx, y: cy, color: '#ffe9ff', seed: seed + 1 });
          zap = true;
          break;
        case 'bigcross':
          for (const k of [-1, 0, 1]) {
            this.fx.push({ kind: 'row', t0: now, dur: 520, x: cx, y: cy + k * this.cell, color: '#fff4c2', seed: seed + k });
            this.fx.push({ kind: 'col', t0: now, dur: 520, x: cx + k * this.cell, y: cy, color: '#fff4c2', seed: seed + k + 5 });
          }
          zap = boom = true;
          break;
        case 'bomb':
        case 'megabomb':
          this.fx.push({ kind: 'ring', t0: now, dur: 520, x: cx, y: cy, r: (bl.radius ?? 2) + 0.8, color: '#ffd27a', seed });
          this.fx.push({ kind: 'flash', t0: now, dur: 240, x: cx, y: cy, r: (bl.radius ?? 2) + 0.5, color: '#ffffff', seed });
          boom = true;
          this.shake = bl.kind === 'megabomb' ? 14 : 8;
          break;
        case 'hammer':
          this.fx.push({ kind: 'ring', t0: now, dur: 360, x: cx, y: cy, r: 0.9, color: '#ffffff', seed });
          boom = true;
          this.shake = 5;
          break;
        case 'disco':
          (bl.targets ?? []).forEach((ti, k) => {
            const [tx, ty] = this.center(ti);
            this.fx.push({ kind: 'ray', t0: now + k * 18, dur: 420, x: cx, y: cy, x2: tx, y2: ty, color: PIECE_COLORS[bl.color ?? 0]?.glow ?? '#fff', seed: seed + k });
          });
          disco = true;
          break;
        case 'superdisco':
          this.fx.push({ kind: 'flash', t0: now, dur: 600, x: this.W / 2, y: this.H / 2, r: 12, color: '#ffd6ff', seed });
          this.fx.push({ kind: 'ring', t0: now, dur: 700, x: cx, y: cy, r: 10, color: '#ff9ae0', seed });
          disco = boom = true;
          this.shake = 16;
          break;
      }
    }
    if (zap) sfx.zap();
    if (boom) sfx.boom();
    if (disco) {
      sfx.disco();
      await this.wait(Math.min(500, 180 + step.blasts.reduce((n, bl) => n + (bl.targets?.length ?? 0), 0) * 18));
    }

    // Clear animation
    const clearing = step.clears.map((c) => ({ c, v: this.vis.get(c.id) })).filter((x) => x.v) as { c: Step['clears'][0]; v: V }[];
    if (clearing.length) sfx.match(step.combo);
    clearing.forEach(({ c }) => this.burst(c.i, c.color, c.special !== NONE));
    step.boxes.forEach((bx) => {
      this.boxes[bx.i] = bx.v;
      this.chunks(bx.i);
    });
    if (step.boxes.length) sfx.box();
    step.lights.forEach((l) => {
      this.lights[l.i] = l.v;
      const [cx, cy] = this.center(l.i);
      this.particles.push({ x: cx, y: cy, vx: 0, vy: 0, life: 0, max: 24, size: this.cell * 0.7, color: '#ffe9a0', kind: 'ring', rot: 0, vr: 0 });
    });
    if (step.lights.length) sfx.light();
    if (step.score && clearing.length) {
      let sx = 0;
      let sy = 0;
      clearing.forEach(({ c }) => {
        const [x, y] = this.center(c.i);
        sx += x;
        sy += y;
      });
      this.floaters.push({ x: sx / clearing.length, y: sy / clearing.length, text: `+${step.score}`, t0: now, color: step.combo > 1 ? '#ffd75a' : '#ffffff' });
    }
    await this.tween(200, (t) => {
      clearing.forEach(({ v }) => {
        v.s = t < 0.35 ? 1 + t * 0.6 : (1.21 * (1 - t)) / 0.65;
        v.a = 1 - Math.max(0, t - 0.4) / 0.6;
      });
    });
    clearing.forEach(({ c }) => this.vis.delete(c.id));

    // New specials pop in.
    if (step.creates.length) {
      sfx.create();
      const made = step.creates.map((cr) => {
        const [x, y] = b.xy(cr.i);
        const v: V = { piece: { ...cr.piece }, x, y, s: 0, a: 1, rot: 0 };
        this.vis.set(cr.piece.id, v);
        this.burst(cr.i, cr.piece.color >= 0 ? cr.piece.color : 4, true);
        return v;
      });
      await this.tween(220, (t) => made.forEach((v) => (v.s = easeOutBack(t))));
    }

    this.cb.onStep(step);

    // Falls and refills
    const movers: { v: V; fx: number; fy: number; tx: number; ty: number; dur: number; pop?: boolean }[] = [];
    for (const f of step.falls) {
      const v = this.vis.get(f.id);
      if (!v) continue;
      const [fx, fy] = b.xy(f.from);
      const [tx, ty] = b.xy(f.to);
      movers.push({ v, fx, fy, tx, ty, dur: 120 + Math.hypot(tx - fx, ty - fy) * 55 });
    }
    for (const sp of step.spawns) {
      const [tx, ty] = b.xy(sp.to);
      const pop = sp.fromRow === ty;
      const v: V = { piece: { ...sp.piece }, x: tx, y: sp.fromRow, s: pop ? 0 : 1, a: 1, rot: 0 };
      this.vis.set(sp.piece.id, v);
      movers.push({ v, fx: tx, fy: sp.fromRow, tx, ty, dur: pop ? 260 : 120 + (ty - sp.fromRow) * 55, pop });
    }
    if (movers.length) {
      const maxDur = Math.min(700, Math.max(...movers.map((m) => m.dur)));
      await this.tween(maxDur, (t) => {
        const ms = t * maxDur;
        movers.forEach((m) => {
          const u = Math.min(1, ms / Math.min(m.dur, maxDur));
          if (m.pop) {
            m.v.s = easeOutBack(u);
            return;
          }
          const e = fallEase(u);
          m.v.x = m.fx + (m.tx - m.fx) * e;
          m.v.y = m.fy + (m.ty - m.fy) * e;
        });
      });
      movers.forEach((m) => {
        m.v.x = m.tx;
        m.v.y = m.ty;
        m.v.s = 1;
      });
    }
  }

  /** Run a resolved move: animate the swap (if any), then all steps. */
  async perform(res: MoveResult, swap?: { a: number; b: number; ida: number; idb: number }) {
    this.busy = true;
    this.hint = null;
    this.cb.onMoveStart();
    if (swap) await this.animateSwap(swap.a, swap.b, swap.ida, swap.idb, false);
    await this.playSteps(res.steps);
    this.busy = false;
    this.lastInput = performance.now();
    this.cb.onMoveEnd(res);
  }

  private async animateSwap(a: number, b: number, ida: number, idb: number, back: boolean) {
    const bd = this.session.board;
    const va = this.vis.get(ida);
    const vb = this.vis.get(idb);
    const [ax, ay] = bd.xy(a);
    const [bx, by] = bd.xy(b);
    sfx.swap();
    await this.tween(150, (t) => {
      const e = easeInOut(t);
      if (va) {
        va.x = ax + (bx - ax) * e;
        va.y = ay + (by - ay) * e;
        va.s = 1 + Math.sin(t * Math.PI) * 0.12;
      }
      if (vb) {
        vb.x = bx + (ax - bx) * e;
        vb.y = by + (ay - by) * e;
        vb.s = 1 - Math.sin(t * Math.PI) * 0.08;
      }
    });
    if (back) {
      sfx.invalid();
      await this.tween(170, (t) => {
        const e = easeInOut(t);
        if (va) {
          va.x = bx + (ax - bx) * e;
          va.y = by + (ay - by) * e;
        }
        if (vb) {
          vb.x = ax + (bx - ax) * e;
          vb.y = ay + (by - ay) * e;
        }
      });
    }
  }

  private async trySwap(a: number, b: number) {
    const bd = this.session.board;
    if (!bd.canSwap(a, b)) return;
    if (this.forced && !((this.forced[0] === a && this.forced[1] === b) || (this.forced[0] === b && this.forced[1] === a))) {
      sfx.invalid();
      return;
    }
    this.sel = null;
    const ida = bd.cells[a].piece!.id;
    const idb = bd.cells[b].piece!.id;
    const res = bd.swap(a, b);
    if (!res.valid) {
      this.busy = true;
      await this.animateSwap(a, b, ida, idb, true);
      this.busy = false;
      return;
    }
    this.session.apply(res);
    await this.perform(res, { a, b, ida, idb });
  }

  async externalMove(res: MoveResult) {
    await this.perform(res);
  }

  // ------------------------------------------------------------------ input
  private cellAt(e: PointerEvent): number | null {
    const r = this.canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * this.session.board.w);
    const y = Math.floor(((e.clientY - r.top) / r.height) * this.session.board.h);
    if (!this.session.board.inside(x, y)) return null;
    return this.session.board.idx(x, y);
  }

  private onDown = (e: PointerEvent) => {
    if (this.busy || !this.cb.canInput()) return;
    const i = this.cellAt(e);
    if (i === null) return;
    e.preventDefault();
    this.lastInput = performance.now();
    this.hint = null;
    if (this.booster) {
      if (this.session.board.cells[i].hole) return;
      this.cb.onBooster(this.booster, i);
      return;
    }
    if (!this.session.board.cells[i].piece) return;
    this.down = { i, x: e.clientX, y: e.clientY, moved: false };
  };

  private onMove = (e: PointerEvent) => {
    if (!this.down || this.busy) return;
    const dx = e.clientX - this.down.x;
    const dy = e.clientY - this.down.y;
    const th = this.canvas.getBoundingClientRect().width / this.session.board.w * 0.35;
    if (Math.abs(dx) < th && Math.abs(dy) < th) return;
    const bd = this.session.board;
    const [x, y] = bd.xy(this.down.i);
    const [nx, ny] = Math.abs(dx) > Math.abs(dy) ? [x + Math.sign(dx), y] : [x, y + Math.sign(dy)];
    const from = this.down.i;
    this.down = null;
    if (!bd.inside(nx, ny)) return;
    void this.trySwap(from, bd.idx(nx, ny));
  };

  private onUp = () => {
    if (!this.down) return;
    const i = this.down.i;
    this.down = null;
    const bd = this.session.board;
    if (this.sel !== null && this.sel !== i && bd.isAdjacent(this.sel, i)) {
      const a = this.sel;
      this.sel = null;
      void this.trySwap(a, i);
      return;
    }
    const p = bd.cells[i].piece;
    if (this.sel === i && p && p.special !== NONE && !this.forced) {
      // Double tap a power-up to fire it in place.
      this.sel = null;
      const res = bd.activate(i);
      if (res.valid) {
        this.session.apply(res);
        void this.perform(res);
      }
      return;
    }
    this.sel = i;
    sfx.tap();
  };

  // ---------------------------------------------------------------- drawing
  private buildBg() {
    const b = this.session.board;
    const cv = document.createElement('canvas');
    cv.width = this.canvas.width;
    cv.height = this.canvas.height;
    const c = cv.getContext('2d')!;
    c.scale(this.dpr, this.dpr);
    const s = this.cell;
    // Soft outer glow behind the playable shape.
    c.save();
    c.shadowColor = 'rgba(180,120,255,0.55)';
    c.shadowBlur = s * 0.35;
    c.fillStyle = 'rgba(30,14,70,0.92)';
    b.cells.forEach((cell, i) => {
      if (cell.hole) return;
      const [x, y] = b.xy(i);
      c.beginPath();
      c.roundRect(x * s - 1, y * s - 1, s + 2, s + 2, s * 0.18);
      c.fill();
    });
    c.restore();
    b.cells.forEach((cell, i) => {
      if (cell.hole) return;
      const [x, y] = b.xy(i);
      const odd = (x + y) % 2 === 0;
      const g = c.createLinearGradient(0, y * s, 0, (y + 1) * s);
      g.addColorStop(0, odd ? 'rgba(122,86,214,0.55)' : 'rgba(98,66,190,0.5)');
      g.addColorStop(1, odd ? 'rgba(84,52,168,0.55)' : 'rgba(70,42,150,0.5)');
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(x * s + s * 0.04, y * s + s * 0.04, s * 0.92, s * 0.92, s * 0.16);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.07)';
      c.lineWidth = 1;
      c.stroke();
    });
    this.bg = cv;
  }

  private drawLight(c: CanvasRenderingContext2D, i: number, v: number, t: number) {
    const [x, y] = this.session.board.xy(i);
    const s = this.cell;
    const pulse = 0.75 + Math.sin(t / 420 + i) * 0.15;
    const g = c.createRadialGradient((x + 0.5) * s, (y + 0.5) * s, s * 0.05, (x + 0.5) * s, (y + 0.5) * s, s * 0.62);
    g.addColorStop(0, `rgba(255,244,190,${pulse})`);
    g.addColorStop(0.55, `rgba(255,196,64,${0.85 * pulse})`);
    g.addColorStop(1, 'rgba(255,140,20,0.45)');
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(x * s + s * 0.05, y * s + s * 0.05, s * 0.9, s * 0.9, s * 0.16);
    c.fill();
    c.strokeStyle = v > 1 ? '#fff6c8' : 'rgba(255,220,130,0.8)';
    c.lineWidth = v > 1 ? s * 0.06 : s * 0.03;
    c.stroke();
    if (v > 1) {
      c.beginPath();
      c.roundRect(x * s + s * 0.14, y * s + s * 0.14, s * 0.72, s * 0.72, s * 0.12);
      c.strokeStyle = 'rgba(255,246,200,0.7)';
      c.lineWidth = s * 0.025;
      c.stroke();
    }
  }

  private drawBox(c: CanvasRenderingContext2D, i: number, hp: number) {
    const [x, y] = this.session.board.xy(i);
    const s = this.cell;
    const px = x * s + s * 0.06;
    const py = y * s + s * 0.06;
    const w = s * 0.88;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)';
    c.shadowBlur = s * 0.1;
    c.shadowOffsetY = s * 0.05;
    const g = c.createLinearGradient(0, py, 0, py + w);
    g.addColorStop(0, hp > 1 ? '#3f3a58' : '#4a4466');
    g.addColorStop(1, hp > 1 ? '#1b1728' : '#25203a');
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(px, py, w, w, s * 0.1);
    c.fill();
    c.restore();
    // aluminium edging
    c.strokeStyle = '#b9b4cf';
    c.lineWidth = s * 0.05;
    c.beginPath();
    c.roundRect(px + s * 0.03, py + s * 0.03, w - s * 0.06, w - s * 0.06, s * 0.08);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.25)';
    c.lineWidth = s * 0.015;
    c.beginPath();
    c.moveTo(px + s * 0.1, py + w * 0.5);
    c.lineTo(px + w - s * 0.1, py + w * 0.5);
    c.stroke();
    // corners
    c.fillStyle = '#e8e4f6';
    for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      c.beginPath();
      c.roundRect(px + cx * (w - s * 0.2), py + cy * (w - s * 0.2), s * 0.2, s * 0.2, s * 0.05);
      c.fill();
    }
    // latch
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.roundRect(px + w / 2 - s * 0.09, py + w / 2 - s * 0.07, s * 0.18, s * 0.14, s * 0.03);
    c.fill();
    if (hp > 1) {
      c.fillStyle = 'rgba(255,79,176,0.9)';
      c.fillRect(px + w * 0.28, py + s * 0.04, s * 0.06, w - s * 0.08);
      c.fillRect(px + w * 0.66, py + s * 0.04, s * 0.06, w - s * 0.08);
    }
  }

  private lightning(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, seed: number, amp: number) {
    const n = 14;
    c.beginPath();
    c.moveTo(x0, y0);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let k = 1; k < n; k++) {
      const t = k / n;
      const j = Math.sin(seed * 13.1 + k * 7.7 + performance.now() / 40) * amp;
      c.lineTo(x0 + dx * t + nx * j, y0 + dy * t + ny * j);
    }
    c.lineTo(x1, y1);
  }

  private loop = () => {
    if (this.destroyed) return;
    this.raf = requestAnimationFrame(this.loop);
    this.draw();
  };

  private draw() {
    const c = this.ctx;
    const b = this.session.board;
    const s = this.cell;
    const t = performance.now();
    if (!this.bg) this.buildBg();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.shake > 0.2) {
      c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake *= 0.86;
    }
    c.drawImage(this.bg!, 0, 0, this.W, this.H);
    this.lights.forEach((v, i) => v > 0 && this.drawLight(c, i, v, t));

    // Selection highlight
    if (this.sel !== null) {
      const [x, y] = b.xy(this.sel);
      c.strokeStyle = 'rgba(255,255,255,0.9)';
      c.lineWidth = s * 0.05;
      c.beginPath();
      c.roundRect(x * s + s * 0.05, y * s + s * 0.05, s * 0.9, s * 0.9, s * 0.18);
      c.stroke();
    }

    // Idle hint
    if (!this.busy && !this.booster && t - this.lastInput > 5500) {
      if (!this.hint) this.hint = this.forced ?? b.findHint();
    }
    const hintIds = new Set<number>();
    if (this.hint) this.hint.forEach((i) => b.cells[i].piece && hintIds.add(b.cells[i].piece!.id));
    if (this.forced) this.forced.forEach((i) => b.cells[i].piece && hintIds.add(b.cells[i].piece!.id));

    // Pieces (clipped to the board top so spawns slide in from above)
    c.save();
    c.beginPath();
    c.rect(-s, 0, this.W + 2 * s, this.H + s);
    c.clip();
    const px = Math.round(s * this.dpr);
    for (const v of this.vis.values()) {
      if (v.a <= 0 || v.s <= 0) continue;
      let sc = v.s;
      let wob = 0;
      if (hintIds.has(v.piece.id)) {
        sc *= 1 + Math.sin(t / 140) * 0.07;
        wob = Math.sin(t / 110) * 0.08;
      }
      const sp = v.piece.special;
      if (sp !== NONE) sc *= 1 + Math.sin(t / 260 + v.piece.id) * 0.03;
      const img = sprite(v.piece.color, sp, px);
      const cx = (v.x + 0.5) * s;
      const cy = (v.y + 0.5) * s;
      const size = s * 0.92 * sc;
      c.globalAlpha = v.a;
      if (wob || v.rot) {
        c.save();
        c.translate(cx, cy);
        c.rotate(wob + v.rot);
        c.drawImage(img, -size / 2, -size / 2, size, size);
        c.restore();
      } else {
        c.drawImage(img, cx - size / 2, cy - size / 2, size, size);
      }
      if (sp === DISCO) {
        // live sparkles on the mirror ball
        c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const a = t / 500 + k * 2.1;
          const sx = cx + Math.cos(a) * s * 0.22;
          const sy = cy + Math.sin(a * 1.3) * s * 0.2;
          const r = s * (0.05 + 0.04 * Math.sin(t / 120 + k));
          c.fillStyle = 'rgba(255,255,255,0.9)';
          c.beginPath();
          c.moveTo(sx, sy - r * 2);
          c.lineTo(sx + r * 0.4, sy);
          c.lineTo(sx, sy + r * 2);
          c.lineTo(sx - r * 0.4, sy);
          c.closePath();
          c.fill();
          c.beginPath();
          c.moveTo(sx - r * 2, sy);
          c.lineTo(sx, sy + r * 0.4);
          c.lineTo(sx + r * 2, sy);
          c.lineTo(sx, sy - r * 0.4);
          c.closePath();
          c.fill();
        }
        c.globalCompositeOperation = 'source-over';
      } else if (sp === LINE_H || sp === LINE_V || sp === BOMB) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = 0.15 + 0.12 * Math.sin(t / 200 + v.piece.id);
        c.drawImage(img, cx - size / 2, cy - size / 2, size, size);
        c.globalCompositeOperation = 'source-over';
      }
      c.globalAlpha = 1;
    }
    c.restore();

    this.boxes.forEach((hp, i) => hp > 0 && this.drawBox(c, i, hp));

    // Booster targeting overlay
    if (this.booster) {
      c.fillStyle = `rgba(255,255,255,${0.05 + 0.04 * Math.sin(t / 200)})`;
      c.fillRect(0, 0, this.W, this.H);
    }

    // Effects
    c.globalCompositeOperation = 'lighter';
    this.fx = this.fx.filter((f) => t - f.t0 < f.dur);
    for (const f of this.fx) {
      const u = (t - f.t0) / f.dur;
      if (u < 0) continue;
      const fade = 1 - u;
      switch (f.kind) {
        case 'row':
        case 'col': {
          const horiz = f.kind === 'row';
          const reach = Math.min(1, u * 3);
          const x0 = horiz ? f.x - reach * this.W : f.x;
          const x1 = horiz ? f.x + reach * this.W : f.x;
          const y0 = horiz ? f.y : f.y - reach * this.H;
          const y1 = horiz ? f.y : f.y + reach * this.H;
          c.lineCap = 'round';
          c.strokeStyle = `rgba(140,200,255,${0.35 * fade})`;
          c.lineWidth = s * 0.9 * fade;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
          for (const [w, a] of [[s * 0.18, 0.9], [s * 0.07, 1]] as const) {
            this.lightning(c, x0, y0, x1, y1, f.seed, s * 0.16);
            c.strokeStyle = a === 1 ? `rgba(255,255,255,${fade})` : `rgba(${horiz ? '170,220,255' : '220,190,255'},${a * fade})`;
            c.lineWidth = w;
            c.stroke();
          }
          break;
        }
        case 'ring': {
          const r = (f.r ?? 2) * s * (0.2 + easeOutBack(Math.min(1, u)) * 0.8);
          c.strokeStyle = f.color;
          c.globalAlpha = fade;
          c.lineWidth = s * 0.25 * fade + 1;
          c.beginPath();
          c.arc(f.x, f.y, r, 0, Math.PI * 2);
          c.stroke();
          c.globalAlpha = 1;
          break;
        }
        case 'flash': {
          const r = (f.r ?? 2) * s;
          const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
          g.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`);
          g.addColorStop(1, 'rgba(255,200,255,0)');
          c.fillStyle = g;
          c.fillRect(f.x - r, f.y - r, r * 2, r * 2);
          break;
        }
        case 'ray': {
          const reach = Math.min(1, u * 2.5);
          const x1 = f.x + (f.x2! - f.x) * reach;
          const y1 = f.y + (f.y2! - f.y) * reach;
          this.lightning(c, f.x, f.y, x1, y1, f.seed, s * 0.08);
          c.strokeStyle = f.color;
          c.globalAlpha = fade;
          c.lineWidth = s * 0.12;
          c.stroke();
          c.strokeStyle = '#ffffff';
          c.lineWidth = s * 0.04;
          c.stroke();
          c.globalAlpha = 1;
          break;
        }
      }
    }

    // Particles
    this.particles = this.particles.filter((p) => p.life < p.max);
    for (const p of this.particles) {
      p.life++;
      const k = 1 - p.life / p.max;
      if (p.kind === 'ring') {
        c.strokeStyle = p.color;
        c.globalAlpha = k * 0.8;
        c.lineWidth = s * 0.06 * k + 0.5;
        c.beginPath();
        c.arc(p.x, p.y, p.size * (1.2 - k * 0.8), 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = 1;
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += s * (p.kind === 'chunk' ? 0.012 : 0.005);
      p.vx *= 0.96;
      p.rot += p.vr;
      c.globalAlpha = Math.min(1, k * 1.4);
      c.fillStyle = p.color;
      if (p.kind === 'chunk') {
        c.globalCompositeOperation = 'source-over';
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        c.restore();
        c.globalCompositeOperation = 'lighter';
      } else if (p.kind === 'star') {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        const r = p.size * 1.3;
        c.beginPath();
        for (let q = 0; q < 8; q++) {
          const a = (q * Math.PI) / 4;
          const rr = q % 2 ? r * 0.35 : r;
          c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.closePath();
        c.fill();
        c.restore();
      } else {
        c.beginPath();
        c.arc(p.x, p.y, p.size * k + 0.4, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';

    // Floating score text
    this.floaters = this.floaters.filter((f) => t - f.t0 < 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const f of this.floaters) {
      const u = (t - f.t0) / 900;
      const sc = u < 0.15 ? easeOutBack(u / 0.15) : 1;
      c.globalAlpha = 1 - Math.max(0, u - 0.6) / 0.4;
      c.font = `800 ${Math.round(s * 0.42 * sc)}px ${this.font}`;
      c.lineWidth = s * 0.1;
      c.strokeStyle = 'rgba(40,10,80,0.9)';
      c.strokeText(f.text, f.x, f.y - u * s * 0.8);
      c.fillStyle = f.color;
      c.fillText(f.text, f.x, f.y - u * s * 0.8);
    }
    c.globalAlpha = 1;
  }
}
