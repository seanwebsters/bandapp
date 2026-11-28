import { getLevel, type Goal, type LevelDef } from './levels';
import { Match3, type MoveResult, type Step } from './match3';

export interface GoalProgress {
  goal: Goal;
  /** Amount still required. */
  left: number;
}

/** A level in progress: the board plus moves, score and goal tracking. */
export class LevelSession {
  readonly level: LevelDef;
  readonly board: Match3;
  movesLeft: number;
  score = 0;
  collected: number[] = [0, 0, 0, 0, 0, 0];
  specialsFired = 0;
  bestCombo = 0;

  constructor(level: LevelDef | number, seedOffset = 0) {
    this.level = typeof level === 'number' ? getLevel(level) : level;
    this.board = new Match3(this.level.w, this.level.h, this.level.colors, this.level.layout, this.level.seed + seedOffset);
    this.movesLeft = this.level.moves;
  }

  apply(res: MoveResult, costsMove = true): MoveResult {
    if (!res.valid) return res;
    if (costsMove) this.movesLeft = Math.max(0, this.movesLeft - 1);
    for (const s of res.steps) this.absorb(s);
    return res;
  }

  absorb(s: Step) {
    this.score += s.score;
    s.collected.forEach((n, c) => (this.collected[c] += n));
    this.specialsFired += s.specialsFired;
    this.bestCombo = Math.max(this.bestCombo, s.combo);
  }

  progress(): GoalProgress[] {
    return this.level.goals.map((goal) => {
      switch (goal.kind) {
        case 'collect':
          return { goal, left: Math.max(0, goal.count - this.collected[goal.color]) };
        case 'lights':
          return { goal, left: this.board.countLights() };
        case 'boxes':
          return { goal, left: this.board.countBoxes() };
        case 'score':
          return { goal, left: Math.max(0, goal.count - this.score) };
      }
    });
  }

  get won() {
    return this.progress().every((p) => p.left === 0);
  }
  get lost() {
    return !this.won && this.movesLeft <= 0;
  }
}
