# Living Warehouse — implementation queue

## 2.1.5 stopping point → 2.1.6 Performance Stabilization (not started)

Resume from [the checkpoint](CHECKPOINT_2.1.5.md). Prioritize Mezzanine and Power Annex frame times and moving Pet Corner views. Defer Companion Life (2.2) until after stabilization.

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
