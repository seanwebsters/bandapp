# BandApp — Play your fandom

A white-label match-3 game platform that turns music artists into explorable game worlds. This prototype ships with the fictional pop act **VELVET SKY**, plus two more fictional identities (**AURORA KINGS**, **SOLEIL**) and a private real-artist branding test (**BON JOVI**).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine tests + greedy-bot balance check across all 40 levels
npm run build      # production build in dist/
```

Deploys to Vercel as-is (`vercel.json` included). The app installs as a PWA and works offline after the first load.

## What's in it

- **Match-3 engine** (`src/engine`): drag or tap to swap; matches across rows, columns and T/L shapes; gravity with diagonal and sideways refill around blockers; cascades; reshuffles when no moves are left. Power-ups: lightning pick (match 4), speaker bomb (T/L), disco ball (match 5). Every pair of power-ups combines into a bigger effect. 40 levels over 5 album worlds, with collect, spotlight, flight-case and score goals.
- **Renderer** (`src/game`): canvas board with procedural glossy pieces, beams, shockwaves, particles, score floaters and an end-of-level Encore.
- **World** (`src/screens/World.tsx`, `src/art`): a pan-and-pinch isometric map with 6 buildable locations, each showing every upgrade stage, and 5 floating album islands.
- **Progression**: stars, coins, lives, XP and fan ranks, quests, 53 collectibles in 4 rarities with set rewards, a vault, events with timers, a demo leaderboard, the Fan Pass, and a shop where every purchase is simulated.
- **Audio**: all sound effects and music previews are synthesised live with WebAudio. No audio files ship.

## White-label architecture

Artist-specific content lives in `src/artists/*.ts` as one `ArtistConfig` per artist. It sets the name, logo style, palette, typography, album worlds, collectibles, music specs, events, vault content, merch and location names. The engine, state and UI never reference a specific artist.

To switch artists, open the **hidden developer panel** with Shift + D, or tap the version line on the Profile tab 5 times. You can also open `/?artist=<id>` directly. Each artist keeps its own save.

Vault entries accept `media: { kind: 'url', src, mime }`, so a CMS can upload real photos, audio and video later.

## Real-artist branding

The `bon-jovi` config is a **private test**. It uses only factual information (names, album and song titles, years). Its visuals are original cartoon illustrations inspired by each era (`scripts/gen-bonjovi-art.py`), not official artwork. Every lyric, message and recording slot is a marked placeholder, and the music previews are original synth demos. Real licensed images can be dropped in later (see `public/artists/bon-jovi/README.md`). Don't release a real artist's name or marks publicly without a licence from the artist or label. The default build stays on VELVET SKY.
