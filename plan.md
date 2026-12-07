# Implementation Plan — *Night Shift at the Harbour Lamp*

**Bounty:** `best-point-and-click-game-20261206-2000` (`opens_at: 2026-12-06T20:00:00Z`, `deadline: 2026-12-07T20:00:00Z`)  
**Repository:** `/home/mika/workspace/vivlos/misc/makefun/entry-pointclick`  
**Kit:** `/home/mika/workspace/vivlos/misc/makefun/pc-kit/best-point-and-click-game-20261206-2000-kit`  
**Brief:** `/home/mika/workspace/vivlos/misc/makefun/brief-pointclick-20261207.md`  
**Local toolchain verified:** Node `v24.22.1`, Python `3.12.13` with `playwright` (`chromium-1234` in `~/.cache/ms-playwright`) and `Pillow 12.2.0`.

This plan is written so an execution agent can build, play-test, screenshot, and verify the complete offline point-and-click entry with zero guesswork. **No game code is written yet; execute steps 1–9 in order.**

---

## 1. Judging Criteria (Quoted Verbatim from `RULES.txt`)

From `RULES.txt` lines 35–48 (`## The judge`), word for word:

> You are the judge of make.fun's best point and click game bounty. make.fun runs competitions where people build AI agents and programs, enter them, and are scored, ranked and paid in the open.
>
> Each entry is a point and click game that runs in a desktop web browser from its own files, played with keyboard and mouse. You see each entry in two parts: first, one sheet of the screenshots its maker took of the game, the first large on top and the others small beneath it; then an outline of its source, each file's path and size with its first declarations, not the whole code. The outline is cut at a fixed size: what it leaves out is still part of the game. You will be shown two entries, Entry A and Entry B. Pick the better game.
>
> Rank by these criteria, the most important first.
> 1. A complete point and click game, shown in screenshots of the game itself: a painted scene with a character, three hotspots that look usable, a dialogue line, and an inventory strip with two objects in it. An entry that is not a playable game loses to one that is.
> 2. Fun and depth: puzzles solved from the story rather than by combining everything with everything, an NPC who remembers what you did, and a scene worth re-reading.
> 3. Feel and polish: walking and using that answer at once, a cursor that says what answers back, and pacing that never leaves you waiting.
> 4. Look and originality: backgrounds drawn with a clear focal point, characters who read by silhouette, and an art voice of its own. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
> 5. Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.
>
> When you speak of code, name the file or function; quote no more than a few words of it.
>
> The first criterion on which the two entries differ decides, unless a later one differs by much more.

### What the Judge Actually Sees (`dossier-view/v1`, `RULES.txt` lines 27–30)

Every judge call (`superbot` / `z-ai/glm-5.3-flash`, pairwise A/B in both slot orders, margin `1..5`, no tie) receives **at most 1,536 input tokens per entry**:
1. **One JPEG contact sheet** of all screenshots in lexicographical filename order:
   - Cover (`1-title.jpg`) large on top, fitted inside `768 × 480` px (`768 × 432` for `16:9`).
   - Remaining 3 shots (`2-scene.jpg`, `3-win.jpg`, `4-lose.jpg`) in a row beneath in smaller cells (`~256 × 144` px each); never enlarged.
2. **A short source outline**: the `## Game` block's `Source files` and `Totals` lines, plus each source file's path, byte size, and first top-level declarations (`export`, `function`, `class`, top-level `const`) in `dossier.json` order (`game/index.html`, then `importOrder` depth-first from `./src/main.js`, then remaining source files).

**Design implication:** Both `1-title.jpg` (large cover) and `2-scene.jpg` (thumbnail row) must read unmistakably at contact-sheet scale—strong silhouettes, glowing harbour lamp focal point, unmistakable 3 hotspots, bold 2-line dialogue box, and high-contrast 2-object bottom inventory strip—and every `game/src/*.js` filename and exported function name must state its exact job.

---

## 2. File Manifest: Touch List vs. Byte-Identical Files

### 2.1 Files That MUST Stay Byte-Identical (NEVER Edit)

Verify these SHA-256 digests before and after implementation:

| File | Required SHA-256 | Exact Bytes | Why Immutable |
|---|---|---:|---|
| `vendor/makefun-game.ts` | `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` | 56,282 | Sealed gate runs its own identical copy for `dossier_matches`. |
| `serve.ts` | `f792cf3350c9b1789b2e576584b6db14000d20ab00cf05569fb4fe474b45522f` | 2,612 | Brief requires keeping starter static server untouched. |
| `LICENSE` | `babfa6d8ce941605e507993e42790165d6c98c48365eedbdcdd5350ed6e0ed55` | 1,095 | OSI-approved MIT license checked by `license_osi`. |
| `shots.json` | `098680a89ee08177f430ae09811dacd93085f1bf374c9bfc60f47e610a4a0cc` | 177 | Brief explicitly lists `shots.json` as unchanged; capture script passes the 4 `?shot=` queries directly. |
| `.makefun/owner.json` | `8b28764e83ddb8737fed772ba870aaafaa44b506e44e362845d7c75db963c3ce` | 56 | Proves wallet ownership for `repo_owner`. |
| `README.md` | `5f5f391729a331e3cd5b49a7a8566fc47ef208489df21b88eb5904dbdc934ed4` | 1,104 | Already contains the 3 required live make.fun badges for `repo_readme`. |
| `.gitignore` | `cdb3767f6dfc37d7a5e34ccf184aa258a4a749f31ad6aa9af19538359a5a8ad0` | 18 | Ignores `node_modules` and `out/`. |

### 2.2 Entrypoint File (`main.ts`)

| Action | File | Exact Change |
|---|---|---|
| **MODIFY** | `main.ts` | Keep all starter copy/dossier logic and `caps` untouched (`text_max_bytes: 163840`, `screenshots: { max: 4, max_bytes: 262144 }`, `game_max_files: 993`, `game_max_bytes: 50331648`, `game_path_max_bytes: 1000`). Add exactly 3–5 authored lines: `const GAME_TITLE = 'Night Shift at the Harbour Lamp';` near the top, and a deterministic completion log after `writeFileSync(join(out, 'dossier.json'), ...)` (`console.log(\`${GAME_TITLE}: wrote dossier.json (${dossierBytes.length} bytes) to ${out}\`);`). **Never write timestamps or randomness to `/output`.** Satisfies `thinking_reproduces` (`>= 1` authored line in `main.ts`). |

### 2.3 Static HTML & Game Source Files (`game/` and `game/src/`)

All 12 modules under `game/src/` are plain browser ES modules (zero external libraries, zero network calls, zero build step, zero `eval`/`new Function`/`document.cookie`).

| Action | File | Single Clear Job | Key Exported Declarations (Visible in Judge Outline) |
|---|---|---|---|
| **MODIFY** | `game/index.html` | Offline HTML shell, `#game` canvas, `#status` live region, single `<script type="module" src="./src/main.js">` | `<title>Night Shift at the Harbour Lamp</title>`, `#game`, `#status` |
| **REWRITE** | `game/src/config.js` | Tuning constants, 1280×720 geometry, deep-indigo/amber/wet-slate palette, walk track & bar layout | `GAME_TITLE`, `FIELD`, `STEP`, `PALETTE`, `FONT_SERIF`, `FONT_UI`, `WALK_FLOOR`, `DIALOGUE_BOX`, `INVENTORY_BAR`, `TARGET_TIDE_HOUR` |
| **REWRITE** | `game/src/random.js` | Deterministic mulberry32 PRNG and seeded rain/buoy particle helpers | `createRandom`, `buildRainDrops`, `buildDustMotes` |
| **NEW** | `game/src/puzzle.js` | Story-driven tide/key/lamp puzzle chain, win & dismissal rules (zero brute-force moon-logic) | `createPuzzleState`, `readLogbookClue`, `inspectPortholeClue`, `readTideChart`, `unlockLampCabinet`, `setLampHour`, `solveLamp`, `triggerDismissal` |
| **NEW** | `game/src/dialogue.js` | Dialogue state, choice buttons, Keeper Vesper's persistent memory (`unasked`/`honest`/`lied`/`confessed`), and dialogue box drawing | `createDialogue`, `sayLine`, `rememberChoice`, `getKeeperMemory`, `openKeeperDialogue`, `chooseOption`, `advanceDialogue`, `hitTestChoices`, `drawDialogueBox` |
| **NEW** | `game/src/inventory.js` | Bottom 2-object inventory strip (`Brass Key` and `Folded Tide Chart`), selection/inspection, procedural item icons, status ledger & restart button | `INVENTORY_ITEMS`, `createInventory`, `addInventoryItem`, `selectInventoryItem`, `inspectInventoryItem`, `hitTestInventory`, `hitTestRestartButton`, `drawInventoryStrip` |
| **NEW** | `game/src/hotspots.js` | 3 compact non-overlapping room hotspots (`lamp`, `logbook`, `porthole`) + clickable NPC (`vesper`), hit testing, hover halos/labels, contextual custom cursor | `HOTSPOTS`, `hitTest`, `getCursorLabel`, `drawHotspotHints`, `drawCursor` |
| **NEW** | `game/src/scene.js` | Hand-painted 2D canvas harbour lamp room at 2 a.m., rain-lashed porthole & 3-blink shoal buoy, glowing Fresnel lamp focal point, Vesper & apprentice silhouettes | `paintHarbour`, `paintRainAndSea`, `paintLampTower`, `paintLogbookDesk`, `paintPorthole`, `drawKeeper`, `drawApprentice`, `drawLampBeam` |
| **NEW** | `game/src/screens.js` | Atmospheric Title, Win, and Lose overlays painted over the live room with hand-lettered styling and visible restart hints | `SCREEN_TITLE`, `SCREEN_SCENE`, `SCREEN_WIN`, `SCREEN_LOSE`, `drawTitleScreen`, `drawWinScreen`, `drawLoseScreen`, `drawRestartHint` |
| **NEW** | `game/src/audio.js` | Zero-asset procedural WebAudio soundscape (rain hush, footsteps, brass latch click, paper rustle, shoal bell, win/lose stingers); safe no-op when unmuted/headless | `createAudio`, `playFootstep`, `playBrassClick`, `playPaperRustle`, `playBellChime`, `playWinChord`, `playLoseThud` |
| **REWRITE** | `game/src/input.js` | Logical 1280×720 pointer tracking, left/right click queue, keyboard controls (`Enter`/`Space`, `1`–`4`, `R`, `Tab`, `Escape`) | `createInput` |
| **REWRITE** | `game/src/render.js` | DPR-aware 1280×720 master frame compositor invoking `scene`, `hotspots`, `dialogue`, `inventory`, and `screens` in exact layer order | `createRenderer` |
| **REWRITE** | `game/src/shots.js` | Honest `?shot=title\|scene\|win\|lose&seed=<int>&t=<sec>` staging driver calling real controller methods (plus legacy aliases `start`/`play`/`end`) | `stageShot` |
| **REWRITE** | `game/src/main.js` | Game controller, fixed-step walk/rain loop, click-to-walk & immediate action dispatch, `?shot=` harness hook (`window.__shotReady`), `#status` aria announcements | `createGameController` (bootstrapped at module bottom) |
| **DELETE** | `game/src/world.js` | **MUST BE DELETED.** Starter Block Dodger simulation; leaving it causes `buildDossier` to include Block Dodger code in `dossier.json` and the judge outline. | *(deleted)* |

### 2.4 Screenshots (`screenshots/`)

| Action | File | Must Show |
|---|---|---|
| **DELETE** | `screenshots/.gitkeep` | Remove once the 4 real JPEGs are written so `screenshots/` holds strictly 4 files. |
| **NEW** | `screenshots/1-title.jpg` | **Cover (large on top of contact sheet):** Live painted 2 a.m. harbour lamp room + glowing lamp + Vesper silhouette visible behind crisp framed title `"Night Shift at the Harbour Lamp"`, one-line hook, `"Click to begin  •  Press Enter"`, and `"Press R to restart anytime"`. |
| **NEW** | `screenshots/2-scene.jpg` | **Gameplay showcase:** Painted lamp room, Keeper Vesper + relief apprentice silhouettes, **all 3 hotspots** (`Lamp Mechanism`, `Watch Logbook`, `Storm Porthole`) visibly usable with glowing brass outlines/tags and active hover label + custom cursor on `Lamp Mechanism`, a crisp 2-line **dialogue line** from Vesper in the dialogue box referencing your choice, and the bottom **inventory strip with exactly 2 objects** (`Brass Key` selected + `Tide Chart 03:00`). |
| **NEW** | `screenshots/3-win.jpg` | **Solved / Win screen:** Blazing golden Fresnel beam sweeping the harbour sky, story payoff line referencing Vesper's memory of your honesty, and prominent `"Click or press Enter / R to play again"` restart prompt. |
| **NEW** | `screenshots/4-lose.jpg` | **Fail / Dismissed screen:** Shuttered dark lamp & storm rain, Vesper dismissing you down the wet stairs with dramatic payoff line, and prominent `"Click or press Enter / R to try again"` restart prompt. |

---

## 3. Exact Game Architecture & Puzzle Design (Zero Guesswork Spec)

### 3.1 Logical Coordinate Map (`1280 × 720`)

Every interactive bounding box is compact, non-overlapping, and stays above `y = 500` so nothing collides with the dialogue box (`y = 506..606`) or bottom inventory strip (`y = 616..720`):

| Element | Rect `{ x, y, w, h }` | Walk-To `x` | Visual Anchor |
|---|---|---:|---|
| `logbook` (Hotspot 1) | `{ x: 105, y: 315, w: 225, h: 155 }` | `230` | Timber watch desk, open cream-parchment logbook, brass desk lamp, glinting key clasp |
| `vesper` (NPC Keeper) | `{ x: 350, y: 205, w: 120, h: 265 }` | `460` | Tall silhouette in flared oilskin coat & sou'wester hat, storm lantern in hand, warm amber rim |
| `lamp` (Hotspot 2 — Focal Point) | `{ x: 515, y: 95, w: 255, h: 355 }` | `640` | Brass Fresnel lens housing, glowing sodium-amber core, cabinet keyhole latch, 4-hour brass tide dial |
| `porthole` (Hotspot 3) | `{ x: 940, y: 155, w: 215, h: 215 }` | `990` | Riveted circular brass storm porthole with rain streaks, indigo night sea, and 3-blink shoal buoy |
| Apprentice (Player) | `y = 482` (feet), `x ∈ [170, 1080]` | dynamic | Shorter silhouette in hooded rain cloak + leather satchel; walks at `620 px/s` (immediate arrival feel; triggers immediately if `|dx| <= 120`) |
| Dialogue Box | `{ x: 40, y: 506, w: 1200, h: 100 }` | — | Dark indigo-slate panel (`rgba(10,15,30,0.94)`), `2px` brass border, `23px` serif/hand-lettered lines (max 2 lines) |
| Choice Bar (when active) | `{ x: 140, y: 454, w: 1000, h: 42 }` | — | 2–4 horizontal brass-framed clickable buttons (`[1] ...`, `[2] ...`), keyboard `1`–`4` supported |
| Inventory Strip | `{ x: 0, y: 616, w: 1280, h: 104 }` | — | Slot 1 (`Brass Key`): `{ x: 175, y: 630, w: 245, h: 76 }`; Slot 2 (`Tide Chart`): `{ x: 445, y: 630, w: 245, h: 76 }`; Clue Ledger: `x: 720..1115`; Restart button: `{ x: 1135, y: 640, w: 115, h: 52 }` |

### 3.2 Palette & Visual Voice (No External Fonts or Assets)

- **Deep indigo night sky:** `#0b1022` (zenith) → `#16233d` (horizon)
- **Wet slate masonry & floorboards:** `#1e283b`, `#2a364d`, `#151c2c`
- **Sodium-lamp amber (primary glow & brass highlights):** `#f2ad43`, `#ffd37a`, `#b87624`
- **Warm lantern accent (active hover / buoy / ember):** `#e86a3a`
- **Ink / silhouette black-indigo:** `#090d1a` (Vesper and apprentice read unmistakably by silhouette with `2.5px` amber rim-strokes on their lamp-facing contour)
- **Parchment / dialogue text:** `#f5ead4` (primary), `#c9b896` (secondary)
- **Typography:** Hand-lettered feel using layered Canvas strokes + serif/display system stack (`Georgia, "Palatino Linotype", "Book Antiqua", serif`) with subtle warm drop-shadow and brass rule accents—zero external font URLs.

### 3.3 Story-Driven Puzzle Chain & Vesper Memory

1. **Opening state (`startShift`):** Player holds **1 object** (`Folded Tide Chart`, unread). Vesper greets you at 2:00 a.m. and asks you to verify the logbook & chart before touching the lamp.
2. **Inspect `Watch Logbook` (`logbook`):** Marks `logbookRead = true`, reveals `"Dec 7 — Spring Shoal Tide turns at Third Bell. Verify on Tide Chart."`, and adds **`Brass Key`** from the leather clasp to inventory (**inventory updates `1 → 2` objects**).
3. **Inspect `Folded Tide Chart` (click Slot 2 in inventory):** Marks `tideChartRead = true`, updates Slot 2 badge to **`03:00`**, and displays `"Shoal Table: Third Bell = 03:00 sharp. Wrong hour blinds the packet steamer."` Clicking Slot 2 again selects/deselects it.
4. **Inspect `Storm Porthole` (`porthole`):** Marks `portholeChecked = true`, counts **3 amber buoy flashes** through the rain confirming `03:00` high water.
5. **Speak with `Keeper Vesper` (`vesper`) — Persistent Memory Branch:**
   - First conversation (`keeperMemory === 'unasked'`): Vesper asks if you checked the log & chart.
     - **`[1]` Honest answer** → `rememberChoice('honest')`. Vesper remembers your honesty (`"Good watchman—unlock the brass catch with the key, then dial 03:00."`).
     - **`[2]` Lie / Bluff** (`"Of course—it's 01:00, let me light it."`) → `rememberChoice('lied')`. Vesper catches the bluff and remembers it in every later line!
   - Second conversation if `keeperMemory === 'lied'`: Vesper confronts you with your earlier lie and offers:
     - **`[1]` Confess** → `rememberChoice('confessed')`. Vesper grudgingly permits you to finish the watch.
     - **`[2]` Defy Vesper** → `triggerDismissal('insolence')` → **`SCREEN_LOSE`**.
6. **Operate `Lamp Mechanism` (`lamp`):**
   - While locked (`!cabinetUnlocked`): clicking with **`Brass Key`** selected calls `unlockLampCabinet()` (plays brass click, opens housing, marks key `"Used"`, reveals 4-hour brass dial). Clicking without key selected gives an immediate in-story nudge.
   - Once unlocked (`cabinetUnlocked`): if `keeperMemory === 'lied'`, Vesper stops your hand (`mistakes += 1`; on 2nd refusal → **`SCREEN_LOSE`**). Otherwise the 4 dial choices appear (`[1] 01:00`, `[2] 02:00`, `[3] 03:00`, `[4] 04:00`):
     - Choosing **`03:00`** calls `solveLamp()` → golden Fresnel beacon lights up the harbour → **`SCREEN_WIN`** (payoff line differs for `'honest'` vs `'confessed'`).
     - Choosing a wrong hour increments `mistakes`; on `mistakes >= 2`, calls `triggerDismissal('wrong-tide')` → **`SCREEN_LOSE`**.
7. **Restart (`R` key, Restart button in inventory strip, or click/Enter on Win/Lose):** Resets puzzle, dialogue, keeper memory, inventory, and apprentice position cleanly.

### 3.4 Honest Dev Hook (`?shot=title|scene|win|lose&seed=<int>&t=<seconds>`)

`game/src/shots.js` exports `stageShot(name, controller, tSeconds)` and **only drives real `controller` methods** (never fakes draw buffers or renders debug badges):
- `title` (alias `start`): `controller.reset()`, advances ambient animation by `t ?? 2.4` s, stays on `SCREEN_TITLE`.
- `scene` (alias `play`): runs `controller.startShift()`, `controller.interactHotspot('logbook', true)` (picks up `Brass Key` → 2 items in inventory), `controller.clickInventorySlot('tide-chart')` (unfolds `03:00`), `controller.interactHotspot('porthole', true)`, `controller.interactHotspot('vesper', true)`, `controller.pickChoice(0)` (`honest` memory line in dialogue box!), `controller.selectInventory('brass-key')`, `controller.setHover('lamp')`, steps `t ?? 3.2` s. Result: live painted room, Vesper + apprentice, all 3 hotspots visibly usable + hover glow/label/custom cursor on `Lamp Mechanism`, crisp Vesper dialogue line, and bottom inventory strip showing **exact 2 objects** (`Brass Key` selected + `Tide Chart 03:00`).
- `win` (alias `end`): executes the `scene` actions, then `controller.interactHotspot('lamp', true)` (unlocks cabinet with `Brass Key`), `controller.interactHotspot('lamp', true)` (opens dial), `controller.pickChoice(2)` (`03:00` → `SCREEN_WIN`), steps `t ?? 2.0` s.
- `lose`: executes `controller.startShift()`, `controller.interactHotspot('logbook', true)`, `controller.interactHotspot('vesper', true)`, `controller.pickChoice(1)` (`lied`), `controller.interactHotspot('vesper', true)`, `controller.pickChoice(1)` (defy → `SCREEN_LOSE`), steps `t ?? 2.0` s.

In `game/src/main.js`, `runShot` paints immediately once, schedules one `requestAnimationFrame` + a `60ms` `setTimeout` safety backup so `window.__shotReady = true` is guaranteed even if headless rAF throttles.

---

## 4. Ordered Execution Steps (Run Sequentially Without Guessing)

> **Transcript-gate rule for the executing agent:**
> - Narrate 1–2 sentences of plain assistant text in **every step turn** (never run tool-only turns) so `thinking_turns >= 5` is comfortably met (target `>= 8` narrated turns).
> - Never copy code from outside the repository or run external downloads/generators (`thinking_reproduces >= 30%`, `thinking_own_work`).
> - Execute **Step 6 (Polish & Revision Pass)** as targeted edits in a separate turn after play-testing & inspecting screenshots so `thinking_revised >= 2` is guaranteed.

### Step 1 — Clean Starter Remnant & Create Foundation Modules (Turn 1)
1. Delete starter `game/src/world.js`:
   ```bash
   rm -f game/src/world.js
   ```
2. Update `game/index.html` (`<title>Night Shift at the Harbour Lamp</title>`, dark indigo `#0b1022` body, `#game` canvas with descriptive `aria-label`, `#status` aria-live region, single `<script type="module" src="./src/main.js"></script>`).
3. Rewrite `game/src/config.js` and `game/src/random.js` with exact constants, palette, layout rects (Section 3.1–3.2), and seeded mulberry32 rain/mote generators.
4. Narrate completion of Step 1.

### Step 2 — Build Core Game Logic Modules (Turn 2)
1. Write `game/src/puzzle.js` (story puzzle state machine, `createPuzzleState`, `readLogbookClue`, `inspectPortholeClue`, `readTideChart`, `unlockLampCabinet`, `setLampHour`, `solveLamp`, `triggerDismissal`).
2. Write `game/src/dialogue.js` (dialogue queue, choice bar hit-testing/rendering, Keeper Vesper memory state `rememberChoice`/`getKeeperMemory`, distinct honest/lied/confessed dialogue lines, crisp `23px` 2-line dialogue box).
3. Write `game/src/inventory.js` (2-slot bottom strip for `Brass Key` and `Folded Tide Chart`, procedural canvas icons, selection glow, clue ledger, and clickable `Restart [R]` button).
4. Write `game/src/hotspots.js` (compact `HOTSPOTS` for `lamp`, `logbook`, `porthole`, plus `vesper`; `hitTest`, contextual `getCursorLabel`, subtle diegetic brass glow halos & hover tags on all 3 hotspots, custom drawn pointer cursor).
5. Narrate completion of Step 2.

### Step 3 — Build Visuals, Screens, Audio & Controller (Turn 3)
1. Write `game/src/scene.js` (hand-painted 2 a.m. harbour lamp room: wet-slate curved wall, timber deck puddles, rain streaks, glowing Fresnel lamp tower + rotating brass dial + beam, leather logbook watch desk with desk lamp, circular riveted porthole with indigo sea & 3-blink shoal buoy, Vesper silhouette in oilskin coat & sou'wester hat, walking relief apprentice silhouette).
2. Write `game/src/screens.js` (Title, Win, and Lose screens rendered over the live scene with hand-lettered styling, story payoff lines, and clear restart instructions).
3. Write `game/src/audio.js` (zero-file procedural WebAudio synthesizer, lazy-initialized on first user gesture, wrapped in `try/catch`, silent in `?shot=` mode).
4. Rewrite `game/src/input.js`, `game/src/render.js`, `game/src/shots.js`, and `game/src/main.js` (imports ordered so `dossier.json` shows `main.js` followed by `config`, `random`, `puzzle`, `dialogue`, `inventory`, `hotspots`, `scene`, `screens`, `audio`, `input`, `render`, `shots`).
5. Narrate completion of Step 3.

### Step 4 — Author `main.ts` Lines & Run Static Syntax Check (Turn 4)
1. Make a minimal, targeted edit to `main.ts` adding `const GAME_TITLE = 'Night Shift at the Harbour Lamp';` and a deterministic `console.log(...)` after `writeFileSync(join(out, 'dossier.json'), ...)`. Do **not** alter `caps`, `cpSync`, or `dossierRefusals`.
2. Run Node ESM syntax check on every `game/src/*.js` file:
   ```bash
   for f in game/src/*.js; do node --check "$f" || exit 1; done
   ```
3. Narrate completion of Step 4.

### Step 5 — Capture 4 Screenshots & Run Headless Chrome Playthrough Test (Turn 5)
1. Remove `screenshots/.gitkeep` (`rm -f screenshots/.gitkeep`).
2. Start `node serve.ts --port 8765`, run an inline Python Playwright script (do **not** save any helper `.py` file inside the repo!) that:
   - Loads `?shot=title&seed=1`, `?shot=scene&seed=1`, `?shot=win&seed=1`, `?shot=lose&seed=1` at viewport `1280×720` (`device_scale_factor=1`).
   - Waits for `window.__shotReady === true`, asserts **zero console errors**, **zero `pageerror`s**, and **zero non-localhost network requests**.
   - Captures PNG buffers and encodes via Pillow to JPEG (`quality=90`, stepping down to `86`/`82` if `> 245,000` bytes, `optimize=True`) into `screenshots/1-title.jpg`, `screenshots/2-scene.jpg`, `screenshots/3-win.jpg`, `screenshots/4-lose.jpg`.
   - Opens `http://127.0.0.1:8765/` (interactive mode, no `?shot=`) and verifies end-to-end:
     1. Title → click/Enter enters scene.
     2. Hover each of the 3 hotspots (`logbook`, `lamp`, `porthole`) responds immediately.
     3. Click `logbook` → dialogue advances & inventory updates (`1 → 2` items, `Brass Key` added).
     4. Click `Tide Chart` slot → unfolds & updates badge to `03:00`.
     5. Click `porthole` → buoy clue dialogue updates.
     6. Click `vesper` → choose Honest `[1]` → memory recorded.
     7. Select `Brass Key`, click `lamp` → cabinet unlocks → pick `03:00` → reaches **Win** screen (`#status` confirms win).
     8. Press `R` → restarts cleanly to title/scene.
     9. Start again → click `vesper` → choose Lie `[2]` → verify Vesper's dialogue reflects the lie → click `vesper` again → choose Defy `[2]` → reaches **Lose** screen → click restart → resets cleanly.
3. Stop the background `serve.ts` server cleanly.
4. Visually inspect all 4 JPEGs in `screenshots/` using `read_file` to verify art quality, silhouette contrast, focal point, 3 unmistakable hotspots, 2-object inventory strip, legible dialogue, and zero debug artifacts.
5. Narrate findings from Step 5.

### Step 6 — Targeted Polish & Revision Pass (Turn 6 — Required for `thinking_revised`)
1. Based on the visual inspection of `1-title.jpg`..`4-lose.jpg` (especially mentally checking `768×432` cover and `256×144` thumbnail legibility), perform targeted `edit_file` refinements to at least two game files (e.g., boost lamp glow contrast, hotspot highlight clarity, silhouette rim-light, or dialogue typography sizing in `game/src/scene.js`, `game/src/hotspots.js`, and/or `game/src/dialogue.js`).
2. Re-run the Playwright screenshot capture + interactive playthrough check to regenerate `screenshots/1-title.jpg`..`4-lose.jpg` from the revised code, and visually re-inspect the updated shots.
3. Narrate the exact visual improvements made in Step 6.

### Step 7 — Build Dossier Twice, Verify Determinism & All 5 Scorer Gate Rows (Turn 7)
1. Run the full Definition-of-Done verification suite in Section 5 (immutable SHA-256s, screenshot dimensions/sizes/uniqueness, double-run `main.ts` determinism diff, dossier structure/byte caps, local scorer gate check for all 5 rows, zero Block Dodger remnants).
2. Remove temporary `out2/` (`rm -rf out2`) so the working tree stays clean (keep `out/` gitignored).
3. Narrate verification results from Step 7.

### Step 8 — Commit & Run Official `makefun.mjs check` (Turn 8)
1. Verify `git status` shows ONLY the intended files (`main.ts`, `game/index.html`, `game/src/*`, `screenshots/1-title.jpg`..`4-lose.jpg`, plus existing `plan.md` — zero stray scripts, zero `out2/`, zero `.png` files).
2. Commit changes to git.
3. Run `node /home/mika/workspace/vivlos/misc/makefun/pc-kit/best-point-and-click-game-20261206-2000-kit/cli/makefun.mjs check --kit /home/mika/workspace/vivlos/misc/makefun/pc-kit/best-point-and-click-game-20261206-2000-kit --repo . --transcripts /dev/null` and confirm exact gate rows (Section 5.5).
4. Narrate final summary with all measured numbers.

---

## 5. Definition of Done — Exact Verification Commands & Required Numbers

Every command below runs from `/home/mika/workspace/vivlos/misc/makefun/entry-pointclick` and MUST pass with the exact numbers stated.

### 5.1 Immutable File Integrity (Exact SHA-256 Match)

```bash
sha256sum -c <<'EOF'
dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129  vendor/makefun-game.ts
f792cf3350c9b1789b2e576584b6db14000d20ab00cf05569fb4fe474b45522f  serve.ts
babfa6d8ce941605e507993e42790165d6c98c48365eedbdcdd5350ed6e0ed55  LICENSE
098680a89ee08177f430ae09811dacd93085f1bf374c9bfc60f47e610a4a0cc  shots.json
8b28764e83ddb8737fed772ba870aaafaa44b506e44e362845d7c75db963c3ce  .makefun/owner.json
5f5f391729a331e3cd5b49a7a8566fc47ef208489df21b88eb5904dbdc934ed4  README.md
cdb3767f6dfc37d7a5e34ccf184aa258a4a749f31ad6aa9af19538359a5a8ad0  .gitignore
EOF
```
**Required result:** All 7 lines print `: OK`, exit code `0`.

### 5.2 Screenshot Count, Naming, Format, Dimensions, Size & Uniqueness

```bash
python3 - <<'PY'
import hashlib, os, re
from PIL import Image

expected = ['1-title.jpg', '2-scene.jpg', '3-win.jpg', '4-lose.jpg']
files = sorted(f for f in os.listdir('screenshots') if not f.startswith('.'))
assert files == expected, f"Expected {expected}, got {files}"

starter_hashes = {
    '530463c1f71b5fe4c7097b8d846b2ca854543acc2603964601d1f3dcda589627',
    'a72476770b7dcd87fda8c38661c9df0299a567ba0a614cdefbbe6fd2b9f814f7',
    'afda96e3950ceaf1c60856f3a52891973f503423e597f62eaf642232ac432e5f',
}
seen = set()
for name in files:
    assert re.fullmatch(r'[A-Za-z0-9_][A-Za-z0-9._-]{0,127}', name), f"Bad name: {name}"
    path = os.path.join('screenshots', name)
    raw = open(path, 'rb').read()
    size = len(raw)
    assert raw[:3] == b'\xff\xd8\xff', f"{name} is not JPEG"
    assert 10_000 <= size <= 262_144, f"{name} size {size} out of [10000, 262144]"
    digest = hashlib.sha256(raw).hexdigest()
    assert digest not in starter_hashes, f"{name} matches starter screenshot"
    assert digest not in seen, f"{name} duplicates another screenshot"
    seen.add(digest)
    with Image.open(path) as im:
        im.verify()
    with Image.open(path) as im:
        w, h = im.size
        assert (w, h) == (1280, 720), f"{name} dimensions {(w, h)} != (1280, 720)"
        assert max(w, h) <= 1280 and min(w, h) >= 480
    print(f"OK {name}: {w}x{h}, {size} bytes ({size/1024:.1f} KiB), sha256={digest[:12]}")
PY
```
**Required numbers:**
- Count: **exactly 4** images (`3 <= count <= 4` gate bound).
- Names: `1-title.jpg`, `2-scene.jpg`, `3-win.jpg`, `4-lose.jpg` (cover = `1-title.jpg`).
- Dimensions: **exactly `1280 × 720`** each (gate: long side `<= 1280`, short side `>= 480`).
- Bytes: **each `<= 262,144` bytes (`256 KiB`)** and `>= 10,000` bytes.
- Distinctness: 4 unique SHA-256 digests, 0 matches to starter screenshots.

### 5.3 ES Module Syntax (`js_parses`), Static References (`references`), & Zero Forbidden APIs

```bash
for f in game/src/*.js; do node --check "$f" || exit 1; done
test ! -e game/src/world.js
! grep -rnE "https?://|['\"\`]//[A-Za-z0-9]|eval\(|new Function|document\.cookie|Block Dodger|KIND_BLOCK" game/
```
**Required numbers:**
- Exit code `0` for all 12 files in `game/src/*.js` (`js_parses` passes).
- `game/src/world.js` does not exist.
- `0` matches for network/protocol-relative URLs, `eval(`, `new Function`, `document.cookie`, or leftover Block Dodger strings.

### 5.4 Dossier Build, Double-Run Determinism & Local 5-Row Scorer Gate Verification

```bash
rm -rf out out2 && mkdir -p out out2
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -rq out out2
node --input-type=module - <<'JS'
import { readFileSync } from 'node:fs';
import { buildDossier, htmlFacts, importMapOf, readGameTree, resolveGamePath, sourceImports } from './vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Row 1: game_files
const tree = readGameTree('out/game', caps);
if (tree.count > 993) throw new Error(`game_files count ${tree.count} > 993`);
if (tree.totalBytes > 50331648) throw new Error(`game_files bytes ${tree.totalBytes} > 48 MiB`);
for (const f of tree.files) {
  if (Buffer.byteLength(f.path, 'utf8') > 240) throw new Error(`path > 240B hosting cap: ${f.path}`);
}
const indexEntry = tree.files.find((f) => f.path === 'index.html');
if (!indexEntry || indexEntry.bytes > 1048576) throw new Error('index.html missing or > 1 MiB');

// Row 2: references (static check)
const html = readFileSync('out/game/index.html', 'utf8');
const facts = htmlFacts(html);
const mapRead = importMapOf(facts);
if (mapRead.error) throw new Error(mapRead.error);
const fileSet = new Set(tree.files.map((f) => f.path));
const checkRef = (ref, from) => {
  if (ref.startsWith('data:')) return;
  const resolved = resolveGamePath(ref, from);
  if (!resolved || !fileSet.has(resolved)) throw new Error(`Broken or external ref "${ref}" from ${from}`);
};
for (const s of facts.scripts) if (s.src !== null) checkRef(s.src, 'index.html');
for (const l of facts.links) checkRef(l.href, 'index.html');
for (const r of facts.resources) checkRef(r.src, 'index.html');
for (const f of tree.files.filter((x) => x.path.endsWith('.js') || x.path.endsWith('.mjs'))) {
  const src = readFileSync(`out/game/${f.path}`, 'utf8');
  for (const spec of sourceImports(src)) checkRef(spec, f.path);
}

// Row 4: dossier_matches
const written = new Uint8Array(readFileSync('out/dossier.json'));
const rebuilt = buildDossier('out', caps);
if (written.length > 1572864) throw new Error(`dossier.json ${written.length} > 1.5 MiB`);
if (Buffer.compare(written, rebuilt) !== 0) throw new Error('dossier.json != buildDossier()');

const doc = JSON.parse(Buffer.from(written).toString('utf8'));
if (doc.schema !== 'makefun/dossier/v1') throw new Error(`Bad schema ${doc.schema}`);
if (doc.cover !== 0) throw new Error(`Bad cover ${doc.cover}`);
if (doc.images.length !== 4) throw new Error(`Expected 4 images, got ${doc.images.length}`);
if (doc.images[0].name !== '1-title.jpg') throw new Error(`Cover is ${doc.images[0].name}`);
const textBytes = Buffer.byteLength(doc.text, 'utf8');
if (textBytes > 163840) throw new Error(`dossier text ${textBytes} > 163840`);
if (doc.text.includes('[Cut at ')) throw new Error('Source text was truncated in dossier');
if (doc.text.includes('world.js') || doc.text.includes('Block Dodger')) throw new Error('Starter Block Dodger leaked into dossier');

console.log(`PASS game_files: ${tree.count} entries, ${tree.totalBytes} bytes`);
console.log(`PASS references: all HTML and ES module imports resolve inside game/`);
console.log(`PASS screenshots: ${doc.images.map((i) => i.name).join(', ')}`);
console.log(`PASS dossier_matches: ${written.length} bytes, text=${textBytes} bytes, cover=${doc.images[0].name}`);
JS
rm -rf out2
```
**Required numbers:**
- `MAKEFUN_OUTPUT_DIR=out node main.ts` exits `0` in `< 10s` (typically `< 1s`).
- `diff -rq out out2` exits `0` with empty output (byte-identical double run).
- `out/dossier.json`: `<= 1,572,864` bytes (`1.5 MiB`), `schema: "makefun/dossier/v1"`, `cover: 0`, `images.length: 4`, `images[0].name: "1-title.jpg"`, `text` UTF-8 bytes `<= 163,840`, zero truncation (`[Cut at ` absent).
- `out/game/`: `<= 993` entries (expected `14`: `index.html`, `src/`, 12 `.js` modules), `<= 50,331,648` bytes (expected `< 100 KiB`), `index.html <= 1,048,576` bytes, all paths `<= 240` bytes.
- All 5 scorer gate rows pass: `game_files`, `references`, `screenshots`, `dossier_matches`, `js_parses`.

### 5.5 Official Kit Pre-Submit Gate (`makefun.mjs check`)

```bash
node /home/mika/workspace/vivlos/misc/makefun/pc-kit/best-point-and-click-game-20261206-2000-kit/cli/makefun.mjs check \
  --kit /home/mika/workspace/vivlos/misc/makefun/pc-kit/best-point-and-click-game-20261206-2000-kit \
  --repo . --transcripts /dev/null
```
**Required gate rows before transcript bundling (`--transcripts /dev/null`):**
- **`pass` (4):** `competition_open`, `snapshot`, `license_osi`, `entrypoint`
- **`skip` (3):** `prerequisites`, `strategy_note`, `committed_secret`
- **`FAIL` (1 expected only for `/dev/null`):** `transcripts_present` — **0 other FAIL rows permitted.**
- **`at submission` (5):** `repo_public`, `repo_owner`, `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot`

**Required gate rows after transcript bundling (`--transcripts transcripts.tar.gz`, when submitting):**
- **0 FAIL rows** across all checks, including:
  - `transcripts_present`: PASS
  - `transcripts_recorded`: PASS
  - `thinking_wellformed`: PASS (`max_step_back_sec <= 60`)
  - `thinking_in_window`: PASS (all timestamps between `2026-12-06T20:00:00Z` and receipt `±60s`)
  - `thinking_reproduces`: PASS (`>= 30%` authored lines, `<= 40%` unwritten text lines, `>= 1` authored line in `main.ts`)
  - `thinking_turns`: PASS (`>= 5` assistant turns carrying text or thinking)
  - `thinking_revised`: PASS (`>= 2` assistant writes/edits on at least one shipped file)
  - `transcripts_run_record`: PASS
  - `thinking_own_work`: PASS

### 5.6 Headless Chrome Interactive Playthrough Verification

Run against `node serve.ts --port 8765` via inline Python Playwright (no script committed to repo) and confirm all 6 assertions pass with `0` console errors, `0` uncaught `pageerror`s, and `0` external network requests:
1. All 4 `?shot=title|scene|win|lose&seed=1` URLs set `window.__shotReady === true` within `5s`.
2. Hovering `logbook`, `lamp`, and `porthole` updates interactive state/cursor immediately.
3. Clicking `logbook` advances dialogue and adds `Brass Key` to inventory (`1 → 2` objects); clicking `Tide Chart` updates its badge to `03:00`.
4. Honest path + `Brass Key` on `lamp` + `03:00` dial reaches **Win** screen.
5. Restart (`R` key or Restart button) cleanly resets to fresh state.
6. Lie branch (`vesper` → Lie → verify changed memory dialogue → Defy) reaches **Lose** screen, and restart works from Lose as well.

---

## 6. Failure Risks & Concrete Fallbacks

| # | Risk | Detection Signal | Concrete Fallback |
|---|---|---|---|
| 1 | **Screenshot exceeds 256 KiB (`262,144` B)** | `buildDossier` throws `DossierError` (`screenshots.max_bytes`) or check 5.2 fails. | Re-encode from Playwright PNG buffer via Pillow JPEG with `optimize=True, subsampling=2` stepping quality `90 → 86 → 82 → 76` until `<= 240,000` B. Never save PNG if over cap. |
| 2 | **Poor legibility at contact-sheet size (`768×432` cover / `~256×144` bottom row)** | Visual inspection shows tiny text, faint hotspots, or cramped UI. | Increase dialogue text to `>= 23px`, inventory labels to `>= 17px`, thicken brass hotspot halos (`3px` outer glow + name tags), limit dialogue to `<= 2` short lines, and render a local temporary contact sheet in `/tmp/contact-preview.jpg` (`768px` wide) to inspect visually before committing. |
| 3 | **Whole-canvas or overlapping hotspot reads like a slideshow** | Hovering empty wall triggers an action or two hotspot rects intersect. | Enforce compact non-overlapping rects from Section 3.1 (`lamp` `255×355`, `logbook` `225×155`, `porthole` `215×215`, `vesper` `120×265`), and assert zero overlap in the Playwright test. |
| 4 | **Debug text or stray markers in screenshots** | Any string like `shot=`, `seed=`, `FPS`, `DEBUG`, or raw hit-rect wireframes visible in `1-title.jpg`..`4-lose.jpg`. | Never render dev/debug overlays on canvas; if any stray artifact appears during visual review, remove it from `render.js`/`shots.js` and re-capture all 4 screenshots. |
| 5 | **Accidental edit to immutable starter file or `dossier_matches` mismatch** | `sha256sum -c` (Section 5.1) or `dossier_matches` check fails. | Restore exact file from `/home/mika/workspace/vivlos/misc/makefun/pc-kit/best-point-and-click-game-20261206-2000-kit/starter/<file>`, re-verify SHA-256, and re-run `MAKEFUN_OUTPUT_DIR=out node main.ts`. |
| 6 | **Starter `game/src/world.js` (Block Dodger) leaks into dossier/outline** | Check 5.4 detects `world.js` or `Block Dodger` in `out/dossier.json`. | Delete `game/src/world.js` (`rm -f game/src/world.js`) and remove any unused starter files under `game/src/`; rebuild `out/dossier.json`. |
| 7 | **Non-deterministic `main.ts` output or flaky `?shot=` frame** | `diff -rq out out2` non-empty, or consecutive captures differ. | Keep `main.ts` free of timestamps/randomness; seed all rain/motes/buoy animations solely from `createRandom(seed)` and fixed `t`; never call `Math.random()` or `performance.now()` inside `?shot=` mode. |
| 8 | **Headless Chromium stalls `requestAnimationFrame` on `?shot=`** | Playwright times out waiting for `window.__shotReady === true`. | Launch Chromium with `--no-sandbox`; in `game/src/main.js`, draw frame 1 synchronously after `renderer.resize()`, schedule frame 2 via `requestAnimationFrame`, and set a `60ms` `setTimeout` fallback that draws frame 2 and sets `window.__shotReady = true`. |
| 9 | **Network request, CSP violation, or `AudioContext` crash in headless/hosted mode** | Playwright logs non-localhost request or console error; `makefun.gg` CSP blocks script. | Keep zero external URLs/fonts/CDNs, zero `eval`/`new Function`/`document.cookie`; guard all WebAudio calls in `try/catch` and initialize `AudioContext` only on user gesture (never in `?shot=` mode). |
| 10 | **Transcript gate failure (`thinking_turns < 5`, `thinking_revised < 2`, `thinking_reproduces`, or `plan.md` unwritten lines)** | `makefun.mjs check --transcripts transcripts.tar.gz` fails a transcript row. | Narrate every step in plain text across `>= 8` turns; execute Step 6 as real targeted edits in a separate turn; author `GAME_TITLE` + log line in `main.ts`; never commit scratch helper scripts. If a separate agent executes this plan, bundle this planning session as a parent chat (`--parent-session`) per `RULES.txt` `transcripts_run_record`, or verify `thinking_reproduces` passes with `makefun.mjs check` before pushing (if `plan.md` ever depresses unwritten-line share in a standalone session, keep `plan.md` out of the final submission commit only with explicit user approval). |
| 11 | **Mechanic too subtle to read when shrunk** | Visual review shows dial/clue detail is unreadable at `256×144`. | Cut minor visual clutter rather than adding explanatory text; make the lamp glow, 3 hotspot silhouettes/halos, dialogue box, and 2 big inventory icons dominate the frame. |
