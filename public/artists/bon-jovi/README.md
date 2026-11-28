# Bon Jovi test-build artwork

The `.svg` files here are **original cartoon illustrations inspired by each era**,
drawn from scratch by `scripts/gen-bonjovi-art.py`. They aren't copies of the official
album covers, logo or photographs, and the cartoon musicians are generic rockers,
not portraits of the band.

| File | Where it appears |
| --- | --- |
| `logo.svg` | Wordmark on the welcome screen and world map |
| `hero.svg` | Cartoon band on stage, behind the level header |
| `splash.svg` | Stadium background on the welcome screen |
| `covers/*.svg` | Album world covers (collection, play path, album screens, vault) |
| `photos/photo-*.svg` | Vault "behind the scenes" pictures |

To swap in licensed official artwork later, add the files and change the paths in
`src/artists/bonJovi.ts` (`assets`, each album's `cover`, and the vault `media.src`).
A missing file falls back to the generated art, so no image ever shows as broken.

## AI-painted versions (OpenAI)

`scripts/gen-bonjovi-ai.py` generates painted, game-quality versions of every
image above with OpenAI's image model. It saves them as `.png` files here and
switches `src/artists/bonJovi.ts` over to them automatically:

```bash
OPENAI_API_KEY=sk-... python3 scripts/gen-bonjovi-ai.py
```

The prompts describe original, era-inspired scenes with generic cartoon musicians.
They don't recreate real people or official album art.
