# Cold Blooded v3: the mask lift with the bridge painting

Three approved paintings (mask lowered, mask at the chin, mask raised) turned into one rigid mask movement.
**Findings, the chosen technique and remaining limitations: `REPORT.md`.** Status: for owner review. Not in the
flagship, not merged. v1 (`../cast-performance-test/`) and v2 (`../cast-performance-test-v2/`) are untouched.

```
assets/source/     cb-A-mask-lowered.webp, cb-B-mask-chin.webp (new bridge), cb-C-mask-raised.webp (read-only copies)
assets/derived/    registration.json, mattes, reg/ (B and C on A's canvas), layers/ (what the shot reads), diag/
tools/             register.py, prep.py, diagnose.py (orientation measured on encoded frames), sheets.py
remotion/src/      ColdBlooded3.tsx, timing.ts, common.tsx   · compositions ColdBlooded3-Cinematic / -Trailer / -Single
audio/build.py     separate music / sfx / mix stems
```

Props: `diag: true` (per-frame readout of the moving layer, mask centre, angle, speed), `lockCam: true` (the locked
camera used for the measurements). Kanji: 敗 (trailer only, allowed list).
