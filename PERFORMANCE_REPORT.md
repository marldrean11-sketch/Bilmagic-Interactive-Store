# Renderer measurements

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
