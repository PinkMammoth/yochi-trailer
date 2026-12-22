# EARN IT: the flagship, recut to one stretch of music (52 s, 1920×1080, 60 fps)

`deliverables/yochi-earn-it_16x9_v1.mp4`, with a poster and a contact sheet. It sits beside `flagship-v3/` (ONE CANDLE); nothing there was changed.

The brief, from the owner's notes on v3: one piece of music that never sounds edited; a longer duel; the core idea (predict, stake, get paid
when you're right) instead of explaining modes; characters, achievements and rankings made obvious; no dwelling on losing.

| Time | Bar | Beat |
|---|---|---|
| 0:00 | 0 | **UP OR DOWN?** |
| 0:01.4 | 1–10 | The duel: the threat, the challenger, *10 USDC each / WINNER TAKES THE POT* (new), the picks, the candle with a real five second clock, she's behind and unmoved (new), the reversal |
| 0:15.0 | 11 | **The drop: she cuts him down.** +19 USDC at bar 13 |
| 0:19.1 | 14 | DUELS WON: nine, and the tenth |
| 0:20.5 | 15 | DUEL MASTER unlocked (*Win 10 duels*) |
| 0:21.8 | 16 | Cold Blooded, Took the Pool, Deadeye, Whale, each with how you earn it |
| 0:24.5 | 18 | 28 CHARACTERS / 18 YOU HAVE TO EARN |
| 0:25.9 | 19 | RANKINGS: YOU go from fourth to first, wearing the character you just unlocked |
| 0:28.6 | 21 | Night. EVERYONE PICKS A SIDE: 100 UP, 60 DOWN, 5 UP |
| 0:34.1 | 25 | The candle, 0:03, 0:02, 0:01 |
| 0:36.8 | 27 | **The biggest hit: CLOSED UP.** CALLED IT, WHOEVER'S RIGHT SPLITS THE POOL |
| 0:43.0 | 31 | THREE WAYS TO PLAY. Last Legend gets up on the hit at 0:45: LAST ONE STANDING |
| 0:48.1 | 35 | The seal, on the track's last hit, held about 3 s |

## Sound
The owner's *Victory Stamp (dark dnb)*, source 161.122 s to 213.222 s, **one unbroken stretch: no splices, no inserted silence, no ducking**.
It starts on a kick, so every bar line of the film is `n × 1.3638 s`, and the picture is cut to those. About a dozen quiet synthesised effects
sit on hits the track already has (`audio/build_audio.py`, listed in `audio/out/cues.json`).

## Reused and new
- Imported read-only: v3's gorge, picks and pullback; v2's camera, brush and manga libraries; the High Roller and Last Legend performances.
- `remotion/src/duel/`: copies of the approved duel scenes so they can be retimed. The strike has no 敗 seal here.
- New: `Stakes`, `Losing`, everything in `Earn.tsx`, the round, the triptych.
- Cast rule: every character is the kit's painting, moved whole. Last Legend's two poses are the approved pair, ungreyed.
- `assets/achievements/duel_win_10.webp` is the app's own badge, from branch `claude/yochi-first-ad-order-a`.

## Open before this goes public
1. The 18+ / real-money line is still pending counsel.
2. Confirm the site and all three modes are live, and that Rankings really scores every mode (the line on the page is from the app's own screen).
3. Confirm the unlock conditions and the 28 / 18 split still match the app; they come from the Sumi kit README.
4. No Free for All payout is shown, because none has been checked against the app. The duel's +19 has.
5. All handles, scores and prices are fictional.

## Rebuild
```bash
python3 audio/build_audio.py          # mix.wav and src/timing.json: every cut in the picture reads from it
cd remotion && npm ci && bash tools/sync-assets.sh
node tools/stills.mjs /tmp/stills 0.5 0 15.3 21 28 37 46 50
bash tools/render.sh v2               # refuses to overwrite an existing version
```
