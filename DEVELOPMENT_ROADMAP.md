# Living Warehouse — implementation queue

## 2.1.6 Performance Stabilization (local candidate, hardware checks open)

Started on `dev/v2.1.6-performance-stabilization` from [the checkpoint](CHECKPOINT_2.1.5.md). First pass: reduce repeated static lighting work in Mezzanine. Keep the other three maps on full lighting: the Cross-Dock gain did not repeat, and the all-map trial was mixed.

Second pass: cache projected lettering and simplify the viewport edge blend. Cross-Dock improved in both presets. Mezzanine Auto improved and real stair controls and Annex circuit restoration were exercised; Medium slow frames still vary. See [paired tests](PERFORMANCE_REPORT.md).

December 23: the turn mask and lamp grids improved Mezzanine's Medium pacing and Auto lows. A 100 ms stair outlier did not recur in the instrumented follow-up. Pet Corner starts sooner, uses fewer texture bytes and improved high-five pacing. Stationary FPS and orbit tail latency on software WebGL still need attention. See [local checkpoint](CHECKPOINT_2.1.6.md), [measurements](PERFORMANCE_REPORT.md) and [QA](QA_REPORT.md).

Next: use hardware-accelerated desktop and touch devices to check stairs, projected sign transitions, room entry, settled frames and rotation. If slow frames reproduce, trace the affected view rather than repeating every benchmark. Keep 2.2 implementation on hold; [Companion Life](COMPANION_LIFE_2.2_PLAN.md) is a plan, not shipped functionality.

- IMPLEMENTED: playable Pet Corner, seven articulated visitors and three dog rigs, targeted Canvas face, paw, mascot and material upgrades. Keep gallery and no-save scene separate from player progress.
- IN PROGRESS: capture frame pacing on hardware WebGL 2 and real touch devices. Profile the room before expanding; compare Auto at the same resolution and measure time to first displayed frame. Recheck disposal and failed context creation on different browsers.
- Remaining: precise work grips and planted feet, product-specific shapes, tighter matching of shift and visit wardrobe/lighting, additional expressions, Pip and Eighty in 3D. Avoid a whole-map renderer switch until a like-for-like benchmark, collision, outage and save tests pass. Photo Mode deferred.

## 2.1 checkpoint

- Implemented: Mezzanine canopy occlusion and buffer reuse, interaction and HUD polish, two unlockable dog partners, neckerchiefs and additional career achievements. The dogs reuse the active companion route rather than increasing the number of actors.
- Next: measure sustained turns along the stair and Cross-Dock routes, address slow frames without obscuring upper stock, and test real touch hardware. Keep short camera sweeps separate from sustained gameplay evidence.
- Remaining expansion: employee jobs and interactive break room, machinery and day/night transitions, additional objectives, collectibles, species and environmental interactions. A scanner detail is not a new work routine. Retain the map acceptance gate below.

## Existing milestones and constraints

1. PASSED locally: Warehouse 07 playable milestone, both cameras, all five special contracts through dispatch, Rush timeout, companion commands on four maps, progress transfer, locker purchases. See QA_REPORT.md for test boundaries.
2. IN PROGRESS: stabilize frame delivery during map changes and in crowded aisles, especially Cross-Dock East and Mezzanine. Continuous movement to each station passed on all four maps. Next, verify touch input, battery use and sustained frame delivery on real mobile hardware before adding locations.
3. Remaining: more NPC jobs and loading-bay interactions; pet corner, adoption and extra species, cross-floor routing, assistance and more gear; hairstyles, hats and emotes; more packing tools, product-specific models, additional graphical controls and lighting passes. Do not present unimplemented features as menu choices.
4. Only after the four existing locations meet acceptance: prototype one complete new location (Coastal Warehouse), then consider additional locations. Do not expose unplayable routes.
5. Future major release, separate approval: cooperative multiplayer, warehouse management / tycoon, online leaderboards, cloud sync, multiplayer events and advanced automated logistics. No network infrastructure added.
