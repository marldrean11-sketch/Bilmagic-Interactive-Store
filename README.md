# BilMagic Interactive Store

BilMagic Interactive Store is a gamified e-commerce web application featuring an immersive 3D showroom, interactive product exploration, and engaging shopping experiences.

In **BILMAGIC Pack & Ship**, you play the fulfillment side of the store. Find billiards merchandise by bin code, protect fragile items, fit the order into a carton and send it down the conveyor. Orders and credits are simulated; the game does not take payments or ship real goods.

[Explore the showroom](https://bilmagic-pack-and-ship.vercel.app/) · [Start Training](https://bilmagic-pack-and-ship.vercel.app/bilmagic-pack-and-ship.html?mode=training) · [Player guide](BILMAGIC-GAME-GUIDE.md)

![First- and third-person views of the four warehouses](verification/living-3d/play.jpg)

## Run locally

Use a modern browser and any static HTTP server. No build, API keys, database or runtime package installation is required. With Git and Python 3 installed:

```sh
git clone https://github.com/marldrean11-sketch/bilmagic-interactive-store.git
cd bilmagic-interactive-store
python -m http.server 4291 --bind 127.0.0.1
```

On Windows, `py -3` can replace `python`. Open [the introduction](http://127.0.0.1:4291/) or [the main game](http://127.0.0.1:4291/bilmagic-pack-and-ship.html). `index.html` is the exact release copy of `bilmagic-landing.html`. Keep them identical so the home and exit links work on static servers.

Saves use browser local storage. Changing the host, port or browser profile gives you a separate save. Use the in-game JSON export and import to move progress. Keep the legacy `bill-magic-*` keys intact.

## Features

- Explore 12 first-person viewpoints, pack a sample order and find cosmetic discoveries. The showroom runs independently of the career clock.
- Learn in Training, play five-order Timed Shifts, practice all four maps in Free Play or try the rotating daily challenge. Classic Packing is a separate mode.
- Visit Warehouse 07, Cross-Dock East, Power Annex and Mezzanine Stockroom. Restore power with breakers, navigate between floors and discover Christmas decorations exclusive to the Mezzanine.
- Handle Gift, Fragile and Club Restock orders. Test parcel stability, earn credits, upgrade equipment and customize outfits and gloves.
- Adjust camera, rendering quality, frame limit, music, sound effects and motion. Touch controls are available on mobile.

## Default controls

| Action | Input |
| --- | --- |
| Move / sprint | WASD / Left Shift |
| Look | Drag, mouse look or arrows |
| Interact | E |
| Cycle inventory / select slot | Q / 1–0 |
| Rotate / drop | R / G |
| Flashlight / ticket / map | F / T / M |
| Switch camera / fullscreen | C / V |
| Pause | P |

Start at the Order Terminal. Press E to print and again to collect the ticket. On a Timed Shift, the first ticket gives you five seconds to read before picking starts. Key bindings can be changed in Settings.

## Source and technology

The game uses HTML, CSS and vanilla JavaScript. Canvas 2D draws depth-sorted geometry using custom perspective projection. Web Audio generates music and effects. The local MP4 trailer is separate from the live renderer.

| Path | Purpose |
| --- | --- |
| `bilmagic-landing.html` | Showroom, packing demo, trailer and mode selection |
| `bilmagic-pack-and-ship.html` | Game, cameras, shift logic and interface |
| `bilmagic-classic.html` | Classic Packing |
| `bilmagic-save-transfer.js` | Save backup, restore and legacy migration |
| `bilmagic-media/` | Shared geometry, decorations, environmental animation, styles, mixer, images, icon and trailer |
| `verification/` | Node tests, browser checks, benchmark scripts and selected visual evidence |

## Development status and verification

This snapshot contains the optimized Living Warehouse 3D version. See the [warehouse previews](verification/living-3d/views.jpg) and [performance notes](BILMAGIC-3D-Performance.md). Performance varies by device. The mobile benchmark uses a desktop browser with touch emulation.

For the dependency-free checks, run from the repository root with Node.js 24:

```sh
node --test verification/decor-test.cjs verification/bilmagic-landing-background-test.cjs verification/bilmagic-navigation-icon-test.cjs verification/bilmagic-refresh-smoke-test.cjs verification/mixer-test.cjs
```

For optional browser checks, install Google Chrome and run `npm install --no-save --package-lock=false playwright-core` locally. With the server running on port 4291, run `node verification/projection-check.cjs` or `node verification/warehouse-browser.cjs http://127.0.0.1:4291/bilmagic-landing.html`. The Windows-specific Ready and trailer checks use a local Chrome installation. Historical release archives, generated captures and machine-specific handoff notes are not required to play. The archival packaging helper requires the previous local ZIPs and is not a build step.
