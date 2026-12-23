# Renderer measurements

## 2.1.6 — December 23, local working tree

A = the recoverable pre-session tree (HTML `00e1e4e`, including the uncommitted light and sign work). B = this session's Canvas build (HTML `c2b2dcf`, showroom `a0d44b2`). Neither is the original 2.1.5 tag. Chrome 159.0.8154.113 headless, Windows, loopback, 1366×768 DPR 1, separate disposable contexts. The WebGL renderer reported ANGLE/SwiftShader, not hardware GPU performance. These are submitted draws, not guaranteed display refreshes.

**Cause and limits.** The tree-facing Mezzanine view submitted 1,851 faces out of 7,916; decoration, rack and art work contributed heavily. Profiling pointed to `drawScene`, `collectVisible` and fills. Diagnostic omissions were not shipped. During a turn the same eye-to-surface tests repeated despite an unchanged eye position. Caching these decisions took a warm sample from 6,048 to 1,334 normal reads for an identical 1,882-face queue. One byte per static face (7,739 here); no screen coordinates, actors or rack states retained. Moving to a different eye position invalidates the result. Separate four-pair Medium turn experiment before the lamp-grid change: 50.75 → 55.54 FPS, 1% low 24.36 → 29.93, p95 33.4 → 33.3 ms, CPU 6.75 → 6.11 ms. Not pooled with the following runs.

**First full comparison.** `node verification/paired-renderer.cjs <fresh-output.json> medium` and separately `auto`. Ports 4292 (A) / 4291 (B), first person, uncapped Free Play, matched sinusoidal pan, 3 s warm-up + 6 s sample in each fresh context, four pairs AB BA BA AB per map/preset. Medium = 827×504. Auto can adapt; quality settings and thresholds unchanged. Pool only intervals within each window. FPS = 1000/mean interval; low uses the slowest 1% rounded up, min uses the longest interval, percentiles use nearest rank. CPU = mean draw submission time. Heap = mean window-end JS MiB, not post-GC or GPU memory. Each side covers about 24 measured seconds per row.

| Preset / map | FPS | 1% low | Min | p95 / p99 ms (A → B) | CPU ms | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|
| Medium / 07 | 58.50 → 58.34 | 29.94 → 29.93 | 29.94 → 29.85 | 16.8 / 33.4 → 16.8 / 33.4 | 2.61 → 2.83 | 15.65 → 15.48 |
| Medium / East | 51.71 → 52.28 | 19.98 → 24.35 | 4.00 → 19.96 | 33.4 / 33.4 → 33.4 / 33.4 | 3.31 → 3.41 | 23.71 → 22.95 |
| Medium / Annex | 56.38 → 59.67 | 29.93 → 39.01 | 29.85 → 29.94 | 33.3 / 33.4 → 16.7 / 16.8 | 1.88 → 1.73 | 16.14 → 21.33 |
| Medium / Mezzanine | 36.71 → 42.53 | 16.35 → 19.40 | 12.00 → 15.02 | 50.0 / 50.1 → 33.4 / 50.0 | 9.03 → 7.86 | 20.35 → 22.35 |
| Auto / 07 | 56.55 → 56.17 | 29.94 → 29.94 | 29.94 → 29.94 | 33.3 / 33.4 → 33.3 / 33.4 | 2.47 → 2.56 | 16.84 → 18.41 |
| Auto / East | 53.47 → 53.83 | 29.93 → 22.93 | 29.85 → 15.02 | 33.3 / 33.4 → 33.3 / 33.4 | 3.40 → 3.45 | 18.73 → 20.59 |
| Auto / Annex | 54.88 → 55.35 | 28.91 → 25.43 | 20.00 → 20.00 | 33.3 / 33.4 → 33.3 / 33.4 | 1.99 → 1.84 | 19.88 → 20.28 |
| Auto / Mezzanine | 49.50 → 47.04 | 19.45 → 26.62 | 9.99 → 19.96 | 33.4 / 33.4 → 33.4 / 33.4 | 7.31 → 7.54 | 23.44 → 23.53 |

Medium Mezzanine improved in all four pairs. Intervals over 33.5 ms fell from 113/884 (12.78%) to 33/1,022 (3.23%). Auto had fewer long intervals (10/1,188 → 3/1,129) but lower mean FPS in this series. Its Mezzanine draw sizes were 681×415 (1,025 → 970 draws) and 739×451 (167 → 163). Mean navigation load event across maps was 631 → 500 ms Medium, 523 → 487 ms Auto. This includes local server and browser variability, not internet delivery time.

**Traversal and lighting.** Four paired W/S stair climbs and descents at fixed Medium, only between-floor intervals: up 49.56 → 49.00 FPS, down 48.65 → 52.23 FPS. p95 33.4 ms in both directions on both builds. Slowest up 66.7 → 100 ms (one candidate outlier), down 49.9 → 33.4 ms. This is not a fix for every hitch. Warm `setWarehouse` median / p95 ms over 24 calls per map and build (six rotations after two warm-ups in each context): 07 4.85 / 8.40 → 5.50 / 7.80; East 5.70 / 10.80 → 4.95 / 9.10; Annex 5.85 / 10.10 → 5.25 / 8.70; Mezzanine 9.10 / 15.10 → 8.10 / 13.10. The faster lamp search is exact, but construction is not uniformly faster.

### Auto confirmation, same candidate

Because the first Auto averages and lows disagreed, repeated the entire four-map Auto suite without changing the warehouse runtime. Second series FPS (A → B): 07 54.59 → 55.37, East 51.80 → 53.87, Annex 55.53 → 56.30, Mezzanine 49.65 → 52.60. **Both series pooled** below, eight pairs per map, approximately 48 s per side per map. All median intervals 16.7 ms. Raw draw intervals and exact size counts are in `auto.json` and `auto-confirm.json` alongside the private snapshots.

| Auto | FPS | 1% low | Min | p95 ms | p99 ms | CPU ms | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| 07 | 55.57 → 55.77 | 29.40 → 29.40 | 20.00 → 20.00 | 33.3 → 33.3 | 33.4 → 33.4 | 2.59 → 2.63 | 14.86 → 17.39 |
| East | 52.64 → 53.85 | 25.13 → 25.54 | 14.99 → 15.02 | 33.3 → 33.3 | 33.4 → 33.4 | 3.38 → 3.32 | 20.25 → 20.82 |
| Annex | 55.21 → 55.82 | 28.87 → 27.41 | 20.00 → 20.00 | 33.3 → 33.3 | 33.4 → 33.4 | 1.89 → 1.81 | 20.04 → 19.83 |
| Mezzanine | 49.58 → 49.82 | 19.72 → 25.68 | 9.99 → 14.99 | 33.4 → 33.4 | 33.4 → 33.4 | 7.23 → 7.14 | 25.04 → 25.65 |

For Mezzanine, 21/2,382 → 7/2,394 intervals above 33.5 ms (0.88% → 0.29%). 681×415 draws: 2,063 → 2,052; 739×451: 327 → 350. The result is better tail behavior, **not** a meaningful Auto average speedup. Annex low FPS dipped slightly; JS heap did not uniformly decrease. The other Auto canvases ranged from 690×421 to 973×594 (07), 681×415 to 885×540 (East), and 788×481 to 934×570 (Annex). Do not extrapolate to mobile, hardware WebGL or stable 60 FPS.

Across both Auto series the mean local page load event was **504.42 → 516.73 ms**. The first series' gain did not repeat; faster Mezzanine construction is not faster page loading overall.

**Stair confirmation.** Four more paired Medium keyboard traversals at 827×504 with CPU submission time logged. Ascents: 352 → 364 intervals, 54.44 → 56.29 FPS, 18.45 → 29.94 low, 33.3 ms p95 both, 66.7 → 33.4 ms worst. Descents: 379 → 382 intervals, 58.61 → 59.07 FPS, 29.99 low and 16.8 ms p95 both. The old build's slowest ascent frame followed a 52.4 ms submission at height 1.30. We did not reproduce the previous 100 ms candidate outlier; this does **not** establish its cause or eliminate all stair spikes.

### Pet Corner — isolated from warehouse play

The room opens on demand. Shared labels and one pixel-buffer blend per seeded surface replace duplicate textures and 187,500 tiny individual paint calls. The original seed sequence still positions the cartons. On the vertex-lit path, visible rigid boxes share dynamic transforms and a colour buffer; expressions update visibility, not the saved wardrobe. Static set transforms are evaluated once. A complete colour/depth restore skips a redundant clear. High/Ultra still use the physical shading and shadow path.

The first batching experiment reduced median time to first submission (419.7 → 318.7 ms), but settled FPS fell 45.43 → 43.11. A follow-up with reusable vectors, fewer colour uploads and front-to-back opaque sorting produced 44.88 → 45.18 settled and 17.37 → 17.14 orbit FPS over eight pairs. Orbit p99 **worsened** from 72.8 to 87.9 ms. The longest candidate interval coincided with a 110 → 109 draw transition in all eight orbits. Removed that custom sort; these intermediate results are not final build timings. Fewer calls alone do not establish smoother motion.

**Final candidate** (`visit.js` `7c02f1f`, `workshop.js` `e7c2dd3`, `friends.js` `86496bb`). `v216-room-bench.cjs` and `v216-room.cjs` on the no-save Maya/Biscuit scene. Four serial pairs AB BA BA AB in new contexts, 1366×768 viewport, Auto 1280×720, no tracing or screenshots during timing. Instrumented WebGL draw calls through the last pass of each frame. Wait 1.4 s after eight draws; sample settled 3.6 s, sinusoidal drag 3.6 s, release for 600 ms, then 5.2 s of high-five and return. All visits reached contact and returned to ready. Raw data: `rc-room.json` in the private evidence folder.

Median navigation to first submission **357.70 → 324.60 ms** (−9.25%); eighth **1,282.05 → 1,236.15 ms** (−3.58%). Neither is time to first displayed pixel. Initial calls 192 → 114, triangles unchanged at 15,904. Initial texture count 28 → 17; estimated base-level RGBA8 7,606,272 → 6,007,808 bytes (−21.02%), excluding mipmaps, colour/depth targets, shadow buffers and driver overhead.

| Auto room | FPS | 1% low | Min | p50 / p95 / p99 ms | Median calls | Mean JS MiB | Seconds |
|---|---:|---:|---:|---|---:|---:|---:|
| Settled | 44.74 → 41.56 | 32.79 → 30.02 | 30.40 → 28.09 | 22.1 / 26.5 / 29.5 → 23.4 / 29.9 / 31.7 | 123 → 55 | 8.35 → 12.59 | 14.46 → 14.44 |
| Orbit | 15.95 → 16.87 | 12.44 → 11.72 | 11.78 → 11.60 | 63.6 / 74.8 / 78.1 → 57.3 / 81.1 / 84.0 | 190 → 114 | 10.18 → 13.03 | 14.49 → 14.53 |
| High-five | 27.28 → 29.38 | 11.73 → 12.66 | 11.20 → 12.42 | 25.7 / 73.9 / 81.8 → 24.0 / 68.3 / 77.1 | 125 → 55 | 9.71 → 13.28 | 20.82 → 20.83 |

**Mixed.** The same 110 → 109 transition no longer coincided with every worst orbit interval. The first candidate pass still had multiple slow frames; it is included. Settled animation regressed, and orbit p95 worsened despite higher average FPS. High-five pacing improved. Do not claim a universal win. The working heap rose during these samples. In a separate two-visit reduced-motion Auto check with collection outside timing, the second visit's post-GC JS heap was 13.22 → 13.10 MiB open and 12.21 → 12.19 MiB closed; candidate closed nodes/listeners were 2,511/313 both times. Neither heap counters nor texture estimates measure total GPU memory. Prioritize a real GPU trace of settled colour/depth restore and moving frames before further renderer changes.

## 2.1.6 local — sign rendering and compositing, second pass

Before = frozen first-pass working tree (game HTML Git blob `77df2ef`), **not** the 2.1.5 tag. After = `00e1e4e`. The HTML is the only changed runtime file. A short Chrome Skia trace of the Cross-Dock pan recorded 1,945 text-blob events over 69 draws. With lettering reuse, a separate trace recorded 584 over 50 draws. These events include non-sign text; tracing overhead and overlapping tasks make them unsuitable for FPS comparisons. A cache-only trial was noisy. In a separate same-page diagnostic, mean Cross-Dock FPS was 49.66 native, 56.34 cached and 59.19 cached with the cheaper edge gradient. These diagnostics are excluded below.

**Paired test.** `verification/paired-renderer.cjs` with the frozen runtime on 4292 and candidate on 4291. Chrome 159.0.8154.108 headless, software Canvas and compositing, 1366×768, DPR 1. Uncapped first-person Free Play pan, AB BA BA AB, fresh contexts, 3 s warm-up then 6 s per window. 64 windows, 20,122 draws, about 24 measured seconds per build/map/preset. Pool within-window intervals only; same metric definitions as the first pass. CPU is submission time, not GPU time. Heap is the mean end-of-window JS heap, not canvas backing memory.

| Preset / map | FPS | 1% low FPS | Min FPS | p95 ms | p99 ms | CPU ms | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Medium / Warehouse 07 | 56.26 → 59.75 | 29.94 → 42.70 | 29.94 → 29.94 | 33.3 → 16.8 | 33.4 → 16.8 | 2.38 → 2.13 | 17.36 → 14.57 |
| Medium / Cross-Dock | 43.45 → 55.87 | 19.97 → 27.06 | 19.96 → 20.00 | 33.4 → 33.3 | 50.0 → 33.4 | 3.38 → 3.01 | 18.32 → 20.54 |
| Medium / Annex | 54.96 → 59.92 | 28.91 → 52.63 | 20.00 → 30.03 | 33.3 → 16.7 | 33.4 → 16.8 | 1.77 → 1.57 | 15.03 → 23.00 |
| Medium / Mezzanine | 40.35 → 42.10 | 23.98 → 20.00 | 20.00 → 19.96 | 33.4 → 33.4 | 33.4 → 50.0 | 7.47 → 8.06 | 24.73 → 20.15 |
| Auto / Warehouse 07 | 54.54 → 55.97 | 27.95 → 27.96 | 19.96 → 20.00 | 33.3 → 33.3 | 33.4 → 33.4 | 2.45 → 2.54 | 13.17 → 16.94 |
| Auto / Cross-Dock | 48.46 → 55.59 | 19.99 → 28.91 | 19.96 → 20.00 | 33.4 → 33.3 | 50.0 → 33.4 | 3.07 → 2.99 | 16.24 → 20.97 |
| Auto / Annex | 55.21 → 55.67 | 29.93 → 29.92 | 29.85 → 29.85 | 33.3 → 33.3 | 33.4 → 33.4 | 1.72 → 1.76 | 23.86 → 22.36 |
| Auto / Mezzanine | 43.07 → 54.59 | 21.28 → 29.94 | 19.96 → 29.94 | 33.4 → 33.3 | 33.5 → 33.4 | 7.44 → 6.54 | 21.12 → 25.98 |

Medium stayed at 827×504. Auto's resolution policy was untouched. Mean backing pixels per draw rose on all maps: Warehouse 365,676 → 429,257; Cross-Dock 292,196 → 397,992; Annex 386,193 → 443,237; Mezzanine 289,310 → 289,634. See the local review for actual sizes, frame counts and raw samples. Cross-Dock was faster in all eight pairs. Mezzanine won all four Auto pairs, including one unusually slow 34.90 FPS baseline, but only two Medium pairs. The small Auto changes in Warehouse and Annex are not conclusive. No sustained 60 FPS claim.

**Mezzanine follow-up (separate samples).** The main Medium series had worse 1% lows and p99 despite its higher mean. A second four-pair Medium series yielded 29.62 → 43.66 FPS, 1% low 11.16 → 19.40, p95 66.6 → 33.4 ms and p99 66.8 → 50.0 ms. The repeat's baseline ranged from 20.41 to 41.28 FPS. Keep both results: the slowest frames still vary, and the repeat does not establish a reliable gain of that magnitude.

In another four paired Medium runs, real W/S keyboard input at x=7.46 traversed both stair landings. Within the ramp (0.01 < player height < 2.84), ascent averaged 46.67 → 54.43 FPS and descent 48.69 → 56.90 FPS. The p95 interval barely changed (33.4 → 33.3 ms both ways). No stationary frames were counted. The game intentionally redraws less often when idle; a still view without visible actors can show 10 FPS.

## 2.1.6 local — Mezzanine lighting, first pass

Against `v2.1.5-preview.1` (`9de67ac`), not the historical FPS below. Only Mezzanine uses the shortcut. Other scenes share the renderer but do not allocate the per-face lighting records. No changes to the graphics presets, dynamic resolution controller, draw order, visibility or gameplay.

**Diagnosis.** In the tagged Medium holiday view, 1,851 of 7,916 faces were submitted, including 756 decorations, 343 art callbacks and 436 rack faces (overlap possible). Only 54 were dynamic. A separate 4 s CPU profile (500 µs requested sample interval) recorded 741 self-samples in `drawScene` and 331 in `collectVisible` out of 6,546 samples; Annex had 182 and 162 out of 6,663. In disposable diagnostic windows, omitting decorations lowered submission to 5.24 ms versus 7.55 and 6.72 ms controls. Omitting actors cost 6.54 ms. No omissions shipped. The new path reuses static RGB channels and powered lighting, saving 1,291 lookups at that pose. Fog, texture selection, outlines, outage and beam response are not frozen.

**Scope decision.** Two all-map Auto trials were slower in Warehouse 07 (56.59 → 56.09, 55.88 → 55.17 FPS) and Power Annex (55.17 → 53.44, 53.24 → 53.08). Restricting the shortcut to Cross-Dock and Mezzanine still produced mixed results: Cross-Dock Auto 49.24 → 48.87 and 53.91 → 51.49; Medium 47.20 → 48.15 and 47.98 → 47.77. Withheld it there too. Mezzanine submission fell in all four trial series on each preset. These trials are not pooled with the retained build.

**Retained build.** Chrome 159.0.8154.108 headless, 1366×768, DPR 1, uncapped first-person Free Play. Serve the tag's runtime-only preview at 4292 and the development build at 4291. Run `node verification/paired-renderer.cjs <new-json-path> medium` then `auto` with a different output file. Four separate pairs per map per preset (AB BA BA AB), fresh contexts, 3 s warmup and 6 s yaw sweep. 64 windows; about 24 measured seconds per cell per build. Pool adjacent draw intervals only within windows. Low = inverse mean of the slowest 1% of intervals rounded up in count; minimum = inverse longest interval. CPU is mean game submission time, heap is mean end-of-window JS heap before forced GC. No hardware GPU timing.

Tag → retained build. Medium was fixed at 827×504. Auto adapted independently; both Mezzanine runs used 739×451 and 681×415 (138/929 draws vs 150/973). Per-pass counts, intervals and frame captures are in the private local review, not the deployment.

| Preset / map | FPS | 1% low FPS | Min FPS | p95 ms | p99 ms | CPU ms | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Medium / Warehouse 07 | 57.88 → 56.92 | 28.91 → 28.91 | 19.96 → 20.00 | 16.8 → 33.3 | 33.4 → 33.4 | 2.20 → 2.38 | 16.16 → 16.48 |
| Medium / Cross-Dock | 46.83 → 46.83 | 18.94 → 18.95 | 14.99 → 15.02 | 33.4 → 33.4 | 50.0 → 49.9 | 3.06 → 3.04 | 20.44 → 24.90 |
| Medium / Annex | 55.17 → 53.58 | 26.22 → 22.94 | 20.00 → 19.96 | 33.3 → 33.3 | 33.4 → 33.4 | 1.77 → 1.82 | 18.61 → 16.61 |
| Medium / Mezzanine | 38.36 → 38.93 | 19.33 → 19.99 | 14.99 → 19.96 | 33.4 → 33.4 | 50.0 → 50.0 | 8.43 → 7.81 | 19.02 → 23.51 |
| Auto / Warehouse 07 | 53.49 → 54.04 | 29.93 → 28.83 | 29.85 → 20.00 | 33.3 → 33.3 | 33.4 → 33.4 | 2.36 → 2.30 | 13.97 → 16.32 |
| Auto / Cross-Dock | 52.16 → 52.36 | 25.13 → 28.82 | 19.96 → 19.96 | 33.4 → 33.4 | 33.4 → 33.4 | 2.85 → 2.86 | 17.34 → 18.79 |
| Auto / Annex | 54.65 → 55.95 | 29.94 → 27.96 | 29.94 → 19.96 | 33.3 → 33.3 | 33.4 → 33.4 | 1.72 → 1.68 | 22.29 → 23.50 |
| Auto / Mezzanine | 44.29 → 46.63 | 19.41 → 25.66 | 15.02 → 19.96 | 33.4 → 33.4 | 50.0 → 33.4 | 7.85 → 7.08 | 21.35 → 19.07 |

**Interpretation.** Mezzanine submission improved in 3/4 Medium and 4/4 Auto pairs. FPS improved in 3/4 pairs on each. One unusually slow tag pass contributed much of the Auto FPS difference. Fixed Mezzanine p95 and p99 are unchanged. Control maps moved in both directions: Warehouse 07 and Annex lost FPS on Medium and their Auto lows dipped. Recheck those tails under controlled load; do not infer a game-wide gain. The Medium heap snapshot rose, though a separate third-circuit post-GC Mezzanine check was 12.06 vs 12.19 MiB. These short camera pans establish neither traversal stability nor sustained 60 FPS. WebGL Pet Corner was not modified or benchmarked here.

## 2.1.5 FPS pass — isolated Pet Corner

Before/after the FPS changes, not a comparison to 2.1. Chrome headless with software WebGL, Auto, 1366×768 viewport, 1280×720 render. Four 10-second samples per build (AB BA BA AB), each with a 2-second warmup and one high five using the `studio-bench.cjs` scenario. Pooled adjacent completed draw submissions within each sample, not GPU or display timings.

| Build | FPS | Minimum | 1% low | Median / p95 / p99 ms | Mean JS heap MiB |
|---|---:|---:|---:|---|---:|
| Before | 10.22 | 8.02 | 8.59 | 98.9 / 106.4 / 110.8 | 9.69 |
| After | 37.26 | 12.76 | 14.01 | 23.0 / 60.4 / 68.4 | 10.99 |

Auto and Low reuse room colour and depth only after the camera settles. Both actors still render each frame. Orbit, walking, zoom and resize invalidate the cache. At 720p the extra RGBA8 and depth surfaces require roughly 7 MiB assuming 4 bytes per pixel each, not included in JS heap. Auto/Low/Medium use ordinary mip filtering instead of 4× anisotropy; oblique textures can look softer. High/Ultra retain 4× filtering and dynamic shadows; neither uses this cache. Moving shots still miss frame budgets. These results do not establish 60 FPS, physical phone performance or a similar gain in the Canvas warehouse.

### Warehouse experiment — withdrawn

Trialled caching distant port artwork and culling bounded offscreen art. Same sweep as below with shorter 1.5 s warmup and 3 s windows; four passes per build per column. Baseline → trial FPS. The second Auto series is a repeat, not a different renderer. These short runs include system load variation and adaptive scaling; they do not isolate causality.

| Map | Auto | Auto repeat | Fixed Medium 827×504 |
|---|---:|---:|---:|
| Warehouse 07 | 54.43 → 51.50 | 50.76 → 47.99 | 60.00 → 59.92 |
| Cross-Dock East | 48.50 → 50.13 | 47.06 → 44.92 | 50.56 → 51.87 |
| Power Annex | 50.82 → 51.82 | 48.82 → 50.85 | 58.58 → 56.16 |
| Mezzanine | 44.54 → 44.05 | 39.89 → 38.06 | 40.73 → 42.59 |

Both Auto series showed lower averages in Warehouse 07 and Mezzanine. Retained pre-experiment Canvas code, with no FPS gain claimed for normal shifts. The Pet Corner runs separately.

## 2.1.5 compared with the working 2.1 snapshot

**IN PROGRESS — not stable 60 FPS.** [Full interactive results](VISUAL_COMPARISON_2.1.5.html#bench) include fixed Medium and Auto, actual resolution ranges, duration and both builds. The original 2.1 results below are historical, not this comparison.

Desktop headless Chrome 159.0.8154.108, 1366×768, DPR 1, uncapped first-person Free Play, disposable contexts. `node verification/paired-renderer.cjs <new-output-path> auto` and again with `medium`; public 2.1 runtime files on 4292, working 2.1.5 on 4291. A/B order AB, BA, BA, AB per map per setting. Three seconds warm-up, phase reset and six seconds of ±0.14 rad yaw per window. 64 windows across the two presets. Pooled actual within-window `recordFrame` deltas, not callback counts. FPS is inverse mean interval; min is inverse longest; 1% low is inverse mean of the slowest 1% rounded up in count. Percentiles are nearest rank. Submit is mean CPU-side draw time, not GPU latency. Heap and navigation load-event end are pass means; neither measures GPU residency or time to interactive. Adaptive resolution ranges are not fixed pixel counts.

### Auto — previous → current mean FPS; remaining columns for 2.1.5

| Location | Mean FPS | Min | 1% low | Median/p95/p99 ms | Submit ms | Heap MiB | Load ms | Internal pixels |
|---|---:|---:|---:|---|---:|---:|---:|---|
| Warehouse 07 | 52.54 → 54.62 | 29.85 | 29.93 | 16.7/33.3/33.4 | 2.35 | 14.21 | 508.50 | 690×421–885×540 |
| Cross-Dock East | 51.11 → 50.95 | 19.96 | 22.92 | 16.7/33.4/33.4 | 2.90 | 17.27 | 587.75 | 681×415–788×481 |
| Power Annex | 53.88 → 50.55 | 19.96 | 25.95 | 16.7/33.4/33.4 | 1.77 | 22.28 | 461.80 | 681×415–885×540 |
| Mezzanine Stockroom | 46.29 → 41.02 | 14.99 | 17.13 | 16.7/33.4/50.1 | 8.37 | 23.68 | 456.52 | 681×415–739×451 |

Fixed Medium at 827×504, same order: 58.17 → 55.87, 46.05 → 48.22, 55.92 → 54.68 and 36.74 → 39.79 FPS. Stockroom CPU submit rose 7.38 → 8.37 ms on Auto but fell 8.72 → 8.08 ms on Medium. An independent four-pair Auto repeat gave Mezzanine 42.86 → 40.75 FPS (1% low 17.83 → 18.73), Power Annex 54.12 → 53.37 (27.82 → 27.81). Both mean regressions persisted; their size varied. No single cause established. Profile Stockroom submission first. Do not adjust resolution limits to conceal the difference. Raw paired JSON, passes.csv and recheck.json are alongside the recovery snapshot, not in the game.

### WebGL 2 visit — separate, not an equivalent warehouse workload

`node verification/studio-bench.cjs`, same viewport on software rendering (SwiftShader), two seconds after ready then one ten-second no-capture high-five window per preset. Measures intervals between draw-loop resubmissions, not display present. These are short diagnostics, not hardware estimates. Minimum and 1% low coincide for the small High sample.

| Preset | Pixels | Intervals | Mean/min/1% low FPS | Median/p95/p99 ms | JS MiB | Initial calls/triangles | Textures |
|---|---|---:|---|---|---:|---|---:|
| Auto | 1280×720 | 103 | 10.36/8.97/9.03 | 95.5/107/110 | 10.33 | 192/15,904 | 28 |
| High | 1366×768 | 23 | 2.30/2.20/2.20 | 433.9/453.9/454.5 | 9.96 | 208/32,032 | 29 |

Generated RGBA base levels estimate 7.25 MiB per scene, excluding mipmaps, shadows and driver overhead. First animation requests at 1456.3 and 257.1 ms respectively are not first visible frames; cache order differs. One integrated High entry took 3014 ms from E to the ready selector. GPU time, true GPU memory and physical mobile performance unavailable. **FAILED smooth-motion target on this renderer.** Keep this scene optional and prioritize hardware profiling before broadening it.

### Stability

PASSED the 121.35 s switching test: 16 windows, 56.52 s held movement, 2,669 recorded draws. Post-GC heap by circuit 13.93 / 15.51 / 13.94 / 15.34 MiB, 319 listeners throughout, nodes 2,646 → 2,657. No page errors. Four separate studio open/close cycles on Low held at 2,476 nodes and 313 listeners, post-GC heap 11.23 → 11.53 MiB. The original test retained removed elements via browser automation handles. In-page control and boolean waits removed that growth. These short tests do not rule out longer-session leaks.

## 2.1 local review — 22 December 2026

Desktop headless Chrome 159.0.8154.108, 1366×768, DPR 1, uncapped, Free Play, first person. Three circuits per build per setting; reset each pose and yaw phase, warm 3 seconds and sample 6 seconds with ±0.14 rad sinusoidal pan. Baseline is the working 2.0 milestone, not Git HEAD. No competing game tests. High-quality screenshots taken separately. The earlier short 34.4 FPS result was not reproduced by this protocol; do not divide today's numbers by that historical result.

Each cell reads **2.0 → 2.1**. Pool actual `recordFrame` intervals (not browser callbacks). Min = reciprocal of the longest interval; low = reciprocal of the mean duration of the slowest 1%, rounded up in sample count. Submit is mean game-reported render cost, not GPU wall time. Heap is mean end-of-window JS heap in MiB, not full process memory. Times exclude warmup. `passes.csv` in the local evidence directory records the individual passes with frame counts for every internal canvas size.

| Auto | FPS | Min | 1% low | p95 ms | Submit ms | Heap MiB | Seconds | Canvas min–max |
|---|---|---|---|---|---|---|---|---|
| Warehouse 07 | 52.38 → 55.66 | 20.00 → 29.94 | 27.23 → 29.94 | 33.4 → 33.3 | 2.63 → 2.19 | 21.66 → 23.21 | 17.98 → 17.97 | 681×415–885×540 → 690×421–934×570 |
| Cross-Dock East | 46.60 → 51.53 | 19.96 → 19.96 | 19.98 → 19.99 | 33.4 → 33.4 | 3.36 → 2.81 | 24.54 → 17.31 | 17.98 → 17.95 | 681×415–788×481 both |
| Power Annex | 52.67 → 55.22 | 20.00 → 19.96 | 27.23 → 24.98 | 33.4 → 33.3 | 1.91 → 1.51 | 25.43 → 23.43 | 18.00 → 17.97 | 681×415–885×540 → 739×451–885×540 |
| Mezzanine Stockroom | 43.47 → 53.78 | 19.96 → 29.85 | 19.98 → 29.93 | 33.4 → 33.3 | 8.21 → 6.29 | 20.63 → 28.39 | 17.97 → 18.00 | 681×415–739×451 both |

| Fixed Medium 827×504 | FPS | Min | 1% low | p95 ms | Submit ms | Heap MiB | Seconds |
|---|---|---|---|---|---|---|---|
| Warehouse 07 | 59.17 → 57.33 | 29.94 → 20.00 | 30.01 → 28.65 | 16.8 → 16.8 | 2.14 → 2.25 | 25.81 → 17.19 | 17.98 → 17.97 |
| Cross-Dock East | 51.76 → 48.16 | 29.94 → 20.00 | 29.94 → 24.52 | 33.4 → 33.4 | 2.93 → 2.92 | 25.06 → 30.80 | 17.97 → 17.98 |
| Power Annex | 56.78 → 56.78 | 29.94 → 14.99 | 29.94 → 25.36 | 33.3 → 33.3 | 1.70 → 1.64 | 27.77 → 25.14 | 17.98 → 17.98 |
| Mezzanine Stockroom | 46.54 → 43.79 | 20.00 → 19.96 | 26.96 → 20.00 | 33.4 → 33.4 | 7.73 → 7.82 | 30.83 → 32.18 | 17.98 → 18.02 |

Auto Mezzanine runs: 41.12 / 46.84 / 42.45 → 52.31 / 54.84 / 54.19. Its lowest size accounted for 688/784 then 846/971 recorded draws; scaling rules were unchanged. Fixed Medium did not corroborate a general gain: the updated Mezzanine ranged from 39.39 to 50.31 FPS. Cross-Dock's third Auto run was 44.79. No stable 60 FPS claim.

### Interleaved replication — use this for review

To reduce run-order bias, `node verification/paired-renderer.cjs <new-json-file> medium` and then `auto` each ran four paired passes per map. Serve only baseline public files on 4292 and current build on 4291. Each pan gets a fresh isolated context, with 2.0 first on passes 1 and 4 and 2.1 first on 2 and 3. Same settings, poses, warmup, and interval calculations as above. `paired.csv` records all passes including seconds, memory and actual size counts. These are separate measurements, not a replacement for slow runs.

| Map | Auto FPS | Auto 1% low | Auto p95 ms | Medium FPS | Medium submit ms |
|---|---|---|---|---|---|
| Warehouse 07 | 55.19 → 53.39 | 27.07 → 23.61 | 33.3 → 33.4 | 59.96 → 59.92 | 1.99 → 1.82 |
| Cross-Dock East | 46.66 → 48.24 | 17.56 → 20.00 | 33.4 → 33.4 | 53.12 → 53.79 | 2.86 → 2.51 |
| Power Annex | 53.24 → 55.87 | 27.81 → 29.94 | 33.4 → 33.3 | 59.79 → 59.84 | 1.58 → 1.40 |
| Mezzanine | 41.46 → 43.23 | 19.99 → 18.31 | 33.4 → 33.4 | 45.43 → 46.64 | 7.56 → 6.96 |

Mezzanine Auto 2.1 varied from 31.25 to 49.97 FPS and hit a 14.99 FPS instantaneous minimum. Fixed Medium showed lower submit cost and improved Mezzanine 1% low (27.43 → 29.94). Warehouse 07 Auto and Mezzanine tail latency remain concerns. Neither test series proves a stable frame rate or fully resolves the reported regression.

Separate 5-second Medium tree traces: 22 → 16 minor GC events (9.59 → 7.31 ms total), 40 → 37 Paint events and 20 → 19 raster tasks (2.07 → 3.78 ms). GPU device timings unavailable; raster tasks are not a hardware utilization metric.

### Diagnosis

The 2.0 tree view had 7,739 static faces, 8,001 with actors, 1,914 submitted (774 decor, 367 artwork, 450 upper rack and 107 shadow receivers; categories overlap). Upstairs submitted 877. Two levels are partly visible; the deck and rack culling already reject substantial geometry. In the tree profile, a worker and dog were visible. CPU sample hits out of 6,466 included drawScene 941, collectVisible 281, fill 238, drawImage 160, shade 54, moving shadows 6, drawWarehouseCharacters 4, drawWarehousePet 3, move 3, walkingFloor 1, drawMap 2, atmosphere 1 and GC 8. These are sampled self costs, not exact subsystem totals. No evidence that pathfinding or the HUD dominated this pan.

Diagnostic-only omissions in a disposable context: normal 47.93–50 FPS, no artwork 56.02, no decor 59.67, no racks 55.03, no actors 49.34, no shadows 45.67, no canvas 59.67. Not additive; none of these switches shipped. The build tests fully concealed faces behind inset tree tiers, reuses projection storage across turns and bounds the color cache. Updated tree snapshot: 8,007 faces, 1,836 submitted, 344 artwork, 733 decor, 436 upper rack, same 107 receivers. Profiled drawScene hits fell to 688 but collectVisible rose to 408 of 6,400. A more expensive visibility test is not free.

### Memory and stability

24 Auto windows, six four-map circuits, alternating first and third person, brief backward input then animated yaw. 168.01 sampled seconds excluding startup, settling and forced collection between windows. Window FPS 41.48–55.44. Post-GC JS heap range 10.33–13.08 MiB; circuit means 11.14, 11.84, 12.13, 12.29, 12.25, 12.32. DOM nodes 2,515–2,567; event listeners 301–353. No continuing steep growth in this sample. This does not establish leak freedom, long-session thermal behavior, or physical mobile performance.

## Historical 2.0 measurements (different sampling protocol)

Local desktop Chrome, 1366×768, Auto, fixed dispatch viewpoints with animated yaw. Actual recordFrame intervals, 2.3 s warmup and 3.2 s sample per map. JS heap snapshots are not leak tests. Internal resolution varies with the active HUD and adaptive scaling.

## Paired first-person comparison

| Map | Internal size, original → review | FPS | p95 ms | JS heap MiB |
|---|---|---:|---:|---:|
| Warehouse 07 | 906×541 → 885×540 | 44.5 → 54.7 | 33.4 → 33.4 | 14 → 12 |
| Cross-Dock East | 811×485 → 690×421 | 44.3 → 50.6 | 33.4 → 33.3 | 25 → 15 |
| Power Annex | 811×485 → 788×481 | 40.6 → 54.7 | 33.4 → 33.3 | 23 → 14 |
| Mezzanine | 660×394 → 681×415 | 39.1 → 34.4 | 33.4 → 50.0 | 36 → 26 |

IN PROGRESS: Mezzanine regressed in this comparison; Cross-Dock rendered at a smaller internal size. These are individual runs, not guaranteed gains. Auto uses both frame cost and delivery while turning; it reduces texture passes and tiny distant decorations at its lower bound. Manual presets are not scaled by the adaptive controller. Original and working sources were served to isolated profiles via the same local route filter. Camera was reset to first person for every map; first/third-person screenshots were taken outside each sample. The initial `before.json` run (57.8, 49.4, 42.5, 49 FPS) carried over the previous screenshot camera; use `reference/measurements.json` and `review/measurements.json` for comparison instead.

## Longer windows and variability

Before the last trophy visibility fix, `milestone/sustained.json` used a 4.1 s warmup and 6 s per map. Both profiles ran on desktop Chrome. Values below are FPS / p95 ms.

| Map | 1366×768 | 844×390 touch emulation, DPR 2 |
|---|---:|---:|
| Warehouse 07 | 48.3 / 33.4 | 53.2 / 33.4 |
| Cross-Dock East | 47.7 / 33.4 | 55.8 / 33.3 |
| Power Annex | 52.0 / 33.3 | 58.7 / 16.8 |
| Mezzanine | 49.1 / 33.4 | 53.8 / 33.3 |

FAILED during tuning: one Mezzanine budget run delivered 17.8 FPS / 83.4 ms; repeat 37.7 / 33.4. After reducing distant detail the standalone check PASSED at 39.2 / 33.4, but the short `milestone` run still recorded 24.6 / 50.1 on Mezzanine and 32.2 / 50 on Cross-Dock. Do not infer stable 30 or 60 FPS from a passing sample. NOT TESTED: real mobile hardware, long thermal or memory soak, controlled GPU comparison. Next: trace raster and main-thread time over repeated map changes, compare fixed resolutions, check input latency on hardware.

## Reproduction and recovery

With Chrome, Node and playwright-core, run `node verification/living-benchmark.cjs <new-output-directory>` and `node verification/living-sustained.cjs <new-output-file>` sequentially with local port 4291. For side-by-side runs, set `BM_REFERENCE` to an intact source directory and then to `.`. Never publish the recovery tree. In the private pre-2.0 evidence folder compare `reference/` with `review/` (eight JPGs each). `original/` contains the verified 503-file pre-edit workspace including Git. Preserve the working tree separately before copying that backup to an empty directory; see `RECOVERY.txt`. Browser saves are separate from the project backup.
