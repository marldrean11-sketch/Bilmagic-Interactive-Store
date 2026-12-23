# 2.2 — Companion Life · Pip and Eighty

- Visit Pip, Eighty or your active dog from Pet Center. Use E or tap to greet a nearby companion. Cancel before contact with X or the Cancel button.
- Pip offers a paw and Eighty floats over for a glove bump. The helper and compass settings stay independent of visits.
- The friendship display shows each reward. The save reader recognizes both new greetings after reload.
- Includes the 2.1.6 renderer changes below. Hardware GPU and physical mobile validation remain open.

# 2.1.6 — Performance Stabilization

## December 23 — local candidate

- Mezzanine reuses static facing, deck and tree occlusion decisions through camera turns. Moving eyes invalidate the mask; projection, rack detail, lighting conditions and moving geometry still update each draw.
- Gameplay and landing previews measure nearest fixture distance from the same two lamp grids that build the visible fixtures. No lighting approximation or reduction in lamps.
- Pet Corner shares repeated labels, blends seeded surface grain directly into opaque pixels, reuses limb direction vectors and batches moving solid boxes on the vertex-lit path. No change to the animation clock, contact targets, quality presets, unlocking or save formats.
- Added point-light equivalence, warm turn, articulated instance and visit performance checks in `verification/v216-*.cjs`. See [measurements](PERFORMANCE_REPORT.md) and [QA](QA_REPORT.md) for scope and limitations.
- Kept Three.js default opaque ordering after an experimental depth sort showed a repeatable orbit hitch. High-five timing and startup improved; settled FPS and slow orbit intervals remain open. [Local recovery notes](CHECKPOINT_2.1.6.md); no release, migration or Companion Life implementation.

## December 22 — prior local passes

- Reuse lettering on static warehouse signs as the camera turns. Apply the current lighting and fog to each sign, keep rack codes, dynamic labels and extreme sizes native, and avoid a full-view multiply blend on the vignette. `verification/v216-signs.cjs` checks reuse, contrast, light recovery and the overlay. No change to the preset or resolution policy.
- Reuse static colour channels and normal lighting in `bilmagic-pack-and-ship.html` for Mezzanine only. Keep depth fog, detail thresholds and dynamic lighting live. No resolution, inventory, save, control or WebGL changes.
- Add `verification/v216-lighting.cjs` to compare the shortcut with full lighting at a fixed animation tick and check which maps and lighting states use it. See `PERFORMANCE_REPORT.md` for the all-map trial and the narrower implementation.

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
