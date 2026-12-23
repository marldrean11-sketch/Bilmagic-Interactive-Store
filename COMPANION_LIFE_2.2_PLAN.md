# 2.2 Companion Life — proposed implementation plan

**Local preview in progress.** Pip is playable from Pet Center → Pip → Visit Pip in Pet Corner. Approach and press E or tap Paw greeting. Returning before contact cancels the reward. The existing warehouse entrance still visits the active dog. The [2.1.6 snapshot](CHECKPOINT_2.1.6.md) is the rollback baseline.

Pip and Eighty use the existing companion friendship records. No save migration is required. Physical touch, hardware performance and the full release checks below remain open. Additional care activities are pending.

## Phase 4 — Eighty

In Pet Center choose Eighty, then Visit Eighty in Pet Corner. A glove bump works regardless of the shift helper and compass switches. The visit never changes those settings. The original menu shortcut and warehouse entrance still visit the dog. The save reader now recognizes both Paw greeting for cats and Glove bump for Eighty. Older builds may reject saves containing these actions.

Run `node verification/v22-eighty.cjs` against port 4291 to check cancellation, contact, independent assistance settings and in-game reload of both new greeting records.

## Phase 3 — interactive visits

Choose Pip or your active dog in Pet Center. In the room, use WASD or the arrow buttons to move. Press E or tap the greeting when close. Press X or tap Cancel before contact to stay in the room without earning friendship. Escape or Return leaves the room. Contact awards one bond event using the existing scoring rules, with the gain shown beside the companion's name. Dog high fives still require three friendship points.

Run `node verification/v22-pip.cjs` for the in-shift held item, cancellation, proximity and persistence checks. Run `node verification/v215-corner.cjs` for the dog flow and `node verification/v215-rigs.cjs` for all 70 contact combinations and unavailable WebGL.

## Entry checks

- Verify [2.1.6 results](PERFORMANCE_REPORT.md) on a hardware-accelerated desktop and a physical touch device. Focus on stair crossings, the first displayed room frame, idle animation with the camera still, orbit p95 and the high-five. Trace any repeatable stalls, especially cached colour/depth restore versus direct drawing. Do not hide a regression with a smaller buffer, reduced effects or a lower cap.
- Freeze the accepted working build and record its measured device-specific budget. Use identical profiles, views and graphics settings. Keep QA on disposable origins. If movement or settled performance remains materially worse, resolve or explicitly accept that limitation before adding room content.

## First playable slice: Pip visits Pet Corner

1. **Data and tests first.** Capture a populated fixture covering legacy credits and equipment, v2 wardrobe, career, graphics, active dog, inactive kennel, Pip and Eighty. Require a clean import and round trip before any changes. Use existing companion IDs and friendship data in `bilmagic-media/companions.js`. Never replace a dog record when opening Pip. Prefer no schema change; make any necessary fields optional and preserve unknown or newer data.
2. **One visitor at a time.** Extend `studio/friends.js` with an original cat rig using the visit's existing material and geometry caches. Animate blink, ear tilt, flexible tail and a seated paw greeting. Reuse the pose/target contract in `studio/visit.js`, not the warehouse simulation. Check all seven workers, contact from both sides, resize and reduced motion in the isolated no-save room before exposing selection.
3. **Real interaction.** Let the player choose Pip from Pet Center only when the full flow works. Include proximity, keyboard and touch prompts, cancel/exit and exactly one bond event per completed greeting. Retain dog high-five and unlock rules. A cancelled action must not change friendship. Restore shift, camera, held objects and timer on exit. Without WebGL, keep ordinary care and warehouse play available.
4. **Acceptance.** Compare before/after frames and warm/moving intervals for the changed scene. Confirm there are no added room draws or asset fetches during normal shifts. Test visit teardown, failed context creation, active/inactive pet restoration, all maps, both cameras, packing, contracts and export/import. Stop on any altered purchase, missing unlock, duplicate reward, blocked station or persistent memory growth.

## After Pip passes

- Add Eighty as an optional room visitor with a floating glove greeting. Preserve the independently toggled compass, assistance settings and pet-free order completion. Verify no hints cover touch controls or substitute for an interaction.
- Then evaluate optional care routines and accessories one at a time. No extra species, simultaneous roaming rigs, production changes or online systems in the first slice. Update the QA and performance reports before each expansion. Keep the previous playable snapshot available for rollback.
