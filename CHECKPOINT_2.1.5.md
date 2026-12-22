# BILMAGIC Pack & Ship 2.1.5 — Graphics & Character Overhaul

Development stopping point: `checkpoint/v2.1.5` • preview tag `v2.1.5-preview.1` • base `3f5abf8`. This is a source checkpoint, not a merge or production release. Do not promote the preview.

## What's here

- Four Canvas warehouses, both camera views, seven workers, Locker customization, career and equipment. Training, Free Play, special contracts, the full order-to-dispatch loop and Classic Packing are retained.
- Pet Center manages Mochi, Pip, Eighty, Biscuit and Luna. Warehouse 07's Pet Corner pauses the shift and lazy-loads a separate Three.js/WebGL 2 room with seven visitor rigs and three dog partners. Pip and Eighty are not room rigs. Without WebGL 2 the warehouse remains available; there is no alternate 3D room.
- For Maya and Biscuit: raise Mochi's friendship to 4, select Biscuit, reach 3 friendship with Biscuit, then open Menu → Pet Corner. Approach and press E or tap High five. The room also opens from the marked bay in Warehouse 07.
- `bilmagic-pack-and-ship.html` owns simulation and Canvas projection. `bilmagic-media/` contains the shared art, HUD, sound, progression and `studio/` modules. Three.js is local; retain `studio/vendor/LICENSE`. Saves are local to the browser origin. Export before changing origins; use disposable profiles for tests.

## Measured limits

These are earlier 2.1.5 measurements, not new preview benchmarks. In headless desktop Chrome, four Auto sweeps per build at 1366×768 with adaptive rendering gave the following results. See [method and repeats](PERFORMANCE_REPORT.md).

| Map | Mean FPS | 1% low FPS |
|---|---:|---:|
| Warehouse 07 | 54.62 | 29.93 |
| Cross-Dock East | 50.95 | 22.92 |
| Power Annex | 50.55 | 25.95 |
| Mezzanine Stockroom | 41.02 | 17.13 |

In the separate Pet Corner test, four 10-second samples per build at 1280×720 Auto with software WebGL showed 10.22 → 37.26 FPS and 8.59 → 14.01 FPS at the 1% low. Settled scenery is cached on Auto/Low. Moving or resizing invalidates that cache. The warehouse cache experiment was withdrawn. Stable 60 FPS, real mobile performance, hardware GPU timings and long-term leak freedom are not established.

## Recovery and resumption

The pre-checkpoint workspace is stored privately outside Git. Its `RECOVERY.txt` identifies the full `original/` copy, including hidden and uncommitted files, `sha256.json` and `git-state.json`. Verify in a new empty directory; never overwrite current work or serve the backup. Browser saves are not in this archive.

1. Check `git status -sb` and fetch `origin`. Verify `git rev-parse origin/checkpoint/v2.1.5` against `git rev-parse "v2.1.5-preview.1^{commit}"`. Keep the checkpoint and tag intact. Start a separate work branch from the verified commit only when development resumes.
2. From a clean checkout run `python -m http.server 4291 --bind 127.0.0.1` and open `http://127.0.0.1:4291/bilmagic-pack-and-ship.html`. [Project context](PROJECT_CONTEXT.md) and [QA notes](QA_REPORT.md) cover controls and tests. With Chrome and `playwright-core` available, run `node verification/v215-corner.cjs`, `node verification/v2-dispatch.cjs` and `node verification/v2-transfer.cjs` as initial checks.
3. In a fresh checkout `node verification/build-preview.cjs` creates the runtime-only `checkpoint-site/` output for Vercel. Never publish the whole checkout. The local gallery, tests, private reference and reports are not game assets.
4. Next, **2.1.6 — Performance Stabilization** (not started): profile Mezzanine submission time, recheck Power Annex, compare camera motion versus stationary room frames, repeat paired Auto and fixed-resolution tests, then test sustained sessions on hardware and touch devices. Defer 2.2.
