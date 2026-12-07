/* ============================================================
   HAUNTED LIBRARY — 5 Progressive Levels, Story Notes & Puzzles
   ============================================================ */

window.GAME_CONSTANTS = {
  VIEW_W: 960,
  VIEW_H: 540,
  GROUND_Y: 468,
  PLAYER_W: 28,
  PLAYER_H: 52,
  GRAVITY: 1280,
  JUMP_VEL: -535,
  MOVE_SPEED: 245,
};

window.LEVEL_DEFINITIONS = [
  // ==========================================================
  // LEVEL 1 — THE ENTRANCE
  // ==========================================================
  {
    id: 1,
    code: 'LEVEL 1',
    title: 'THE ENTRANCE',
    subtitle: 'Midnight arrives at the abandoned archive.',
    objectiveDefault: 'Search the reading hall for the Brass Key.',
    width: 2450,
    ambientDarkness: 0.78,
    spawnX: 110,
    clearStory:
      'The heavy oak lock yields with a dusty screech. Beyond lies the pitch-black maze of towering bookshelves—and something cold is watching.',
    platforms: [
      { x: 520, y: 392, w: 150, h: 16, kind: 'table' },
      { x: 740, y: 330, w: 220, h: 16, kind: 'balcony' },
      { x: 1280, y: 392, w: 130, h: 16, kind: 'table' },
      { x: 1470, y: 318, w: 260, h: 16, kind: 'balcony' },
      { x: 1850, y: 394, w: 140, h: 16, kind: 'table' },
    ],
    obstacles: [
      { x: 350, y: 422, w: 58, h: 46, kind: 'desk' },
      { x: 1090, y: 426, w: 54, h: 42, kind: 'rubble' },
      { x: 2040, y: 422, w: 60, h: 46, kind: 'desk' },
    ],
    hidingSpots: [
      { x: 450, w: 54, h: 92, kind: 'cupboard', label: 'Oak Cupboard' },
      { x: 1195, w: 58, h: 96, kind: 'bookshelf', label: 'Bookshelf Alcove' },
      { x: 1790, w: 54, h: 92, kind: 'cupboard', label: 'Janitor Closet' },
    ],
    lights: [
      { x: 140, y: 290, radius: 195, color: '#ffae4a' },
      { x: 640, y: 270, radius: 165, color: '#ff9d3b' },
      { x: 1220, y: 280, radius: 155, color: '#ff9d3b' },
      { x: 1600, y: 235, radius: 175, color: '#ffae4a' },
      { x: 2220, y: 290, radius: 180, color: '#ff9d3b' },
    ],
    windows: [260, 960, 1920],
    cobwebs: [
      { x: 20, y: 40, size: 70 },
      { x: 860, y: 40, size: 80 },
      { x: 1720, y: 40, size: 75 },
    ],
    bookshelvesBg: [680, 1140, 1450, 1890],
    notes: [
      {
        id: 'l1_note_1',
        x: 240,
        y: 468,
        title: "NIGHT WATCHMAN'S LOG — 11:58 PM",
        body:
          "If you're reading this, get out before the clock strikes one.\n\n" +
          'She still patrols the central reading hall. Turn off your flashlight [F] or slip inside an Oak Cupboard [H] whenever you hear the whisper.\n\n' +
          'I dropped the Brass Key up on the high east balcony before I ran.',
      },
    ],
    items: [
      { id: 'bat_1_1', x: 840, y: 312, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'key_brass', x: 1610, y: 300, type: 'key', name: 'Brass Key', icon: '🗝' },
      { id: 'bat_1_2', x: 1910, y: 376, type: 'battery', name: 'Battery', icon: '🔋' },
    ],
    puzzles: [],
    enemies: [
      {
        type: 'librarian',
        x: 1380,
        y: 350,
        patrolMin: 1020,
        patrolMax: 1860,
        speed: 78,
        chaseSpeed: 145,
        detectRange: 250,
        canPhase: true,
      },
    ],
    door: {
      x: 2260,
      w: 66,
      h: 122,
      requiresItem: 'key_brass',
      requiresAllFlags: [],
      lockedHint: 'Locked! Find the Brass Key on the east balcony.',
      label: 'Grand Hall Door',
    },
  },

  // ==========================================================
  // LEVEL 2 — THE DARK BOOKSHELVES
  // ==========================================================
  {
    id: 2,
    code: 'LEVEL 2',
    title: 'THE DARK BOOKSHELVES',
    subtitle: 'Narrow aisles whisper with fluttering cursed pages.',
    objectiveDefault: 'Find 3 Hidden Symbols and unlock the Forbidden Gate.',
    width: 2850,
    ambientDarkness: 0.85,
    spawnX: 100,
    clearStory:
      'The three stone dials click into place. Heavy iron bars retract, opening the staircase into the Forbidden Section.',
    platforms: [
      { x: 410, y: 390, w: 130, h: 16, kind: 'table' },
      { x: 590, y: 315, w: 210, h: 16, kind: 'balcony' },
      { x: 1090, y: 386, w: 140, h: 16, kind: 'table' },
      { x: 1290, y: 308, w: 230, h: 16, kind: 'balcony' },
      { x: 1760, y: 386, w: 140, h: 16, kind: 'table' },
      { x: 1960, y: 310, w: 250, h: 16, kind: 'balcony' },
    ],
    obstacles: [
      { x: 280, y: 422, w: 54, h: 46, kind: 'desk' },
      { x: 890, y: 424, w: 58, h: 44, kind: 'rubble' },
      { x: 1580, y: 420, w: 62, h: 48, kind: 'desk' },
      { x: 2310, y: 424, w: 58, h: 44, kind: 'rubble' },
    ],
    hidingSpots: [
      { x: 520, w: 58, h: 96, kind: 'bookshelf', label: 'Hollow Shelf' },
      { x: 1010, w: 54, h: 92, kind: 'cupboard', label: 'Archive Cabinet' },
      { x: 1690, w: 58, h: 96, kind: 'bookshelf', label: 'Dark Alcove' },
      { x: 2220, w: 54, h: 92, kind: 'cupboard', label: 'Cedar Cupboard' },
    ],
    lights: [
      { x: 130, y: 295, radius: 175, color: '#ff9d3b' },
      { x: 700, y: 240, radius: 145, color: '#ffae4a' },
      { x: 1400, y: 235, radius: 145, color: '#ffae4a' },
      { x: 2080, y: 235, radius: 145, color: '#ff9d3b' },
      { x: 2630, y: 290, radius: 175, color: '#ffae4a' },
    ],
    windows: [340, 1220, 2400],
    cobwebs: [
      { x: 50, y: 40, size: 75 },
      { x: 760, y: 40, size: 85 },
      { x: 1480, y: 40, size: 80 },
      { x: 2240, y: 40, size: 80 },
    ],
    bookshelvesBg: [390, 620, 1080, 1340, 1780, 2020, 2440],
    notes: [
      {
        id: 'l2_mural',
        x: 2450,
        y: 468,
        title: 'MURAL INSCRIPTION',
        body:
          'Carved beneath a dusty chandelier are three faded emblems:\n\n' +
          '   "First the CRESCENT MOON rises over silent aisles,\n' +
          '    Then the QUILL records every forbidden breath,\n' +
          '    Last the ALL-SEEING EYE watches who enters."\n\n' +
          'Clue Order:  🌙 MOON  →  🪶 QUILL  →  👁 EYE',
      },
    ],
    items: [
      { id: 'sym_moon', x: 690, y: 297, type: 'symbol', name: 'Moon Symbol', icon: '🌙' },
      { id: 'bat_2_1', x: 1155, y: 368, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'sym_quill', x: 1410, y: 290, type: 'symbol', name: 'Quill Symbol', icon: '🪶' },
      { id: 'bat_2_2', x: 1830, y: 368, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'sym_eye', x: 2100, y: 292, type: 'symbol', name: 'Eye Symbol', icon: '👁' },
    ],
    puzzles: [
      {
        id: 'pz_symbols_l2',
        kind: 'symbols',
        x: 2560,
        y: 468,
        title: 'SYMBOL PEDESTAL LOCK',
        requiresItems: ['sym_moon', 'sym_quill', 'sym_eye'],
        missingText: 'You need all 3 Hidden Symbols (Moon, Quill, Eye) from the dark shelves!',
        clue: 'Align the 3 stone dials according to the Mural Inscription: Moon → Quill → Eye.',
        solution: ['moon', 'quill', 'eye'],
        setsFlag: 'l2_gate_unlocked',
        solvedText: 'The Forbidden Gate lock disengages!',
      },
    ],
    enemies: [
      { type: 'book', x: 840, y: 360, patrolMin: 640, patrolMax: 1080, speed: 135 },
      { type: 'book', x: 1820, y: 350, patrolMin: 1580, patrolMax: 2120, speed: 155 },
      {
        type: 'librarian',
        x: 1500,
        y: 350,
        patrolMin: 1120,
        patrolMax: 2140,
        speed: 88,
        chaseSpeed: 160,
        detectRange: 270,
        canPhase: true,
      },
    ],
    door: {
      x: 2680,
      w: 66,
      h: 122,
      requiresItem: null,
      requiresAllFlags: ['l2_gate_unlocked'],
      lockedHint: 'Solve the Symbol Pedestal beside the gate first!',
      label: 'Forbidden Section Gate',
    },
  },

  // ==========================================================
  // LEVEL 3 — THE FORBIDDEN SECTION
  // ==========================================================
  {
    id: 3,
    code: 'LEVEL 3',
    title: 'THE FORBIDDEN SECTION',
    subtitle: 'Shadows detach from the walls and hunt the living.',
    objectiveDefault: 'Arrange the cursed books to reveal the Secret Passage.',
    width: 3150,
    ambientDarkness: 0.89,
    spawnX: 100,
    clearStory:
      'Clutching the Ancient Key from the hidden corridor, you unbolt the Sanctum seal. A chilling breath whispers your name from within.',
    platforms: [
      { x: 460, y: 390, w: 140, h: 16, kind: 'table' },
      { x: 660, y: 312, w: 200, h: 16, kind: 'balcony' },
      { x: 1190, y: 388, w: 140, h: 16, kind: 'table' },
      { x: 1960, y: 390, w: 140, h: 16, kind: 'table' },
      { x: 2150, y: 312, w: 240, h: 16, kind: 'balcony' },
      { x: 2560, y: 390, w: 140, h: 16, kind: 'table' },
    ],
    obstacles: [
      { x: 310, y: 422, w: 58, h: 46, kind: 'desk' },
      { x: 930, y: 424, w: 60, h: 44, kind: 'rubble' },
      { x: 1430, y: 422, w: 56, h: 46, kind: 'desk' },
      { x: 2420, y: 424, w: 60, h: 44, kind: 'rubble' },
      { x: 2790, y: 422, w: 58, h: 46, kind: 'desk' },
    ],
    hidingSpots: [
      { x: 565, w: 54, h: 92, kind: 'cupboard', label: 'Iron Cupboard' },
      { x: 1080, w: 58, h: 96, kind: 'bookshelf', label: 'Forbidden Alcove' },
      { x: 1780, w: 54, h: 92, kind: 'cupboard', label: 'Archivist Closet' },
      { x: 2495, w: 58, h: 96, kind: 'bookshelf', label: 'Shadowed Shelf' },
    ],
    lights: [
      { x: 120, y: 295, radius: 170, color: '#ff9d3b' },
      { x: 750, y: 240, radius: 135, color: '#ffae4a' },
      { x: 1560, y: 280, radius: 150, color: '#ff8a3b' },
      { x: 2260, y: 235, radius: 145, color: '#ffae4a' },
      { x: 2940, y: 290, radius: 170, color: '#ff9d3b' },
    ],
    windows: [420, 1340, 2680],
    cobwebs: [
      { x: 40, y: 40, size: 80 },
      { x: 960, y: 40, size: 85 },
      { x: 1840, y: 40, size: 85 },
      { x: 2740, y: 40, size: 80 },
    ],
    bookshelvesBg: [440, 700, 1140, 1520, 2000, 2320, 2740],
    secretWalls: [
      { id: 'secret_l3', x: 1680, y: 160, w: 54, h: 308, flag: 'l3_secret_open' },
    ],
    notes: [
      {
        id: 'l3_catalog',
        x: 750,
        y: 294,
        title: 'CIPHERED CATALOG SLIP',
        body:
          'To slide open the False Bookcase, arrange the 4 bound volumes from LEFT to RIGHT:\n\n' +
          '1. "First, CRIMSON sparks the forbidden flame."\n' +
          '2. "Second, EMERALD poisons the silent ink."\n' +
          '3. "Third, OBSIDIAN swallows the candle."\n' +
          '4. "Fourth, GOLD seals the ancient truth."\n\n' +
          'Order: CRIMSON → EMERALD → OBSIDIAN → GOLD',
      },
    ],
    items: [
      { id: 'bat_3_1', x: 1250, y: 370, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'key_ancient', x: 2270, y: 294, type: 'key', name: 'Ancient Key', icon: '🗝' },
      { id: 'bat_3_2', x: 2630, y: 372, type: 'battery', name: 'Battery', icon: '🔋' },
    ],
    puzzles: [
      {
        id: 'pz_books_l3',
        kind: 'books',
        x: 1585,
        y: 468,
        title: 'FALSE BOOKCASE MECHANISM',
        clue: 'Tap two books to swap them into the Catalog Order: CRIMSON → EMERALD → OBSIDIAN → GOLD.',
        solution: ['crimson', 'emerald', 'obsidian', 'gold'],
        setsFlag: 'l3_secret_open',
        solvedText: 'A hidden latch snaps! The False Bookcase slides open!',
      },
    ],
    enemies: [
      {
        type: 'shadow',
        x: 1120,
        y: 420,
        patrolMin: 600,
        patrolMax: 1560,
        speed: 195,
        detectRange: 340,
      },
      { type: 'book', x: 1300, y: 345, patrolMin: 980, patrolMax: 1520, speed: 155 },
      {
        type: 'shadow',
        x: 2480,
        y: 420,
        patrolMin: 1850,
        patrolMax: 2850,
        speed: 205,
        detectRange: 350,
      },
      { type: 'book', x: 2240, y: 335, patrolMin: 1950, patrolMax: 2620, speed: 165 },
    ],
    door: {
      x: 2970,
      w: 66,
      h: 122,
      requiresItem: 'key_ancient',
      requiresAllFlags: ['l3_secret_open'],
      lockedHint: 'Locked! Find the Ancient Key inside the secret passage.',
      label: 'Inner Sanctum Door',
    },
  },

  // ==========================================================
  // LEVEL 4 — THE GHOST LIBRARIAN
  // ==========================================================
  {
    id: 4,
    code: 'LEVEL 4',
    title: 'THE GHOST LIBRARIAN',
    subtitle: 'Her domain. Every beam of light draws her gaze.',
    objectiveDefault: 'Gather 3 Magical Objects and unseal the Forbidden Vault.',
    width: 3350,
    ambientDarkness: 0.91,
    spawnX: 100,
    clearStory:
      'The three arcane relics resonate in unison. The Forbidden Vault groans open—inside rests Eleanor Vance’s hidden desk and the missing journal.',
    platforms: [
      { x: 430, y: 388, w: 135, h: 16, kind: 'table' },
      { x: 630, y: 310, w: 210, h: 16, kind: 'balcony' },
      { x: 1180, y: 386, w: 140, h: 16, kind: 'table' },
      { x: 1390, y: 306, w: 220, h: 16, kind: 'balcony' },
      { x: 2010, y: 388, w: 140, h: 16, kind: 'table' },
      { x: 2210, y: 308, w: 230, h: 16, kind: 'balcony' },
      { x: 2740, y: 388, w: 135, h: 16, kind: 'table' },
    ],
    obstacles: [
      { x: 290, y: 422, w: 58, h: 46, kind: 'desk' },
      { x: 950, y: 424, w: 60, h: 44, kind: 'rubble' },
      { x: 1730, y: 422, w: 58, h: 46, kind: 'desk' },
      { x: 2560, y: 424, w: 60, h: 44, kind: 'rubble' },
    ],
    hidingSpots: [
      { x: 540, w: 58, h: 96, kind: 'bookshelf', label: 'Tall Bookshelf' },
      { x: 1070, w: 54, h: 92, kind: 'cupboard', label: 'Relic Cupboard' },
      { x: 1640, w: 58, h: 96, kind: 'bookshelf', label: 'Shadowed Stacks' },
      { x: 2120, w: 54, h: 92, kind: 'cupboard', label: 'Oak Closet' },
      { x: 2660, w: 58, h: 96, kind: 'bookshelf', label: 'Vault Alcove' },
    ],
    lights: [
      { x: 120, y: 295, radius: 165, color: '#ff9d3b' },
      { x: 730, y: 235, radius: 130, color: '#ffae4a' },
      { x: 1500, y: 235, radius: 130, color: '#ffae4a' },
      { x: 2320, y: 235, radius: 130, color: '#ffae4a' },
      { x: 3130, y: 285, radius: 175, color: '#ffae4a' },
    ],
    windows: [380, 1280, 2480],
    cobwebs: [
      { x: 40, y: 40, size: 80 },
      { x: 880, y: 40, size: 85 },
      { x: 1860, y: 40, size: 85 },
      { x: 2860, y: 40, size: 80 },
    ],
    bookshelvesBg: [360, 660, 1140, 1460, 1940, 2280, 2760],
    notes: [
      {
        id: 'l4_cipher',
        x: 2940,
        y: 468,
        title: 'ARCANE VAULT CIPHER',
        body:
          'Engraved beside the Forbidden Vault is a rune-to-numeral key:\n\n' +
          '   ★ = SILVER ASTROLABE\n' +
          '   ☽ = OBSIDIAN SEAL\n' +
          '   🔔 = ASTRAL BELL\n\n' +
          'Sequence etched in blood-ink:  [ ★  →  🔔  →  ☽ ]',
      },
    ],
    items: [
      { id: 'relic_astrolabe', x: 735, y: 292, type: 'relic', name: 'Silver Astrolabe', icon: '🧭' },
      { id: 'bat_4_1', x: 1245, y: 368, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'relic_seal', x: 1500, y: 288, type: 'relic', name: 'Obsidian Seal', icon: '🌑' },
      { id: 'bat_4_2', x: 2080, y: 370, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'relic_bell', x: 2325, y: 290, type: 'relic', name: 'Astral Bell', icon: '🔔' },
    ],
    puzzles: [
      {
        id: 'pz_vault_l4',
        kind: 'relics',
        x: 3040,
        y: 468,
        title: 'FORBIDDEN VAULT ALTAR',
        requiresItems: ['relic_astrolabe', 'relic_seal', 'relic_bell'],
        missingText: 'Collect all 3 Magical Objects (Astrolabe, Seal, Bell) first!',
        clue: 'Decode the Vault Cipher [ ★ → 🔔 → ☽ ] and set the 3 slots to: Astrolabe → Astral Bell → Obsidian Seal.',
        solution: ['astrolabe', 'bell', 'seal'],
        setsFlag: 'l4_vault_unlocked',
        solvedText: 'The Forbidden Vault unseals with a thunderous echo!',
      },
    ],
    enemies: [
      {
        type: 'librarian',
        x: 1380,
        y: 350,
        patrolMin: 740,
        patrolMax: 2450,
        speed: 98,
        chaseSpeed: 178,
        detectRange: 300,
        canPhase: true,
      },
      {
        type: 'shadow',
        x: 2360,
        y: 420,
        patrolMin: 1680,
        patrolMax: 2880,
        speed: 205,
        detectRange: 340,
      },
      { type: 'book', x: 1020, y: 340, patrolMin: 700, patrolMax: 1320, speed: 165 },
      { type: 'book', x: 2480, y: 340, patrolMin: 2100, patrolMax: 2860, speed: 175 },
    ],
    door: {
      x: 3175,
      w: 68,
      h: 124,
      requiresItem: null,
      requiresAllFlags: ['l4_vault_unlocked'],
      lockedHint: 'Place the 3 Magical Objects in the Vault Altar first!',
      label: 'Forbidden Vault Door',
    },
  },

  // ==========================================================
  // LEVEL 5 — THE FINAL ESCAPE
  // ==========================================================
  {
    id: 5,
    code: 'LEVEL 5',
    title: 'THE FINAL ESCAPE',
    subtitle: 'Uncover the truth, seize the journal, and flee before dawn.',
    objectiveDefault: 'Reach the Altar at the east end to find the Research Journal.',
    width: 3600,
    ambientDarkness: 0.86,
    spawnX: 250,
    isFinalLevel: true,
    clearStory: 'You escaped with the Research Journal as dawn broke!',
    platforms: [
      { x: 560, y: 392, w: 140, h: 16, kind: 'table' },
      { x: 960, y: 388, w: 140, h: 16, kind: 'table' },
      { x: 1170, y: 314, w: 200, h: 16, kind: 'balcony' },
      { x: 1840, y: 390, w: 140, h: 16, kind: 'table' },
      { x: 2560, y: 390, w: 140, h: 16, kind: 'table' },
      { x: 2770, y: 314, w: 220, h: 16, kind: 'balcony' },
    ],
    obstacles: [
      { x: 430, y: 424, w: 54, h: 44, kind: 'rubble' },
      { x: 790, y: 422, w: 58, h: 46, kind: 'desk' },
      { x: 1520, y: 424, w: 56, h: 44, kind: 'rubble' },
      { x: 2150, y: 422, w: 58, h: 46, kind: 'desk' },
      { x: 2410, y: 424, w: 56, h: 44, kind: 'rubble' },
      { x: 3040, y: 422, w: 58, h: 46, kind: 'desk' },
    ],
    hidingSpots: [
      { x: 690, w: 54, h: 92, kind: 'cupboard', label: 'Entrance Cupboard' },
      { x: 1430, w: 58, h: 96, kind: 'bookshelf', label: 'Hallway Alcove' },
      { x: 2040, w: 54, h: 92, kind: 'cupboard', label: 'Guard Closet' },
      { x: 2940, w: 58, h: 96, kind: 'bookshelf', label: 'Sanctum Shelf' },
    ],
    lights: [
      { x: 120, y: 295, radius: 190, color: '#ffae4a' },
      { x: 840, y: 270, radius: 145, color: '#ff9d3b' },
      { x: 1650, y: 270, radius: 145, color: '#ff9d3b' },
      { x: 2340, y: 270, radius: 145, color: '#ff9d3b' },
      { x: 2840, y: 270, radius: 145, color: '#ff9d3b' },
      { x: 3340, y: 265, radius: 220, color: '#ffcf70' },
    ],
    windows: [460, 1600, 2660],
    cobwebs: [
      { x: 40, y: 40, size: 80 },
      { x: 1080, y: 40, size: 85 },
      { x: 2160, y: 40, size: 85 },
      { x: 3180, y: 40, size: 75 },
    ],
    bookshelvesBg: [520, 1140, 1740, 2240, 2820],
    notes: [
      {
        id: 'l5_truth',
        x: 3180,
        y: 468,
        title: "ELEANOR VANCE'S CONFESSION — 1894",
        body:
          '"My name was Eleanor Vance, Head Archivist. In the winter of 1894, a cursed grimoire threatened to devour this city.\n\n' +
          'I bound my own soul to these halls so no thief could carry the curse outside. Yet my Research Journal holds the counter-ritual.\n\n' +
          'The seal fails tonight. Code to the Journal Case: the year of my sacrifice — 1 8 9 4. Take it and RUN FOR THE MAIN ENTRANCE!"',
      },
    ],
    items: [
      { id: 'bat_5_1', x: 1265, y: 296, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'bat_5_2', x: 1905, y: 372, type: 'battery', name: 'Battery', icon: '🔋' },
      { id: 'bat_5_3', x: 2880, y: 296, type: 'battery', name: 'Battery', icon: '🔋' },
    ],
    puzzles: [
      {
        id: 'pz_journal_l5',
        kind: 'code',
        x: 3360,
        y: 468,
        title: 'GLASS JOURNAL CASE — 1894',
        clue: 'Enter the 4-digit year of Eleanor Vance’s sacrifice (found in her Confession Note beside the altar).',
        solution: ['1', '8', '9', '4'],
        setsFlag: 'l5_journal_taken',
        grantsItem: { id: 'research_journal', type: 'journal', name: 'Research Journal', icon: '📓' },
        triggersChase: true,
        solvedText: 'YOU CLAIMED THE RESEARCH JOURNAL! RUN BACK TO THE MAIN ENTRANCE!',
      },
    ],
    enemies: [
      {
        type: 'librarian',
        x: 2220,
        y: 350,
        patrolMin: 1500,
        patrolMax: 2950,
        speed: 96,
        chaseSpeed: 185,
        detectRange: 290,
        canPhase: true,
      },
      { type: 'book', x: 1620, y: 340, patrolMin: 1180, patrolMax: 1980, speed: 170 },
      { type: 'book', x: 2660, y: 335, patrolMin: 2300, patrolMax: 3000, speed: 175 },
    ],
    // Escape door is at the far left Main Entrance (activated after Journal is taken!)
    door: {
      x: 70,
      w: 72,
      h: 128,
      requiresItem: 'research_journal',
      requiresAllFlags: ['l5_journal_taken'],
      lockedHint: 'Find the Missing Research Journal at the East Altar first!',
      label: 'Main Entrance Exit',
    },
  },
];
