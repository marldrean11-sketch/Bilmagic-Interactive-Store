# Pack & Ship 2.1.5 · Graphics & Character Overhaul

Development checkpoint on `checkpoint/v2.1.5`, based on the 2.1 working tree at `3f5abf8`. [Local visual review](VISUAL_COMPARISON_2.1.5.html) · [Measurements](PERFORMANCE_REPORT.md) · [Checks](QA_REPORT.md)

## Try the interaction

- Serve this site over HTTP. [No-save reference scene](verification/pet-corner.html?quality=auto) uses the same room as the game with Maya and Biscuit; it neither reads nor grants progress. Change `quality` to `high` to see shadow mapping on suitable hardware.
- [Game](bilmagic-pack-and-ship.html): choose Maya, open Pet Center, alternate Pet and Treat until Mochi has 4 friendship, then choose Biscuit under Dog partner. Reach 3 friendship with the active dog. Use Menu → Pet Corner or interact at the marked bay at the end of Aisle C in Warehouse 07. The visit pauses the shift; this is a side room, not a continuous extension of the warehouse floor.
- Walk with WASD or the on-screen arrows, drag to orbit and scroll to adjust framing. Move close enough for **High five**, press E or tap, then return to the shift. Without WebGL 2, keep playing the Canvas game instead.

## Architecture and assets

The original Canvas pipeline projects sorted faces with game-specific material callbacks. The same builders inform collisions. New close-range facets, hands, ear and muzzle details use this pipeline in `bilmagic-pack-and-ship.html`; `companions.js` retains the original kennel and adds the interaction gate and Eighty details. `showroom.js` and `edition.js` reuse painted surfaces for carton print, tape, scuffs, concrete and metal, with lighting variations for each map. These changes preserve the Canvas camera, gameplay coordinates and routes, including upstairs visibility. The UI in `edition.css` retains the warehouse panels and immersive view.

Canvas is economical for a complete shift but cannot give the close-up the same depth testing, surface shading and shadow quality as the prototype. The room uses local ES modules in `bilmagic-media/studio/`:

- `visit.js` owns the camera, approach, contact sequence, user input and teardown. The visit renders live geometry, not a capture. No second warehouse simulation. The game supplies the crew look, active dog and unlock state, and handles the contact callback. The standalone harness does not own a wallet.
- `friends.js` builds original, jointed characters and dogs. Transform groups and interpolated limb endpoints allow procedural scale and outfit variations without downloading a skinned GLB. A shared world-space contact point drives the fingers and raised forepaw from their respective local frames. The torso lowers, the dog sits, and both recover. This is not a general foot or grip solver.
- `workshop.js` creates a green and gold sign, toy shelves, beds, rug, plants, cartons and lamps. Shares geometry and materials, batches static props, paints textures once per visit and disposes resources on exit. Contact shading anchors feet and paws. `daylight.js` supplies the lighter shading path; High/Ultra use standard materials, antialiasing and a directional shadow map. Room settings do not change warehouse resolution.
- `vendor/` contains Three.js 0.180.0 and RoundedBoxGeometry (local import), MIT; retain the supplied `LICENSE`. The 2.2 concept is user-supplied and appears only in the review, not in the renderer. The WebP evidence in `verification/visual-215/` is not a game dependency.

## Visual assessment against the 2.2 concept

| Area | What the captures show | Remaining gap |
| --- | --- | --- |
| Character design, proportions, expression | Compact kneeling silhouette, ponytail, lime cap and reflective vest; eyes, cheeks, fingers and face animation read at close range. | Simpler hair layering and expression range. Shift avatars are more angular than their studio versions. |
| Pet design and expression | Short-legged orange and cream Biscuit has upright ears, muzzle, tongue, bandana and visible paw. | Fewer fur layers and idle poses; only one dog visits. Pip and Eighty stay in the main game. |
| Animation and framing | Orbitable, lower view keeps the palm and paw together in profile. The comparison uses a real frame held at contact; 2.1 had no equivalent interaction. | No continuous camera flight from aisle to room. Hand alignment elsewhere, heavy loads and stairs still need work. |
| Lighting and shadows | Warm lamp tones, shaded bevels, contact patches and higher-preset cast shadows. | No cinematic indirect bounce or equivalent shadow softness on every preset. |
| Materials and scenery | Painted branding, rug, wood, storage and packing details. | Less layered background activity; not every piece of billiards merchandise was remodeled. |
| Interface | Contextual action, orbit, return and touch input. | Main warehouse keeps the existing denser interface, not the mockup's exact header. |
| Performance | Timed separately in the performance report. | Software WebGL is a bottleneck. The room is not a like-for-like test of a whole warehouse. |

**2.2 readiness: IN PROGRESS.** Keep the visit opt-in. Do not promote the renderer across all maps without real GPU, lower-end device, timing and wardrobe checks. The current comparison supports a visual improvement in the room, not full concept parity.

## Recovery

The private 2.1 snapshot includes `.git`, modified, untracked and ignored files. Compare SHA-256 to its adjacent `manifest.json` (532 files, 148,194,875 bytes). Preserve the current tree separately before restoring. Stop the preview, copy the snapshot including hidden files to an empty directory, verify `git fsck --full`, HEAD and status against `status.txt`, then test the restored runtime on loopback. Never publish the recovery directory or reset to HEAD: that would omit local 2.1 work. For the newer 2.1.5 snapshot, see [checkpoint recovery](CHECKPOINT_2.1.5.md).

Player data is separate browser storage, not in the project backup. Keep the same profile, protocol, hostname and port. Export before any origin change. No migration: the v1 transfer envelope, legacy wallet and v2 career, graphics, locker and companion records (including inactive kennel partners) remain in place. QA uses disposable profiles.
