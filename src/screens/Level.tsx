import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx, stopAmbient } from '../audio/audio';
import { Performer } from '../art/people';
import { SafeImg } from '../ui/SafeImg';
import { getLevel, LEVELS_PER_ALBUM, starRating, TOTAL_LEVELS, type Goal } from '../engine/levels';
import { DISCO, LINE_V, type MoveResult, type Step } from '../engine/match3';
import { LevelSession } from '../engine/session';
import { BoardView, type BoosterMode } from '../game/BoardView';
import { spriteUrl } from '../game/sprites';
import { BOOSTERS, type BoosterId } from '../state/content';
import {
  buyBooster, buyMovesWithCoins, finishLevel, getState, levelPlayable, livesNow, setOnboarding, startLevel, toast, useArtist, useBooster, useGame, type WinRewards,
} from '../state/store';
import { CoinIcon, HeartIcon, I, StarIcon } from '../ui/icons';
import { Btn, Count, fmt, Modal } from '../ui/kit';
import { pop, push, replaceTop } from '../ui/nav';

const CALLOUTS = ['', '', 'Nice!', 'Great!', 'Amazing!', 'Spectacular!', 'Legendary!'];
const MOVES_PRICE = 900;

export function GoalIcon({ goal, size = 34 }: { goal: Goal; size?: number }) {
  if (goal.kind === 'collect') return <img src={spriteUrl(goal.color)} width={size} height={size} alt="" draggable={false} />;
  if (goal.kind === 'lights') return <span className="goal-light" style={{ width: size * 0.8, height: size * 0.8 }} />;
  if (goal.kind === 'boxes') return <span className="goal-box" style={{ width: size * 0.8, height: size * 0.8 }} />;
  return <StarIcon size={size * 0.85} />;
}

export function goalText(g: Goal, pieceNames: string[]) {
  switch (g.kind) {
    case 'collect': return `Collect ${g.count} ${pieceNames[g.color]}s`;
    case 'lights': return `Light all ${g.count} spotlights`;
    case 'boxes': return `Break ${g.count} flight cases`;
    case 'score': return `Score ${fmt(g.count)}`;
  }
}

type Phase = 'intro' | 'play' | 'encore' | 'won' | 'outOfMoves' | 'lost';

export function LevelScreen({ n }: { n: number }) {
  const artist = useArtist();
  const level = getLevel(n);
  const album = artist.albums[level.album];
  const onboarding = useGame((s) => s.onboarding);
  const [tutorial] = useState(n === 1 && onboarding < 4);
  const [phase, setPhase] = useState<Phase>(tutorial ? 'play' : 'intro');
  const [session, setSession] = useState<LevelSession | null>(null);
  const [, force] = useState(0);
  const [callout, setCallout] = useState<{ text: string; key: number } | null>(null);
  const [booster, setBooster] = useState<BoosterMode>(null);
  const [rewards, setRewards] = useState<WinRewards | null>(null);
  const [paused, setPaused] = useState(false);
  const [tutStep, setTutStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardWrap = useRef<HTMLDivElement>(null);
  const view = useRef<BoardView | null>(null);
  const ended = useRef(false);
  const pausedRef = useRef(false);
  const tutRef = useRef(0);
  pausedRef.current = paused;
  tutRef.current = tutStep;
  const boosters = useGame((s) => s.boosters);
  const coins = useGame((s) => s.coins);

  useEffect(() => stopAmbient(), []);

  const begin = () => {
    if (!levelPlayable(getState(), n)) {
      toast('Finish the previous level first', 'plain');
      return;
    }
    if (!startLevel()) {
      push({ kind: 'shop', section: 'coins' });
      toast('Out of lives — refill in the shop or wait a little', 'pink');
      return;
    }
    setSession(new LevelSession(level, tutorial ? 0 : Math.floor(Math.random() * 100000)));
    setPhase('play');
  };

  useEffect(() => {
    if (tutorial && !session) begin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mount the board view.
  useEffect(() => {
    if (!session || !canvasRef.current || !boardWrap.current) return;
    ended.current = false;
    const v = new BoardView(canvasRef.current, session, {
      onStep: (step: Step) => {
        force((x) => x + 1);
        if (step.combo >= 2) {
          const text = CALLOUTS[Math.min(step.combo, CALLOUTS.length - 1)];
          setCallout({ text, key: Date.now() });
        }
        if (step.creates.some((c) => c.piece.special === DISCO)) setCallout({ text: 'Disco!', key: Date.now() });
      },
      onMoveStart: () => force((x) => x + 1),
      onMoveEnd: (_res: MoveResult) => {
        force((x) => x + 1);
        checkEnd();
      },
      onBooster: (mode, i) => applyBooster(mode, i),
      canInput: () => !pausedRef.current,
    });
    if (tutorial) {
      const all = session.board.findAllHints();
      const goalColor = level.goals[0].kind === 'collect' ? level.goals[0].color : -1;
      const hint = all.find(([a, b]) => session.board.matchColorOf(a, b) === goalColor) ?? all[0];
      if (hint) v.forced = hint;
    }
    view.current = v;
    const ro = new ResizeObserver(() => {
      if (!boardWrap.current) return;
      const w = Math.min(boardWrap.current.clientWidth, (boardWrap.current.clientHeight || 9999));
      v.resize(Math.max(240, w));
    });
    ro.observe(boardWrap.current);
    return () => {
      ro.disconnect();
      v.destroy();
      view.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  useEffect(() => {
    if (view.current) view.current.booster = booster;
  }, [booster]);

  const checkEnd = async () => {
    const s = session;
    const v = view.current;
    if (!s || !v || ended.current) return;
    if (tutorial && tutRef.current === 0) {
      tutRef.current = 1;
      setTutStep(1);
      v.forced = null;
    }
    if (s.won) {
      ended.current = true;
      setPhase('encore');
      sfx.win();
      setCallout({ text: 'Level complete!', key: Date.now() });
      await new Promise((r) => setTimeout(r, 900));
      const movesLeft = s.movesLeft;
      const stars = starRating(level, movesLeft);
      // Encore: remaining moves become lightning picks.
      const encoreCount = Math.min(movesLeft, 12);
      if (encoreCount > 0) {
        setCallout({ text: 'Encore!', key: Date.now() });
        const steps = s.board.encore(encoreCount);
        steps.forEach((st) => s.absorb(st));
        s.movesLeft = 0;
        force((x) => x + 1);
        await v.playSteps(steps);
      }
      const r = finishLevel({ level: n, won: true, stars, score: s.score, pieces: s.collected, specials: s.specialsFired, bestCombo: s.bestCombo, movesLeft });
      setRewards(r);
      if (tutorial) setOnboarding(4);
      setPhase('won');
    } else if (s.lost) {
      ended.current = true;
      sfx.lose();
      setPhase('outOfMoves');
    }
  };

  const applyBooster = async (mode: Exclude<BoosterMode, null>, i: number) => {
    const s = session;
    const v = view.current;
    if (!s || !v || v.busy) return;
    const id: BoosterId = mode === 'hammer' ? 'hammer' : 'row';
    if (!useBooster(id)) return;
    setBooster(null);
    const res = mode === 'hammer' ? s.board.hammer(i) : s.board.rowBlast(i);
    s.apply(res, false);
    await v.externalMove(res);
  };

  const tapBooster = async (id: BoosterId) => {
    const s = session;
    const v = view.current;
    if (!s || !v || v.busy || phase !== 'play') return;
    if (boosters[id] <= 0) {
      const b = BOOSTERS.find((x) => x.id === id)!;
      if (buyBooster(id)) {
        sfx.coin();
        toast(`${b.name} purchased`, 'gold');
      } else {
        toast(`${b.name} costs ${b.price} coins`, 'plain');
        push({ kind: 'shop', section: 'boosters' });
      }
      return;
    }
    if (id === 'hammer' || id === 'row') {
      setBooster((b) => (b === id ? null : id));
      return;
    }
    if (!useBooster(id)) return;
    if (id === 'moves') {
      s.movesLeft += 5;
      force((x) => x + 1);
      sfx.create();
      setCallout({ text: '+5 Moves', key: Date.now() });
      return;
    }
    if (id === 'shuffle') {
      const st = s.board.shuffle();
      await v.externalMove({ valid: true, steps: [st] });
    }
  };

  const continueWithMoves = () => {
    const s = session;
    if (!s) return;
    if (!buyMovesWithCoins(MOVES_PRICE)) {
      push({ kind: 'shop', section: 'coins' });
      return;
    }
    sfx.coin();
    s.movesLeft += 5;
    ended.current = false;
    setPhase('play');
    force((x) => x + 1);
  };

  const giveUp = () => {
    const s = session;
    if (s) finishLevel({ level: n, won: false, stars: 0, score: s.score, pieces: s.collected, specials: s.specialsFired, bestCombo: s.bestCombo, movesLeft: 0 });
    setPhase('lost');
  };

  const quit = () => {
    if (session && phase === 'play' && !ended.current && session.movesLeft < level.moves) {
      finishLevel({ level: n, won: false, stars: 0, score: session.score, pieces: session.collected, specials: session.specialsFired, bestCombo: session.bestCombo, movesLeft: 0 });
    }
    pop();
  };

  const progress = session?.progress() ?? level.goals.map((g) => ({ goal: g, left: g.count }));
  const movesLeft = session?.movesLeft ?? level.moves;
  const headerStyle = useMemo(
    () => ({ background: `linear-gradient(180deg, ${album.palette.sky[0]} 0%, ${album.palette.deep} 100%)` }),
    [album],
  );

  const hasNext = n < TOTAL_LEVELS && (n % LEVELS_PER_ALBUM !== 0 || getState().albumsUnlocked[Math.floor(n / LEVELS_PER_ALBUM)]);

  return (
    <div className="level-screen" style={{ ['--album-accent' as string]: album.palette.accent, ['--album-glow' as string]: album.palette.glow }}>
      <div className="level-header" style={headerStyle}>
        <div className="stage-lights">
          <i style={{ background: album.palette.glow }} />
          <i style={{ background: album.palette.accent }} />
          <i style={{ background: '#ffffff' }} />
          <i style={{ background: album.palette.accent }} />
        </div>
        <SafeImg src={artist.assets?.hero} alt={artist.name} className="hero-photo" fallback={<Performer hair={artist.heroHair} color={album.palette.glow} />} />
        <div className="hud">
          <div className={`moves-box ${movesLeft <= 5 && phase === 'play' ? 'low' : ''}`}>
            <span>Moves</span>
            <strong>{movesLeft}</strong>
          </div>
          <div className="goals-box">
            {progress.map((p, k) => (
              <div key={k} className={`goal ${p.left === 0 ? 'met' : ''}`}>
                <GoalIcon goal={p.goal} />
                <span>{p.left === 0 ? <I.check size={16} /> : p.goal.kind === 'score' ? fmt(Math.ceil(p.left / 1000)) + 'k' : p.left}</span>
              </div>
            ))}
          </div>
          <button className="round-btn" aria-label="Pause" onClick={() => setPaused(true)}>
            <I.gear size={22} />
          </button>
        </div>
        <div className="level-tag">
          {album.name} · Level {n}
          <span className="score">
            <Count value={session?.score ?? 0} />
          </span>
        </div>
      </div>

      <div className="board-area" ref={boardWrap}>
        {session ? <canvas ref={canvasRef} className="board-canvas" /> : <div className="board-placeholder" />}
        {callout && (
          <div key={callout.key} className="callout">
            {callout.text}
          </div>
        )}
        {booster && <div className="booster-hint">{booster === 'hammer' ? 'Tap any tile to smash it' : 'Tap a row to strike it with lightning'}</div>}
        {tutorial && tutStep === 0 && session && (
          <div className="tutorial-tip">
            <strong>Swipe to swap</strong>
            Match 3 or more of the same piece. Follow the glowing pair!
          </div>
        )}
        {tutorial && tutStep === 1 && phase === 'play' && (
          <div className="tutorial-tip small" onClick={() => setTutStep(2)}>
            Brilliant! Complete the goal at the top before you run out of moves.
          </div>
        )}
      </div>

      <div className="boosters">
        {BOOSTERS.map((b) => (
          <button key={b.id} className={`booster ${booster === b.id ? 'armed' : ''}`} onClick={() => tapBooster(b.id)} aria-label={b.name}>
            <span className="booster-orb">
              {b.id === 'hammer' && <img src={spriteUrl(0, 3, 96)} alt="" />}
              {b.id === 'row' && <img src={spriteUrl(4, LINE_V, 96)} alt="" />}
              {b.id === 'shuffle' && <I.shuffle size={30} />}
              {b.id === 'moves' && <img src={spriteUrl(-1, DISCO, 96)} alt="" />}
            </span>
            <span className="booster-count">{boosters[b.id] > 0 ? boosters[b.id] : <I.plus size={12} />}</span>
            <span className="booster-name">{b.name}</span>
          </button>
        ))}
      </div>

      {phase === 'intro' && (
        <Modal onClose={pop} className="level-intro">
          <div className="eyebrow" style={{ color: album.palette.glow }}>{album.name}</div>
          <h2>Level {n}</h2>
          {level.hint && <p className="muted">{level.hint}</p>}
          <div className="intro-goals">
            {level.goals.map((g, k) => (
              <div key={k} className="intro-goal">
                <GoalIcon goal={g} size={44} />
                <span>{goalText(g, artist.pieceNames)}</span>
              </div>
            ))}
          </div>
          <div className="intro-meta">
            <span>
              <strong>{level.moves}</strong> moves
            </span>
            <span className="dot" />
            <span>{level.colors} piece types</span>
          </div>
          <Btn tone="green" size="lg" wide onClick={begin}>
            Play <HeartIcon size={24}>-1</HeartIcon>
          </Btn>
          <div className="muted small">Lives: {livesNow(getState()).lives} / 5</div>
        </Modal>
      )}

      {paused && (
        <Modal onClose={() => setPaused(false)} title="Paused" className="small-modal">
          <Btn tone="green" wide onClick={() => setPaused(false)}>Resume</Btn>
          <Btn tone="ghost" wide onClick={quit}>Leave level {movesLeft < level.moves ? '(lose a life)' : ''}</Btn>
        </Modal>
      )}

      {phase === 'outOfMoves' && (
        <Modal noClose title="Out of moves" className="small-modal">
          <p className="muted">So close! Keep the show going?</p>
          <div className="intro-goals">
            {progress.filter((p) => p.left > 0).map((p, k) => (
              <div key={k} className="intro-goal">
                <GoalIcon goal={p.goal} size={40} />
                <span>{p.goal.kind === 'score' ? fmt(p.left) : p.left} left</span>
              </div>
            ))}
          </div>
          <Btn tone="gold" size="lg" wide onClick={continueWithMoves}>
            +5 Moves · <CoinIcon size={22} /> {MOVES_PRICE}
          </Btn>
          <div className="muted small">You have {fmt(coins)} coins</div>
          <Btn tone="ghost" wide onClick={giveUp}>Give up</Btn>
        </Modal>
      )}

      {phase === 'lost' && (
        <Modal noClose title="Level failed" className="small-modal">
          <p className="muted">You lost a life. The crowd still loves you.</p>
          <Btn tone="green" size="lg" wide onClick={() => { replaceTop({ kind: 'level', n }); }}>Try again</Btn>
          <Btn tone="ghost" wide onClick={pop}>Back to the world</Btn>
        </Modal>
      )}

      {phase === 'won' && rewards && (
        <WinModal n={n} rewards={rewards} score={session?.score ?? 0} hasNext={hasNext} tutorial={tutorial} />
      )}
    </div>
  );
}

function WinModal({ n, rewards, score, hasNext, tutorial }: { n: number; rewards: WinRewards; score: number; hasNext: boolean; tutorial: boolean }) {
  const best = useGame((s) => s.levelStars[n - 1]);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const ts = [0, 1, 2].map((k) => setTimeout(() => { if (k < best) { setShown(k + 1); sfx.star(k); } }, 350 + k * 380));
    return () => ts.forEach(clearTimeout);
  }, [best]);
  return (
    <Modal noClose className="win-modal">
      <div className="win-rays" />
      <div className="eyebrow">Level {n}</div>
      <h2 className="win-title">Show stopper!</h2>
      <div className="win-stars">
        {[0, 1, 2].map((k) => (
          <span key={k} className={`win-star ${k < shown ? 'on' : ''} s${k}`}>
            <StarIcon size={k === 1 ? 76 : 60} />
          </span>
        ))}
      </div>
      <div className="win-score">{fmt(score)}</div>
      <div className="win-rewards">
        <div className="rw"><StarIcon size={30} /> +{rewards.stars}</div>
        <div className="rw"><CoinIcon size={30} /> +{rewards.coins}</div>
        <div className="rw"><span className="xp-chip">XP</span> +{rewards.xp}</div>
      </div>
      {rewards.albumComplete && <div className="complete-banner">Album world complete! A legendary award awaits.</div>}
      {tutorial ? (
        <Btn tone="gold" size="lg" wide onClick={pop}>Spend your star</Btn>
      ) : (
        <div className="win-actions">
          <Btn tone="ghost" onClick={pop}>World</Btn>
          {hasNext && <Btn tone="green" size="lg" onClick={() => replaceTop({ kind: 'level', n: n + 1 })}>Next level</Btn>}
        </div>
      )}
    </Modal>
  );
}
