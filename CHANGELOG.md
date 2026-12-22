# 2.1.5 — FPS follow-up

- Cache Pet Corner scenery and depth for stationary Auto/Low views, reduce texture sampling on the vertex-lit presets, and keep direct and cached fog colour consistent. No change to the resolution caps, unlocks or save format.
- Added `verification/v215-fps.cjs`. Withdrew the separate warehouse window cache after inconsistent benchmark results.

## 2.1.5 — local graphics preview

- Added a WebGL 2 side room to Warehouse 07 with an orbit camera, walking, touch controls, kneeling high five, hearts and contact feedback. Uses the existing partner and friendship gates. No save format change.
- Refined Canvas player and pet features, gloves, Eighty, cartons, concrete, metal and light falloff. Kept the four maps and original simulation.
- Added a no-save scene, local Three.js distribution with license, contact and stability tests, paired timings and [capture gallery](VISUAL_COMPARISON_2.1.5.html). See [scope and limitations](GRAPHICS_OVERHAUL_2.1.5.md).

# 2.1 — local development

- Reuse projected geometry and paint values. Reject concealed faces behind the Mezzanine tree without disabling upstairs stock, lighting or companions. Keep existing resolution settings.
- Improve visible carton tape, cardboard and shelf finishes. Move desktop guidance away from the crosshair. Update scanner, handling and dispatch feedback and third-person camera redraws.
- Refine stride, boot reflectors and eyes across the crew. Add Locker neckerchiefs. Ground paws, soften turns, animate dog ears and Pip's idle behavior, and give Eighty a delivery cap and gloves.
- Add Biscuit and Luna as alternate dogs with individual saved bonds, a worker scanner detail, and Full pallet, Quality lead and Steady hands achievements.

# 2.0 — local development

- Warehouse 07: high windows, ceiling rails, branded carton prints, new shelf and floor treatments. Shared stock materials across maps. Adaptive resolution retained; Medium, High, Ultra, detail and camera controls added.
- Reduced in-shift header, visible ticket-to-dispatch steps, simulated product dimensions/masses and live carton scale. Locker rotation by drag, zoom and per-character skin/cuff choices alongside existing purchased gear.
- Side contracts: Rush Hour, Flash Sale, Night Shift, Precision Packing and Pet Adventure. Separate records; no career-credit or unlock bypass. Free Play stays untimed.
- Spatial conveyor motor and mezzanine metal footsteps. Expanded backup allowlist. Updated browser fixtures and new verification/v2-* checks.
- Changes are local; GitHub, production and historical ZIPs were not updated.
- All seven crew: new faces, headwear, gait, blink and idle poses, uniform details and articulated gloves. Locker adds hair color, pants, boots, backpacks and confirmation for paid gear.
- Pet Center: rename, care, friendship, tricks, badges and local walking commands for Mochi and Pip. Eighty is an optional floating task compass. New records are versioned separately.
- Career: 50 levels, packing score breakdown, timed speed bonuses, daily and weekly goals, shift statistics, streaks and achievements. XP is independent of the timed economy.
- Fixed small touch Training collisions, stale rank after import and the numbered-ball display disappearing behind the dispatch sign from an angle. Reduced surface allocations and skipped off-camera racks in the shared geometry pass.
- Added optional gift messages and five-point satisfaction feedback per order and per shift. Corrected the Warehouse Trainee and Warehouse Supervisor titles. No message content is included in the save.
- Auto now responds to dropped frames while turning. Cull small, distant decorations before sorting; keep trophy stems and cups visible at lower detail. Added movement-based reachability checks for every warehouse.
