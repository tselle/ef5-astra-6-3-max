# Emberfall · The Emberwild Saga

Emberfall is an unofficial, non-commercial fantasy role-playing fan project. It has no affiliation with or endorsement from a tabletop publisher or a licensed computer game.

Open **index.html** in a recent browser. Keep the `js` and `css` folders beside it. Everything runs locally, including the drawings and the adventure generator. To serve the folder on your LAN, run `python3 -m http.server 8000` in it. Browser storage is separate for each site and device. Export a journey before moving files, clearing browser data or switching between a file and a server.

## Your first night in Thornwick

1. Choose **New Game** and **The Cellars of Thornwick**. Assemble the company and add the six waiting heroes. The first three conscious members form the front rank. The party shares one purse.
2. From the starting square, walk north seven steps, then sidestep right five times. Face north and step into the Elder’s Longhouse door to take both commissions. Open the Journal to review them.
3. Return five steps west. Follow the main lane north to the brewery stair. In the cellar, look east for a brass key. The king’s room is in the southeast. You can also pick a lock, force it or use a ready Knock.
4. Search before opening suspicious passages. Listen for a thief’s warning near doors. When the party sees an unaware group, attack for a free round or let your thief creep closer. Hiding and striking from behind can multiply damage.
5. Report your work to the elder. You can stay to seek the missing ring, explore the vale through the south gate or carry your company onward. The named saga spans four adventures. The other five tabs each hold ten more adventures.

## Controls

| While exploring | Action |
| --- | --- |
| W / S or ↑ / ↓ | Walk forward or back. Bump a service door or the gate while facing it. |
| A / D or ← / → | Turn left or right |
| Q / E | Sidestep |
| F | Search adjacent squares for ten minutes |
| P, then 1–6 | Toggle the party or open a hero directly by number |
| M / J / B | Map, Journal, Bestiary. Press again to close. |
| R | Choose a camp option. For a bed, visit the inn. |
| Esc | Menu, including save, load, export and campaign travel |
| Tab / Shift+Tab | Move forward or back through a dialog. Esc cancels optional choices. A required encounter waits for your decision. |

In the wilderness, north is up. Use the arrows or WASD and Q/E/Z/C for the four diagonals. A map tap travels one mile toward that point. Enter or Space visits the current site again. Roads are fast, forests slow and rivers require a bridge. The slowest conscious marcher sets the pace. After ten hours the company tires. Look for holy stones where camp is safe.

For touch play, use **Touch Controls** in the menu or the direction-pad button in the top bar. Cycle through right, left, both and off. Hold a direction to repeat. Touch the corner map to enlarge it.

## Tactics and recovery

Lower armor class is better. An attack hits when its modified d20 roll reaches the attacker’s THAC0 minus the target’s armor class. A natural 1 misses and a natural 20 hits. Half attacks grant an extra strike on even rounds. Blunt weapons work well on bones. Bring silver and enchanted weapons before tackling the barrows.

In battle, WASD or the arrows follow the board axes. Click blue squares to walk or a foe to attack. Leaving an enemy’s reach can draw a free attack. Use **Attack** to aim a readied missile weapon. Adjacent enemies prevent shooting.

| Battle key | Action |
| --- | --- |
| C / U | Cast a ready spell or use an item |
| T / L / H | Turn undead, Lay on Hands or Hide |
| B / F | Bandage an adjacent casualty or flee from an edge |
| Q | Start Auto or stop at the next decision |
| Space / Enter | End turn, or confirm while aiming |
| Tab / Shift+Tab | Cycle legal targets while aiming |
| Esc / right click | Cancel aim without spending a copy or charge |
| + / − / 0 | Zoom in, zoom out or fit the board |

Drag the board to pan. The speed button cycles Normal, Fast and Instant. A touch previews an aimed action. Tap the same square again or press Confirm. Fireballs can hit friends. Taking damage earlier in a round interrupts memorized casting. Auto relies on weapons. Take control to spend spells, use gear or rally a failing line.

A fallen hero can be healed down to −9 HP. At −10 the hero dies. Victory stabilizes surviving casualties at zero. Flight leaves fallen companions behind. A temple can try to raise a dead hero. Failure requires Resurrection.

Use the character sheet to change gear, pass items, manage a pack and choose spells with **+** and **−**. Left and right on a sheet switch heroes without changing their order. A mage can try to learn a new spell from a scroll. Chosen spells become ready after rest. Lay on Hands is a separate daily battle action.

**Rest once** never spends spells. **Rest until healed** spends useful ready healing spells before each attempt. An interrupted camp gives no refresh. An inn costs 1 gp per marcher and heals 3 HP. Field rest takes eight hours and heals 1 HP. A star marks a hero who can train. Training costs 100 gp per current level.

## Keeping and sharing your company

- **Continue** chooses the newest compatible save. Load Game lets you inspect other slots. If a campaign is missing or has changed, you can still bring the heroes into another adventure. The game keeps one autosave and three manual slots. Save before a hard encounter. You cannot save during battle.
- **Campaign** in a safe town keeps your current world, journal, loot and histories. Travel takes fourteen days. Living companions train up to the destination’s starting level if needed.
- **Bring from a slot** on the adventure chooser starts at the selected hub and allows reassembly. Earlier deeds carry forward. Loose ground items, notes and the bestiary stay with the original journey.
- **Export** an individual hero from a sheet or roster, the company from an inn or menu, a campaign from its tab, or a journey from the menu or its save slot. Use Download or Copy text.
- Open **Library** to pick, drop or paste a file and review it before accepting. Import heroes at the title, in assembly or at an inn. Heroes travel with gear and chosen spells. Gold and quest goods stay with their journey. Death persists.
- A campaign adds a tab. Keep both versions to play independent copies. A save includes the imported campaigns it needs. Built-in adventures must match the saved fingerprints. If storage is unavailable, use file exports.

The sample hero and adventure in `tests/aldric.json` and `tests/toll-house.json` are ready for the Library. Appendix A in `PROMPT.md` describes the exchange format.

## Local verification

Run `node tests/check.cjs` from the project folder for content validation, save and exchange tests, placement checks, and game scenarios. Use `node tests/check.cjs --journey` for the shorter playthrough suite. These optional checks use Node’s built-in modules. No test code loads in the game.

The journey tests start with the roster and use the normal movement, interaction and combat handlers. They play through Thornwick, the imported Toll-House and one adventure from each of the five generated bands. The longer suite also checks all four saga endings from prepared positions. The tests use fixed dice and simulated browser storage, DOM and canvas.

For a visual check, open [the layout page](tests/layout.html). Pick a scene to display it at 390 × 844, 568 × 320, 900 × 560 and 1280 × 577. Each frame has a temporary company and its own in-memory saves. Reloading or switching scenes discards those changes.

### Browser checks performed

In macOS Safari, the game opened from disk. The checks covered the title, six-person roster, movement, map input isolation, hero switching, menu focus, touch pad clicks, local saves and reload, travel, the town hall, journal, manual combat, Auto, victory, bestiary, interrupted camp and a completed eight-hour rest. Portrait and short landscape frames were used to check the interface. These were desktop simulations of phone sizes.

The final formation, rendering and portrait sizing changes passed the automated checks. They still need a new visual pass in a browser. Physical touch, static hosting, other browser engines, file transfers between devices, and every attack and spell animation have not been verified.
