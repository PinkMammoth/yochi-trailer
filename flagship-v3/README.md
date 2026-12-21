# ONE CANDLE: the flagship, finished (60 s, 1920×1080, 60 fps)

`deliverables/yochi-one-candle_16x9_v1.mp4`, with a poster and a contact sheet beside it. New work beside flagship v2; nothing
approved was changed. v2 left us a finished duel, a finished pullback, and four finished cast performances that had never
been in the same film. This is that film, plus the act that was missing: the Free for All round itself.

## The idea
The gorge at night, and one candle the size of a mountain. The candle is the film's **only** light source and its only graphic
device: the world turns green or crimson with it, a pick arrives as a candle body, so does a payout, and a loss is a grey one.
Every player is a lantern: UP on the left cliff, DOWN on the right. When it closes UP, the right cliff goes dark.

| Time | Beat |
|---|---|
| 0:00 | **UP OR DOWN?** The candle rips up, then through her. The question is asked before anything is explained |
| 0:02.7 | THE LAST STAND: brick v mira, +19 USDC (v2's approved scenes and cue times) |
| 0:15.9 | The camera pulls back out of the duel into the gorge. **FREE FOR ALL** |
| 0:22.7 | Night breaks over the day. The lanterns light, then take sides. EVERYONE PICKS A SIDE / WHOEVER'S RIGHT SPLITS THE POOL |
| 0:25.4 | Six players, six picks, one bar each pair. Then lucky, with 5 USDC |
| 0:31.6 | PICKS LOCKED, 0:05 to 0:01, black |
| 0:33.6 | The candle opens and dives. The UP side watches it go |
| 0:37.7 | It turns. Three pairs of eyes. 0:03, 0:02, 0:01, silence |
| 0:43.1 | **CLOSED UP** |
| 0:44.5 | high_roll +131.56, ghost +52.63, lucky +6.58 in a rain of their own coins |
| 0:48.9 | oldguard −75. frost −80, and the mask goes on |
| 0:52.7 | 28 FACES TO PLAY / 18 YOU HAVE TO EARN |
| 0:55.4 | YOUR CALL, the seal, YOCHI, *Call it right. Take the pool.*, yochigg.xyz (held 4 s) |

## The 15 second ad
`deliverables/yochi-one-candle-15s_16x9_v1.mp4`: eleven bars, exactly 900 frames, `remotion/src/Ad15.tsx` + `audio/build_ad15.py`.
The question (2 bars), three picks (2), the candle falls, turns and goes quiet (2), CLOSED UP (1), WHOEVER'S RIGHT SPLITS THE POOL (1), the seal (3).
It shows stakes but **no payout figure**, so open item 1 below does not hold it back. Items 2, 3 and 4 still apply.
```bash
python3 audio/build_ad15.py && cd remotion && bash tools/render_ad15.sh v2
```

## What was reused, what is new
- **Reused, imported read-only from `flagship-v2/`:** duel scenes, High Roller, Untouchable, Cold Blooded and Last Legend performances.
- **Copied, then changed here:** `Pullback.tsx` (retimed), `Strike.tsx` (both paintings ended in ruler-straight crop cuts on the
  page; those edges now break into dry brush, and she stands 8% larger so her boot leaves the frame).
- **New:** `Gorge.tsx`, the approved arena's own depth planes relit for night, green and crimson (`tools/bake_night.py`), 504 lanterns, fog,
  the candle, her cast shadow; `Pieces.tsx`, picks and payouts; `Main.tsx`, the film; the edit and mix (`audio/build_audio.py`).
- **Cast rule:** every character is the kit's painting, moved whole. The night grade on the small Duel Master is brightness, contrast
  and a slight saturation change only. The coins are cut from Lucky Fool's own card.
- **Music:** the owner's *Victory Stamp (dark dnb)*, re-edited on bar lines. Effects are synthesised here. No voice.
- **Kanji:** 対 0:05, 敗 0:14 (duel), 決 on each lock.

## Open before this goes public
1. **The three Free for All payouts are not checked against the app.** They use the 2.3156× figure from earlier repo work. The duel's +19 is.
   They live in `WinHR`, `WinUN` and `WinLucky` in `Main.tsx`.
2. The 18+ / real-money line is carried over from Battle Royale v4 and is still pending counsel.
3. Confirm the site and all three modes are live on release day.
4. The sound was built and measured, never heard by a person: listen to the edit points at 0:15.9, 0:22.7, 0:33.6, 0:43.1 and 0:52.7.

## Rebuild
```bash
pip install numpy scipy pillow opencv-python-headless librosa soundfile numba
python3 audio/build_audio.py          # mix.wav, and src/timing.json: every cut in the picture reads from it
cd remotion && npm ci && bash tools/sync-assets.sh
node tools/stills.mjs /tmp/stills 0.5 0 14.2 33.8 43.5     # quick look
bash tools/render.sh v2               # full film; refuses to overwrite an existing version
```
`tools/bake_night.py`, `tools/cut_coins.py` and `tools/dry_edges.py` rebuild `assets/night/`; their results are committed.
