# 2.1.5 FPS update — historical production verification (before the checkpoint)

- PASSED prior Vercel production release. Public alias https://bilmagic-pack-and-ship.vercel.app/ returned HTTP 200. All 30 runtime paths plus `/` matched the staged SHA-256 hashes. Only studio/daylight.js, visit.js and workshop.js differ from the pre-FPS working runtime. This supersedes the brief window-cache deployment. The unique deployment hostname redirects to Vercel authentication. Gallery, test scene, recovery manifest and project context returned 404 on production.
- PASSED public alias, disposable Chrome contexts: trailer playback, training navigation, Free Play map loads and both camera settings, all five contract dispatch targets and Rush timeout, Classic 3/3, save export/import, malformed and future record protection, Training touch clearance, Pet Corner lock and care gates, walking, Maya/Biscuit contact and return, emulated touch, reload. No physical phone or dedicated GPU test. Station approaches in contract automation are controlled positions, not whole-route traversal.
- PASSED local `v215-fps.cjs` (192 → 123 GL calls at rest, wall colour, orbit, resize and contact), `decor-test.cjs`, `v215-rigs.cjs`, `projection-check.cjs`, `v215-material.cjs`, `v21-visibility.cjs`, `v2-budget.cjs` and `v2-scene.cjs` under `verification/`.
- Local `v215-stability.cjs 45 1400`: 55.62 s, 12 map windows, 731 draws. Clean import and inactive dog restoration passed. Post-GC heap 15.90 → 15.03 MiB, +35 nodes and −2 listeners across three circuits. This short sample cannot establish long-term memory stability.

## 2.1.5 local preview QA (earlier build)

Desktop Chrome 159.0.8154.108, Playwright Core, disposable profiles. Serve the project at `127.0.0.1:4291`. No access to a real player's browser data. Results apply to the local working build, not production.

## New checks

- PASSED `node verification/v215-corner.cjs` (optional external capture directory). Started locked, confirmed Biscuit unavailable, earned access by caring for Mochi, then earned the trick with Biscuit. Walked across the bay threshold from a controlled start, pressed E, stepped outside the interaction radius and returned. Tested camera drag, real contact and return with position, heading, held state, clock and map intact. 390×844 emulated touch high five, reload and both dogs' saved bonds passed. No captured page/HTTP errors. Screenshots hold the actual contact frame; use `studio-bench.cjs`, not this test, for performance.
- PASSED `node verification/v215-rigs.cjs`. Scanner purchase and reload, 42 combinations of seven crew, three dogs and two detail levels, finite transforms across the pose sweep, palm–paw anchor separation below 0.001 scene units. Four reduced-motion room visits followed by WebGL denial and a successful return to Free Play. Added a DOM retention assertion after eliminating test-owned handles.
- PASSED `node verification/v215-actors.cjs` and `node verification/v215-material.cjs`: Canvas expressions, animal geometry, graphics settings, surfaces and power states. Projection: 90 frames, 254,210 points, 597 clipped cases.
- PASSED `node verification/v215-stability.cjs 120 3500` with `BM_STABILITY_DIR` outside the project. Character, scarf, partner and map changes; movement, reload, clean import, all seven looks and inactive kennel records. This profile used test friendship to exercise switching. Unlock requirements were independently exercised by the corner test. See PERFORMANCE_REPORT.md for memory and scope.
- PASSED local gallery checks: decoded each selectable pair, exercised the divider and Next, verified both tables and checked page width at 320, 390, 768 and 1366 px. Manually inspected the concept, contact, portrait layout, crew, pets, work views and both warehouse cameras.

## Existing checks

- PASSED 19 Node checks (decor, landing background, navigation icon, refresh smoke, mixer). The serial batch ran 34 commands including the two new Canvas checks, older v2/v21 suites, ready/countdown/end overlays, living interactions, both living-3d paths, warehouse, capture and timing scripts. `map-cards` initially FAILED because its external output subfolder was absent; after creating the folder the rerun produced all four WebPs. The first-run log is retained. No test assertions removed.
- PASSED independent route tests across four maps including mezzanine deck and return, camera tests, pet follow, Locker preview and purchase, neckerchief, career, training/repacking, Free Play, outages and flashlight recovery, audio, responsive UI, trailer and save transfer. Pets wait downstairs rather than climbing independently.
- PASSED five shipments each in Rush Hour, Flash Sale, Night Shift, Precision Packing and Pet Adventure. Both pet greetings and Rush timeout passed. Classic Packing: rejected unprotected fragile items, then dispatched 3/3. These were separate flows, not one continuous manual session.
- NOT TESTED physical mobile hardware, other browser engines, hardware WebGL speed, long-session leak freedom, exhaustive collision-free motion for every outfit and item. The reports do not certify a production release.

# 2.1 development QA

PASSED locally: 19 Node checks and all 32 invocations in the serial browser/verification batch, including both living-3d modes and capture utilities. Zero failed commands in `after/checks.json`. Browser checks use disposable Chrome contexts, not a player's profile. Separate `node verification/classic-dispatch.cjs` rejected unprotected fragile goods, then completed Classic 3/3 including a carton change. A separate export/import into a clean context retained Luna, the kennel records and a custom neckerchief.

- `v21-visibility.cjs`: concealed probe removed, front and edge retained, pool reused after turning. Projection check: 90 frames, 245,127 points, 498 clipped cases.
- `v21-polish.cjs`: sampled paw gap zero, planted boot spacing within tolerance, desktop aim clear, mascot cap and immersive mode. `v21-crew.cjs`: dog unlocks, distinct renders, persistence, Mochi restoration and scarf. Fixed a dog selector collision and audio test-context compatibility during development.
- Repeated the existing route, contract, companion, career, purchase, training, Free Play, save transfer, trailer, layout and interaction checks described below. Every special contract dispatched five parcels. Routes independently reached 23 stations per map, including the stockroom deck and return. Pets wait downstairs; not autonomous stair climbing.
- Visually compared `maps-first.png`, `maps-third.png`, `characters.png`, `shift.png` and `pets.png`. All four environments and the seven crew remained recognizable. Desktop objective no longer covers the center. Inspected 390, 820 and 844 px HUD captures. Landscape at short heights may need scrolling or immersive mode. Screenshots show selected poses, not every transition.

IN PROGRESS: frame pacing. See PERFORMANCE_REPORT.md for both test series and the map-switch memory run. NOT TESTED: physical mobile, thermal limits, GPU device timings, exhaustive navigation or every animation/viewport pair. No release, live profile writes or remote changes.

# 2.0 development QA (historical)

PASSED during development: baseline and updated 19 Node checks; 90-frame projection check; Training, first-ticket Ready and pause, five orders including Club Restock and scanner upgrade; tree, stairs, breaker, flashlight, pet and Cue Lab dialog; sample parcel and touch; save/wardrobe import, old credits and scanner, graphics and locker transfer, malformed/future extension preservation; trailer playback/recovery, mobile and Classic routing. Stereo panning reversed on turn. Five special contracts started and retried with solver-checked orders. Locker colors persisted. HUD width checks at 1920×1080, 1366×768, 1280×720, 820×1180, 390×844 and 844×390. Desktop and narrow layouts inspected visually.

Run the README Node suite, then Chrome and playwright-core checks individually against port 4291. Do not run other browser checks during benchmarks. CDP fixtures now serve new local JS/CSS. Initial integration errors included a career hook naming conflict and missing positional data in the mixer test fixture. Projection and mixer checks passed on rerun.

## Integrated checks

PASSED: Node suite (19 checks), all `verification/v2-*.cjs` scripts run sequentially and `verification/projection-check.cjs` (90 frames; both camera paths; off-angle sign depth). With Chrome and playwright-core available to Node, run `for f in verification/v2-*.cjs verification/projection-check.cjs; do node "$f" || break; done` in Git Bash. Use isolated test profiles. The local server must be running on port 4291.

- `v2-dispatch.cjs` completed five orders per contract via station interactions, including gift notes, breaker resets, dividers and both pet greetings; zero accuracy errors and no wallet or unlock changes. Rush timeout tested by shortening the clock. The harness positions the player at checked station approaches, not by walking the entire route.
- `v2-routes.cjs` separately walked from spawn to 23 station targets per map (12 stock locations each), reaching the upper deck and returning to the ground floor. The planner uses a 0.125-unit grid to fit the Cross-Dock service gap. It steers with yaw and KeyW through the game's actual move and collision code, without teleporting. Ticket type and outage flags are set for targeting checks. This is not a human speedrun.
- The Flash Sale check typed a message with literal HTML characters, placed the note, checked plain text in the recap, and verified no carry-over or localStorage copy. The career check compared perfect, inaccurate and insufficiently protected parcels and the shift satisfaction summary.
- `v2-budget.cjs` checked synthetic slow frame delivery while turning, idle, capped and fixed quality behavior, and fewer decorative sprites at lower detail. This is a control test, not a throughput benchmark.
- `v2-follow.cjs` checked both pets on all four maps, step limits, local clearance, Stay, Rest, arrival and waiting downstairs. These are short routes, not an exhaustive pathfinding proof. `v2-companions.cjs` checks fetch, tags, save protection, helper direction and HUD clearance.
- `v2-avatars.cjs`, `v2-locker.cjs` and `v2-hud.cjs` cover seven characters, action rendering, colors, rotation controls, credit confirmation/cancellation and reload. Small Training layout retested with touch at 320×568, 360×640, 390×844 and 844×390 after reproducing the overlap. Short phones may need scrolling.
- `v2-transfer.cjs` round-tripped legacy credits and gear along with XP, companion name and badge, locker and graphics in clean contexts. Fixed an empty initial XP strip. Malformed and unknown-version records tested for non-overwrite, not repair. Career tests cover goals, rank boundaries, quality, training repacks and cross-tab refresh.
- Existing Ready countdown, fresh shift, end-overlay replay and living-interactions scripts passed in development. Confirmed Shift 1 including a fragile order, scanner purchase and persistence. No console errors in the asserted runs.

NOT TESTED: physical phones, extended thermal/memory soak, every menu and action in every viewport, exhaustive collision and old-save combinations. No production release. See PERFORMANCE_REPORT.md for timing and recovery evidence.
