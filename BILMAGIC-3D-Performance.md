# Living Warehouse 3D — performance review

Local candidate: BILMAGIC-3D-Optimized.zip. No production changes. BILMAGIC-Living-Warehouse-3D.zip is the pre-optimization comparison, not the original countdown release. All 17 files were served byte-for-byte from a clean extraction. Only bilmagic-pack-and-ship.html, bilmagic-media/showroom.js and bilmagic-media/decor.js differ from the comparison ZIP.

The gameplay and showroom renderers now use the same pooled projection routine. Visible geometry still uses the original camera transform, near clipping and painter order. The renderer skips faces hidden by the mezzanine, replaces distant shelf decks and rails with one slab, skips interior carton detail, and reduces distant outlines, lamp blur and unreadably small labels. Close racks retain full geometry. Small bulbs and ornaments draw directly from the sprite cache without separate canvas transforms. No new frame cap or change to save data, controls, simulation or collision geometry.

## Paired game draw measurements

Headless desktop Chrome, 1366 × 768 viewport, Free Play yaw sweep around each landmark. Same camera path, 1.45 s warm-up, 2 s sample per setting. Auto adjusts internal resolution; exact canvas sizes and heap samples are in verification/living-3d/optimized.json. Values show pre-optimization → optimized. Higher FPS and lower 95th percentile interval are better.

Map | Setting | FPS | p95 ms
---|---|---|---
warehouse | auto | 54.5 → 60 | 33.4 → 16.8
warehouse | performance | 60 → 60 | 16.8 → 16.7
warehouse | low | 55.5 → 60 | 33.3 → 16.7
cross-dock | auto | 39.2 → 40 | 50 → 33.4
cross-dock | performance | 47 → 55.5 | 33.4 → 33.3
cross-dock | low | 40.2 → 60 | 33.4 → 16.8
power-annex | auto | 44 → 51.5 | 33.4 → 33.3
power-annex | performance | 56.5 → 60 | 33.3 → 16.8
power-annex | low | 53.4 → 60 | 33.3 → 16.7
mezzanine | auto | 23.5 → 41 | 66.7 → 33.4
mezzanine | performance | 28.2 → 49.5 | 50.1 → 33.4
mezzanine | low | 34.8 → 57.5 | 33.4 → 16.8

## Additional Auto samples

After 4.1 seconds warm-up, six seconds per map. The smaller viewport uses touch emulation at DPR 2. Not physical mobile testing.

Viewport | Map | FPS | p95 ms
---|---|---|---
1366 × 768 | warehouse | 45.5 | 33.4
1366 × 768 | cross-dock | 38.6 | 33.4
1366 × 768 | power-annex | 51.1 | 33.4
1366 × 768 | mezzanine | 44.7 | 33.4
844 × 390 | warehouse | 60 | 16.7
844 × 390 | cross-dock | 47 | 33.4
844 × 390 | power-annex | 56.7 | 33.3
844 × 390 | mezzanine | 52 | 33.3

## Reproduction and limits

Serve the pre-optimization ZIP on loopback port 4293 and working tree on 4291. With Chrome and playwright-core available to Node, run `node verification/living-performance.cjs 4293 verification/living-3d/optimized.json`, then `node verification/living-sustained.cjs`. Run frame-budget.cjs on an otherwise idle host. It measures the tree approach, targeting at least 30 FPS and p95 at most 50.5 ms. Actual render times vary: one earlier stress run on the optimized code hit 25.6 FPS and 66.6 ms p95, while the extracted package measured 36.5 FPS and 33.4 ms p95. These are not minimum guarantees. The 60 FPS goal is not universal. Low provides more headroom. No physical phone or long-duration thermal testing.

19 Node checks passed. projection-check.cjs verified 90 frames against the original camera projection, including 498 clipped polygons. Reviewed all 12 Explore views and eight gameplay views (verification/living-3d/views.jpg and play.jpg). Ready pause, Training, Shift 1 with five orders, an upgrade, tree/stairs, power, pet, Cue Lab dialog, touch and demo passed. The save download timed out under concurrent browser load; the unchanged interaction suite passed in isolation, including wardrobe export/import. No changes to production, trailer, Classic or save transfer.
