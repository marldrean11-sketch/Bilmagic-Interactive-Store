# BILMAGIC Pack & Ship

**BILMAGIC Pack & Ship** is a single-player browser game about fulfilling billiards orders at the Zhiyuan Corp warehouse. You print a pick ticket, find BILMAGIC products on the shelves, fit them into a carton, and send the parcel down the dispatch conveyor. The pick, pack, and ship loop is inspired by *Order 13*.

[Watch the trailer](https://bilmagic-pack-and-ship.vercel.app/) · [Play the game](https://bilmagic-pack-and-ship.vercel.app/bilmagic-pack-and-ship.html) · [Start Training](https://bilmagic-pack-and-ship.vercel.app/bilmagic-pack-and-ship.html?mode=training)

## How an order works

1. **Print and take the ticket.** Interact with the Order Terminal to print it, then interact again to collect it. The ticket lists product names, quantities, and bin codes.
2. **Pick the stock.** Follow the bin codes to find items such as cue chalk, ball sets, cue cases, and gloves. Collect a carton, bubble wrap, and a shipping sticker from the supply shelf.
3. **Pack the carton.** Open the box at the bench. Place products inside, rotate pieces to make them fit, and protect fragile stock with bubble wrap.
4. **Seal and label.** Tape the carton, apply the shipping sticker, and lift the finished parcel.
5. **Ship at Dispatch.** Carry it to the conveyor and interact to place it and scan the label. A green confirmation shows that the parcel was accepted.

Special tickets can require **two cartons for a club restock**, **a note and gift label**, or **extra protection for fragile stock**. The **Parcel Test** lets you check a fragile parcel, reopen it for more padding or a divider, and try again. Passing and shipping an eligible parcel earns a Timed Shift bonus.

## Ways to play

| Mode | What to expect |
| --- | --- |
| **Training** | An untimed, step-by-step walkthrough of your first shipment. Start your first Timed Shift directly from the recap. |
| **Timed Shift** | Five randomized orders that get harder as you ship. The first ticket gives you five seconds to read before the clock starts. Earn credits and advance by meeting the quota. |
| **Free Play** | Practice untimed in any warehouse with your current equipment. All four maps are available immediately. |
| **Daily Manifest** | A rotating map and fixed set of orders that change at midnight UTC. Chase your personal bests for time and accuracy. |

The shift recap shows time spent picking, packing, and shipping, along with accuracy and personal bests. Use **Retry shift** to try the shift again. The original [Classic Packing](https://bilmagic-pack-and-ship.vercel.app/bilmagic-classic.html) is available separately.

## The warehouses

| Map | What makes it different | Timed Shift access |
| --- | --- | --- |
| **Warehouse 07** | The starting warehouse, with the main stock aisles, terminal, packing bench, and dispatch dock. | From Shift 1 |
| **Cross-Dock East** | Pick from east and west wings, then pack beside the outbound lane. | After clearing Shift 2 |
| **Power Annex** | During outages, use the flashlight or detour to the breaker. Lights return row by row after a reset. | After clearing Shift 4 |
| **Mezzanine Stockroom** | Use stairs to pick stock upstairs, then pack and dispatch downstairs. | After clearing Shift 6 |

## Progression and warehouse life

Spend credits earned from timed shipments on a **scanner** with more reach and bin guidance, a **flashlight** with a stronger beam, or **packing tools** that help fit, seal, and label parcels. Choose **Maya, Rio, Kai, Khem, King, Dana, or JC** and preview outfits and gloves before buying. Switch to third person to see your character’s outfit, badge, and work animations.

Watch warehouse workers pack and ship, pet **Mochi** the dog or **Pip** the cat, or play fetch with Mochi. The billiards station opens **BILMAGIC Cue Lab**. The warehouse also has ambient music, sound effects, moving shadows, and an animated dispatch conveyor.

## Default controls and settings

| Input | Action |
| --- | --- |
| **W A S D**, **Left Shift** | Walk, sprint |
| **Mouse look**, mouse drag, or **arrow keys** | Look around |
| **E** | Interact with an object or station |
| **Q** or number keys | Cycle or select an inventory slot |
| **R**, **G** | Rotate or drop a held item. Look down and interact to recover it. |
| **F**, **M**, **T** | Flashlight, warehouse map, compact ticket |
| **C**, **V**, **P** | Switch camera, toggle fullscreen, pause |

On touchscreens, drag to look and use the on-screen movement, action, inventory, ticket, and map controls. Settings include remappable keys, mouse sensitivity, field of view, graphics quality, 30 or 60 FPS limits, an uncapped option, a fullscreen FPS counter, and separate volume controls. If the warehouse view feels choppy, try **Performance** mode.

## Saves and backups

Career progress, credits, upgrades, wardrobe purchases, personal bests, and supported settings save in your browser. To move them to another device, open **Save data** and choose **Export save**. On the destination browser, open **Save data**, select the JSON backup, review the preview, and choose **Import and reload**. You can also import through Classic Packing.

Pause if you need a break during an order. Refreshing or closing the page clears the active shift, including the ticket, picked items, and time remaining. Your saved career and purchased upgrades are retained.

## Technology

The game uses **HTML, CSS, and vanilla JavaScript**. A custom **Canvas 2D** renderer draws the warehouse from first- and third-person views, and the **Web Audio API** handles in-game audio. Saves use browser **localStorage** with JSON backup and restore. **Vercel** hosts the main game, and **Cloudflare Workers** hosts the separate Cue Lab.

See the [full game and maintainer guide](BILMAGIC-GAME-GUIDE.md) for the walkthrough, equipment details, project files, local setup, and testing instructions.
