[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yugot-coder/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yugot-coder/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Night

A complete, original point-and-click adventure for the make.fun
**best-point-and-click-game-20261206-2000** bounty. One stormy night, one
lighthouse, one keeper — and a lamp that must burn before the storm arrives.

## The story

Bram has kept the light for forty years, and tonight is his last night on the
rock. The storm is an hour off, the lamp is dry as bone, and a little ship is
waiting out on the black water. Help him light the lamp — and send every ship
home.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Click the glowing hotspots; the keyboard works too.

1. **Talk to Bram, the keeper** — he tells you what the night needs.
2. **Pick up the oil can** from the crate by the lighthouse door.
3. **Ask Bram for his matches** — he keeps the last box in his coat.
4. **Prime the lamp**: click the oil can in your inventory to arm it, then
   click the Lamp Room.
5. **Light the lamp**: arm the matches, then click the Lamp Room. The beam
   sweeps the sea — you win.

Bram remembers what you have done: his lines change as the night goes on, and
using the wrong thing in the wrong place earns you a hint, not a dead end. The
storm clock counts down for atmosphere only — the game never fails you.

### Controls

| Input | Does |
| --- | --- |
| Click a glowing hotspot | Talk / take / use |
| Click an inventory item | Arm it for use (click again to put it away) |
| `Tab` / `Enter` | Cycle hotspots / activate the focused one |
| `1` / `2` | Arm the oil can / the matches |
| `Esc` | Close the dialogue |
| `R` | Restart the night |
| `M` | Mute the sound |

## What's inside

- A single painted scene — storm sky, rolling sea, the lighthouse, Bram in
  his oilskin coat with his lantern, rain, lightning and a sweeping beam —
  drawn entirely in code on a canvas. No downloaded art.
- All sound is synthesised with WebAudio: rain, thunder, a match strike, the
  lamp catching, and a small win arpeggio. No audio files.
- Four hotspots (Lamp Room, Bram the Keeper, Oil Can, Storm Door), a dialogue
  line in every beat, and a two-object inventory strip.
- A win screen with your time and click count, and a restart that starts a
  fresh night.

## Layout

```
main.ts                  the hand-in program (Node 22, stdlib only)
vendor/makefun-game.ts   the kit's dossier library, unchanged
game/
  index.html             the page: canvas + DOM overlay (dialogue, inventory, win panel)
  src/
    config.js            tuning, palette, hotspots, dialogue lines
    state.js             the puzzle rules and Bram's memory
    paint.js             the painted scene
    render.js            canvas scaling and the frame handoff
    input.js             mouse, touch and keyboard
    ui.js                dialogue box, inventory strip, win panel
    audio.js             synthesised WebAudio sounds
    shots.js             the four staged screenshot scenes
    main.js              boot and the game loop
screenshots/            four real renders of the game (1-start, 2-talk, 3-use, 4-win)
shots.json               the shot list used to take them
```

The screenshots are staged with `?shot=start|talk|use|win`, which plays the
real puzzle forward from a fresh state with the game's own handlers and freezes
at a fixed clock — so every shot is a genuine render of the game's code.

## License

MIT — see `LICENSE`.
