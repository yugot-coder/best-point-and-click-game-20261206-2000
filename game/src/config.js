// Every tuning number, colour, hotspot and line of dialogue in one place.
// The scene is a fixed 1280x720 logical stage; the renderer scales it to the window,
// so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** Logical rectangles of the clickable hotspots, in stage coordinates. */
export const HOTSPOTS = {
  lamp: { x: 588, y: 128, w: 124, h: 102, label: 'Lamp Room', key: 'L' },
  keeper: { x: 436, y: 452, w: 104, h: 198, label: 'Bram the Keeper', key: 'K' },
  oilcan: { x: 768, y: 536, w: 116, h: 114, label: 'Oil Can', key: 'O' },
  door: { x: 612, y: 540, w: 76, h: 110, label: 'Storm Door', key: 'D' },
};

/** The puzzle chain, in order. Each step names the objective the player sees. */
export const STEPS = [
  'Talk to Bram, the keeper',
  'Pick up the oil can from the crate',
  'Ask Bram for his matches',
  'Prime the lamp with the oil',
  'Light the lamp with a match',
  'The light is lit — the ships are safe!',
];

/** Bram's lines. He remembers what the player has already done. */
export const DIALOGUE = {
  intro:
    "Evening, friend. The storm's an hour off and our lamp is dry as bone. The oil can sits on the crate — fetch it, and mind the wind.",
  afterOil:
    'Good hands. Now — matches. I keep a box in my coat pocket. Take them, and do not dawdle.',
  afterMatches:
    "Pour the oil into the lamp first, then strike a match on her. The ships out there are counting on that light.",
  lampDry:
    "She's dry — oil first, or the match is wasted on cold glass.",
  lampPrimed:
    "She's primed and ready. Strike a match and light her!",
  doorLocked:
    'The storm door is bolted from inside. Nothing we need is in there — the lamp is the work.',
  takeOil: 'You heft the oil can. It sloshes, full to the brim.',
  takeMatches: 'Bram presses a box of matches into your palm. "Last box in the house."',
  pourOil: 'You climb the gallery and pour the oil in. The wick drinks it dark.',
  strikeMatch: 'The match flares — and the lamp catches with a soft whoomph.',
  win: "There she burns! Look at her sweep the sea. Tonight, every ship finds its way home.",
  alreadyOil: 'You already carry the oil. The lamp is waiting.',
  alreadyMatches: 'The matches are yours already. The lamp is waiting.',
  wrongUse:
    'That will not help here. Think: what does this need?',
};

export const PALETTE = {
  skyTop: '#0b1026',
  skyMid: '#1b2547',
  skyLow: '#3a3f5e',
  seaDeep: '#0d2233',
  seaTop: '#16394f',
  foam: '#bfe3e8',
  rock: '#232833',
  rockHi: '#3a4152',
  tower: '#e8e2d2',
  towerBand: '#a63a2e',
  towerShade: '#b9b09a',
  lampGlass: '#20242e',
  lampAmber: '#ffb347',
  lampHot: '#fff3c4',
  beam: 'rgba(255, 214, 130, 0.28)',
  keeperCoat: '#d9a521',
  keeperHat: '#8a6d1f',
  keeperSkin: '#e8b98a',
  keeperBeard: '#d8d2c4',
  crate: '#6e4f2a',
  crateHi: '#8a6536',
  oilCan: '#b03a2e',
  oilCanHi: '#d95f4b',
  text: '#f2ead8',
  muted: '#a9b0c2',
  panel: 'rgba(10, 14, 26, 0.82)',
  panelEdge: '#4a5468',
  accent: '#ffcf5c',
  danger: '#ff6b5e',
};

/** Storm countdown, in seconds: flavour only — the storm peaks, the game never fails. */
export const STORM_SECONDS = 600;

export const FONT = '"Georgia", "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
