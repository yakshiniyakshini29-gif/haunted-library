/* ============================================================
   HAUNTED LIBRARY — Main Game Engine, Physics, AI & Rendering
   ============================================================ */

(function () {
  'use strict';

  const C = window.GAME_CONSTANTS;
  const LEVELS = window.LEVEL_DEFINITIONS;
  const SAVE_KEY = 'haunted_library_save_v1';

  // ---------- Persistent Save State ----------
  function loadSave() {
    const defaults = {
      unlockedLevel: 1,
      completedLevels: [],
      soundEnabled: true,
      volume: 0.75,
      touchMode: 'auto', // 'auto' | 'on' | 'off'
      shakeEnabled: true,
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  }

  function persistSave(save) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }

  // ---------- DOM References ----------
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Offscreen lighting mask canvas
  const lightCanvas = document.createElement('canvas');
  lightCanvas.width = C.VIEW_W;
  lightCanvas.height = C.VIEW_H;
  const lightCtx = lightCanvas.getContext('2d');

  const dom = {
    rotateOverlay: document.getElementById('rotate-overlay'),
    btnDismissRotate: document.getElementById('btn-dismiss-rotate'),
    dangerVignette: document.getElementById('danger-vignette'),
    toast: document.getElementById('toast-banner'),
    hud: document.getElementById('hud'),
    hudHearts: document.getElementById('hud-hearts'),
    hudBatteryFill: document.getElementById('hud-battery-fill'),
    hudBatteryPct: document.getElementById('hud-battery-pct'),
    hudInv: document.getElementById('hud-inventory-list'),
    hudLevelName: document.getElementById('hud-level-name'),
    hudObjective: document.getElementById('hud-objective'),
    hudHiddenBadge: document.getElementById('hud-hidden-badge'),
    hudChaseBadge: document.getElementById('hud-chase-badge'),
    touchControls: document.getElementById('touch-controls'),
    touchLeft: document.getElementById('touch-left'),
    touchRight: document.getElementById('touch-right'),
    touchJump: document.getElementById('touch-jump'),
    touchInteract: document.getElementById('touch-interact'),
    touchHide: document.getElementById('touch-hide'),
    touchFlashlight: document.getElementById('touch-flashlight'),

    screenMenu: document.getElementById('screen-menu'),
    screenLevels: document.getElementById('screen-levels'),
    screenHowto: document.getElementById('screen-howto'),
    screenSettings: document.getElementById('screen-settings'),
    screenPause: document.getElementById('screen-pause'),
    screenNote: document.getElementById('screen-note'),
    screenPuzzle: document.getElementById('screen-puzzle'),
    screenClear: document.getElementById('screen-level-clear'),
    screenGameover: document.getElementById('screen-gameover'),
    screenVictory: document.getElementById('screen-victory'),

    btnPlay: document.getElementById('btn-play'),
    btnContinue: document.getElementById('btn-continue'),
    btnLevels: document.getElementById('btn-levels'),
    btnHowto: document.getElementById('btn-how-to'),
    btnSettings: document.getElementById('btn-settings'),
    btnMenuSound: document.getElementById('btn-menu-sound'),
    btnMenuFullscreen: document.getElementById('btn-menu-fullscreen'),

    levelGrid: document.getElementById('level-grid'),
    btnLevelsBack: document.getElementById('btn-levels-back'),
    btnHowtoBack: document.getElementById('btn-howto-back'),
    btnSettingsBack: document.getElementById('btn-settings-back'),
    btnSettingSound: document.getElementById('btn-setting-sound'),
    sliderVolume: document.getElementById('slider-volume'),
    btnSettingTouch: document.getElementById('btn-setting-touch'),
    btnSettingShake: document.getElementById('btn-setting-shake'),
    btnResetSave: document.getElementById('btn-reset-save'),

    btnHudSound: document.getElementById('btn-hud-sound'),
    btnHudFullscreen: document.getElementById('btn-hud-fullscreen'),
    btnHudPause: document.getElementById('btn-hud-pause'),

    pauseLevelLabel: document.getElementById('pause-level-label'),
    btnResume: document.getElementById('btn-resume'),
    btnRestartLevel: document.getElementById('btn-restart-level'),
    btnPauseSound: document.getElementById('btn-pause-sound'),
    btnPauseMenu: document.getElementById('btn-pause-menu'),

    noteTitle: document.getElementById('note-title'),
    noteBody: document.getElementById('note-body'),
    btnNoteClose: document.getElementById('btn-note-close'),

    puzzleTitle: document.getElementById('puzzle-title'),
    puzzleClue: document.getElementById('puzzle-clue'),
    puzzleStage: document.getElementById('puzzle-stage'),
    puzzleFeedback: document.getElementById('puzzle-feedback'),
    btnPuzzleReset: document.getElementById('btn-puzzle-reset'),
    btnPuzzleCancel: document.getElementById('btn-puzzle-cancel'),

    clearTitle: document.getElementById('clear-title'),
    clearStory: document.getElementById('clear-story'),
    clearStats: document.getElementById('clear-stats'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnClearMenu: document.getElementById('btn-clear-menu'),

    gameoverReason: document.getElementById('gameover-reason'),
    btnRetry: document.getElementById('btn-retry'),
    btnGameoverMenu: document.getElementById('btn-gameover-menu'),

    victoryStats: document.getElementById('victory-stats'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnVictoryLevels: document.getElementById('btn-victory-levels'),
    btnVictoryMenu: document.getElementById('btn-victory-menu'),
  };

  // ---------- Global Game State ----------
  const audio = new window.HorrorAudio();
  let save = loadSave();
  audio.setEnabled(save.soundEnabled);
  audio.setVolume(save.volume);

  const isTouchDevice =
    'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 920;

  const input = {
    left: false,
    right: false,
    jumpPressed: false,
    interactPressed: false,
    hidePressed: false,
    flashlightPressed: false,
  };

  const state = {
    mode: 'MENU', // MENU | PLAYING | PAUSED | MODAL | LEVEL_CLEAR | GAME_OVER | VICTORY
    levelIndex: 0,
    level: null,
    time: 0,
    levelTime: 0,
    totalRunTime: 0,
    cameraX: 0,
    shakeTime: 0,
    shakeMag: 0,
    lightningFlash: 0,
    dangerLevel: 0,
    toastTimer: 0,
    chaseActive: false,
    flags: {},
    inventory: [],
    collectedIds: new Set(),
    solvedPuzzles: new Set(),
    readNotes: new Set(),
    particles: [],
    fogClouds: [],
    enemies: [],
    activeModalPuzzle: null,
    nearbyInteract: null,
    nearbyHide: null,
    player: {
      x: 100,
      y: C.GROUND_Y - C.PLAYER_H,
      vx: 0,
      vy: 0,
      w: C.PLAYER_W,
      h: C.PLAYER_H,
      facing: 1,
      grounded: true,
      health: 3,
      maxHealth: 3,
      invulnTimer: 0,
      hidden: false,
      hidingSpot: null,
      flashlightOn: true,
      battery: 100,
      walkCycle: 0,
      stepTimer: 0,
    },
  };

  // ---------- Utility Helpers ----------
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function showToast(msg, duration = 2.8) {
    dom.toast.textContent = msg;
    dom.toast.classList.remove('hidden');
    state.toastTimer = duration;
  }

  function triggerShake(mag = 7, duration = 0.35) {
    if (!save.shakeEnabled) return;
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeTime = Math.max(state.shakeTime, duration);
  }

  function formatTime(sec) {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }

  // ---------- Screen & UI Management ----------
  const allOverlays = [
    dom.screenMenu,
    dom.screenLevels,
    dom.screenHowto,
    dom.screenSettings,
    dom.screenPause,
    dom.screenNote,
    dom.screenPuzzle,
    dom.screenClear,
    dom.screenGameover,
    dom.screenVictory,
  ];

  function hideAllOverlays() {
    allOverlays.forEach((el) => el.classList.add('hidden'));
  }

  function syncTouchVisibility() {
    const shouldShow =
      state.mode === 'PLAYING' &&
      (save.touchMode === 'on' || (save.touchMode === 'auto' && isTouchDevice));
    dom.touchControls.classList.toggle('hidden', !shouldShow);
  }

  function syncSoundButtons() {
    const icon = save.soundEnabled ? '🔊' : '🔇';
    const label = save.soundEnabled ? '🔊 SOUND: ON' : '🔇 SOUND: OFF';
    dom.btnHudSound.textContent = icon;
    dom.btnMenuSound.textContent = label;
    dom.btnPauseSound.textContent = label;
    dom.btnSettingSound.textContent = save.soundEnabled ? 'ON' : 'OFF';
  }

  function syncSettingsUI() {
    syncSoundButtons();
    dom.sliderVolume.value = Math.round(save.volume * 100);
    dom.btnSettingTouch.textContent = save.touchMode.toUpperCase();
    dom.btnSettingShake.textContent = save.shakeEnabled ? 'ON' : 'OFF';
    if (save.unlockedLevel > 1) {
      dom.btnContinue.classList.remove('hidden');
      dom.btnContinue.textContent = `↻ CONTINUE (LEVEL ${save.unlockedLevel})`;
    } else {
      dom.btnContinue.classList.add('hidden');
    }
  }

  function showMenuScreen() {
    state.mode = 'MENU';
    hideAllOverlays();
    dom.hud.classList.add('hidden');
    dom.dangerVignette.className = 'danger-vignette';
    syncTouchVisibility();
    syncSettingsUI();
    dom.screenMenu.classList.remove('hidden');
  }

  function buildLevelSelect() {
    dom.levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const done = save.completedLevels.includes(lvl.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${unlocked ? '' : ' locked'}`;
      card.innerHTML = `
        <div class="level-card-num">${lvl.code}</div>
        <div class="level-card-title">${lvl.title}</div>
        <div class="level-card-desc">${lvl.subtitle}</div>
        <div class="level-card-status">${
          done ? '✓ COMPLETED' : unlocked ? '▶ UNLOCKED' : '🔒 LOCKED'
        }</div>
      `;
      if (unlocked) {
        card.addEventListener('click', () => {
          audio.init();
          audio.playClick();
          startLevel(idx);
        });
      }
      dom.levelGrid.appendChild(card);
    });
  }

  // ---------- Level Initialization ----------
  function startLevel(index) {
    state.levelIndex = clamp(index, 0, LEVELS.length - 1);
    const def = LEVELS[state.levelIndex];
    state.level = def;
    state.mode = 'PLAYING';
    state.levelTime = 0;
    if (state.levelIndex === 0) state.totalRunTime = 0;
    state.chaseActive = false;
    state.flags = {};
    state.inventory = [];
    state.collectedIds = new Set();
    state.solvedPuzzles = new Set();
    state.readNotes = new Set();
    state.dangerLevel = 0;
    state.lightningFlash = 0;
    state.shakeTime = 0;
    state.shakeMag = 0;
    state.activeModalPuzzle = null;

    // Reset player
    const p = state.player;
    p.x = def.spawnX;
    p.y = C.GROUND_Y - p.h;
    p.vx = 0;
    p.vy = 0;
    p.facing = 1;
    p.grounded = true;
    p.health = 3;
    p.invulnTimer = 0;
    p.hidden = false;
    p.hidingSpot = null;
    p.flashlightOn = true;
    p.battery = 100;
    p.walkCycle = 0;
    p.stepTimer = 0;

    state.cameraX = clamp(p.x - C.VIEW_W * 0.35, 0, def.width - C.VIEW_W);

    // Spawn enemies from definition
    state.enemies = def.enemies.map((e, i) => createEnemy(e, i));

    // Seed ambient dust motes & fog
    state.particles = [];
    for (let i = 0; i < 65; i++) {
      state.particles.push({
        x: Math.random() * def.width,
        y: 60 + Math.random() * (C.GROUND_Y - 70),
        vx: -8 + Math.random() * 16,
        vy: -5 + Math.random() * 10,
        size: 1.5 + Math.random() * 2.2,
        alpha: 0.15 + Math.random() * 0.4,
        color: '#dfd4c4',
        life: 9999,
        ambient: true,
      });
    }
    state.fogClouds = [];
    for (let i = 0; i < 14; i++) {
      state.fogClouds.push({
        x: (i / 14) * def.width,
        y: C.GROUND_Y - 18 - Math.random() * 28,
        w: 210 + Math.random() * 180,
        h: 36 + Math.random() * 22,
        speed: 10 + Math.random() * 14,
        alpha: 0.08 + Math.random() * 0.08,
      });
    }

    hideAllOverlays();
    dom.hud.classList.remove('hidden');
    dom.hudHiddenBadge.classList.add('hidden');
    dom.hudChaseBadge.classList.add('hidden');
    syncTouchVisibility();
    updateHUD();

    audio.startAmbient();
    showToast(`${def.code}: ${def.title}`, 3.0);
  }

  function createEnemy(def, idx) {
    if (def.type === 'librarian') {
      return {
        id: `enemy_${idx}`,
        type: 'librarian',
        x: def.x,
        y: def.y,
        baseY: def.y,
        w: 36,
        h: 64,
        dir: Math.random() < 0.5 ? -1 : 1,
        patrolMin: def.patrolMin,
        patrolMax: def.patrolMax,
        speed: def.speed,
        chaseSpeed: def.chaseSpeed,
        detectRange: def.detectRange,
        canPhase: !!def.canPhase,
        aiState: 'patrol', // patrol | chase | vanish
        phaseTimer: 5 + Math.random() * 5,
        vanishTimer: 0,
        alpha: 0.92,
        alertTimer: 0,
      };
    }
    if (def.type === 'shadow') {
      return {
        id: `enemy_${idx}`,
        type: 'shadow',
        x: def.x,
        y: C.GROUND_Y - 58,
        w: 34,
        h: 58,
        dir: -1,
        patrolMin: def.patrolMin,
        patrolMax: def.patrolMax,
        speed: def.speed,
        detectRange: def.detectRange,
        aiState: 'stalk', // stalk | hunt | dissipate
        alpha: 0.95,
        cooldown: 0,
      };
    }
    // Flying Haunted Book
    return {
      id: `enemy_${idx}`,
      type: 'book',
      x: def.x,
      y: def.y,
      baseY: def.y,
      w: 28,
      h: 22,
      dir: Math.random() < 0.5 ? -1 : 1,
      patrolMin: def.patrolMin,
      patrolMax: def.patrolMax,
      speed: def.speed,
      flapPhase: Math.random() * Math.PI * 2,
      swoopTimer: 0,
    };
  }

  // ---------- HUD & Objective Updates ----------
  function computeObjectiveText() {
    const lvl = state.level;
    if (!lvl) return '';

    if (lvl.id === 1) {
      if (!state.collectedIds.has('key_brass')) {
        return 'Find the Brass Key on the east balcony.';
      }
      return 'Unlock the Grand Hall Door at the far right.';
    }
    if (lvl.id === 2) {
      const count = ['sym_moon', 'sym_quill', 'sym_eye'].filter((id) =>
        state.collectedIds.has(id)
      ).length;
      if (count < 3) return `Find 3 Hidden Symbols (${count}/3) on the bookshelves.`;
      if (!state.flags.l2_gate_unlocked) return 'Solve the Symbol Pedestal at the east gate.';
      return 'Enter the Forbidden Section Gate.';
    }
    if (lvl.id === 3) {
      if (!state.flags.l3_secret_open) {
        return 'Arrange the cursed books to open the Secret Passage.';
      }
      if (!state.collectedIds.has('key_ancient')) {
        return 'Search the secret passage for the Ancient Key.';
      }
      return 'Unlock the Inner Sanctum Door at the far right.';
    }
    if (lvl.id === 4) {
      const count = ['relic_astrolabe', 'relic_seal', 'relic_bell'].filter((id) =>
        state.collectedIds.has(id)
      ).length;
      if (count < 3) return `Collect 3 Magical Objects (${count}/3). Hide from the Librarian!`;
      if (!state.flags.l4_vault_unlocked) return 'Decode & activate the Forbidden Vault Altar.';
      return 'Enter the Forbidden Vault Door.';
    }
    if (lvl.id === 5) {
      if (!state.flags.l5_journal_taken) {
        return 'Reach the East Altar and unlock the Research Journal.';
      }
      return 'ESCAPE! Sprint back to the Main Entrance (far left)!';
    }
    return lvl.objectiveDefault;
  }

  function updateHUD() {
    const p = state.player;
    const lvl = state.level;
    if (!lvl) return;

    // Hearts
    const hearts = dom.hudHearts.children;
    for (let i = 0; i < hearts.length; i++) {
      hearts[i].className = i < p.health ? 'heart alive' : 'heart lost';
    }

    // Battery
    const pct = Math.round(p.battery);
    dom.hudBatteryFill.style.width = `${pct}%`;
    dom.hudBatteryFill.classList.toggle('low', pct < 25);
    dom.hudBatteryPct.textContent = p.flashlightOn ? `${pct}%` : 'OFF';

    // Inventory
    if (state.inventory.length === 0) {
      dom.hudInv.innerHTML = '<span class="inv-empty">Empty</span>';
    } else {
      dom.hudInv.innerHTML = state.inventory
        .map((item) => `<span class="inv-pill">${item.icon} ${item.name}</span>`)
        .join('');
    }

    dom.hudLevelName.textContent = `${lvl.code} — ${lvl.title}`;
    dom.hudObjective.textContent = computeObjectiveText();
    dom.hudHiddenBadge.classList.toggle('hidden', !p.hidden);
    dom.hudChaseBadge.classList.toggle('hidden', !state.chaseActive);
  }

  // ---------- Interactions & Hiding ----------
  function findNearbyHidingSpot() {
    const p = state.player;
    const px = p.x + p.w / 2;
    return state.level.hidingSpots.find(
      (s) => Math.abs(px - (s.x + s.w / 2)) < s.w * 0.75 && p.y + p.h > C.GROUND_Y - 70
    );
  }

  function findNearbyInteractable() {
    const p = state.player;
    const px = p.x + p.w / 2;
    const py = p.y + p.h / 2;
    const lvl = state.level;

    // 1. Collectibles
    for (const item of lvl.items) {
      if (state.collectedIds.has(item.id)) continue;
      if (Math.hypot(px - item.x, py - item.y) < 58) {
        return { kind: 'item', data: item, label: `Take ${item.name}` };
      }
    }

    // 2. Puzzles
    for (const pz of lvl.puzzles) {
      if (state.solvedPuzzles.has(pz.id)) continue;
      if (Math.hypot(px - pz.x, (p.y + p.h) - pz.y) < 68) {
        return { kind: 'puzzle', data: pz, label: `Examine ${pz.title}` };
      }
    }

    // 3. Notes
    for (const note of lvl.notes) {
      if (Math.hypot(px - note.x, (p.y + p.h) - note.y) < 64) {
        return { kind: 'note', data: note, label: `Read ${note.title}` };
      }
    }

    // 4. Exit Door
    const d = lvl.door;
    if (Math.abs(px - (d.x + d.w / 2)) < 70 && p.y + p.h > C.GROUND_Y - 110) {
      return { kind: 'door', data: d, label: `Open ${d.label}` };
    }

    return null;
  }

  function toggleHide() {
    const p = state.player;
    if (p.hidden) {
      p.hidden = false;
      p.hidingSpot = null;
      audio.playHide(false);
      updateHUD();
      return;
    }
    const spot = findNearbyHidingSpot();
    if (spot) {
      p.hidden = true;
      p.hidingSpot = spot;
      p.vx = 0;
      p.x = spot.x + spot.w / 2 - p.w / 2;
      p.y = C.GROUND_Y - p.h;
      audio.playHide(true);
      updateHUD();
    } else {
      showToast('Move near a cupboard or bookshelf alcove to hide!', 1.8);
    }
  }

  function collectItem(item) {
    if (state.collectedIds.has(item.id)) return;
    state.collectedIds.add(item.id);
    audio.playPickup();

    if (item.type === 'battery') {
      state.player.battery = Math.min(100, state.player.battery + 45);
      showToast('🔋 Battery recharged (+45%)!', 2.2);
    } else {
      state.inventory.push({ id: item.id, name: item.name, icon: item.icon });
      showToast(`Collected: ${item.icon} ${item.name}`, 2.6);
    }
    spawnBurst(item.x, item.y, '#ffcf70', 14);
    updateHUD();
  }

  function handleInteract() {
    const p = state.player;
    if (p.hidden) {
      showToast('Exit hiding [H] before interacting!', 1.5);
      return;
    }
    const target = findNearbyInteractable();
    if (!target) {
      showToast('Nothing nearby to interact with.', 1.4);
      return;
    }

    if (target.kind === 'item') {
      collectItem(target.data);
    } else if (target.kind === 'note') {
      openNoteModal(target.data);
    } else if (target.kind === 'puzzle') {
      openPuzzleModal(target.data);
    } else if (target.kind === 'door') {
      tryOpenDoor(target.data);
    }
  }

  function tryOpenDoor(door) {
    if (door.requiresItem && !state.collectedIds.has(door.requiresItem)) {
      audio.playClick();
      showToast(door.lockedHint || 'Locked! Find the required key first.', 2.6);
      return;
    }
    if (door.requiresAllFlags) {
      for (const fl of door.requiresAllFlags) {
        if (!state.flags[fl]) {
          audio.playClick();
          showToast(door.lockedHint || 'Sealed! Solve the nearby mechanism first.', 2.6);
          return;
        }
      }
    }
    audio.playDoorCreak();
    completeLevel();
  }

  // ---------- Lore Note Modal ----------
  function openNoteModal(note) {
    state.mode = 'MODAL';
    input.left = false;
    input.right = false;
    state.readNotes.add(note.id);
    audio.playClick();
    dom.noteTitle.textContent = note.title;
    dom.noteBody.textContent = note.body;
    dom.screenNote.classList.remove('hidden');
    syncTouchVisibility();
  }

  function closeNoteModal() {
    dom.screenNote.classList.add('hidden');
    state.mode = 'PLAYING';
    syncTouchVisibility();
  }

  // ---------- Interactive Puzzle Modal ----------
  let puzzleWorkingState = null;

  function openPuzzleModal(pz) {
    if (pz.requiresItems) {
      const missing = pz.requiresItems.filter((id) => !state.collectedIds.has(id));
      if (missing.length > 0) {
        audio.playClick();
        showToast(pz.missingText || 'You are missing items needed for this mechanism.', 2.8);
        return;
      }
    }

    state.mode = 'MODAL';
    input.left = false;
    input.right = false;
    state.activeModalPuzzle = pz;
    audio.playClick();
    dom.puzzleTitle.textContent = pz.title;
    dom.puzzleClue.textContent = pz.clue;
    dom.puzzleFeedback.textContent = '';
    initPuzzleUI(pz);
    dom.screenPuzzle.classList.remove('hidden');
    syncTouchVisibility();
  }

  function closePuzzleModal() {
    dom.screenPuzzle.classList.add('hidden');
    state.activeModalPuzzle = null;
    if (state.mode === 'MODAL') {
      state.mode = 'PLAYING';
      syncTouchVisibility();
    }
  }

  function initPuzzleUI(pz) {
    const stage = dom.puzzleStage;
    stage.innerHTML = '';

    if (pz.kind === 'symbols') {
      const options = [
        { id: 'candle', glyph: '🕯', label: 'CANDLE' },
        { id: 'moon', glyph: '🌙', label: 'MOON' },
        { id: 'skull', glyph: '💀', label: 'SKULL' },
        { id: 'quill', glyph: '🪶', label: 'QUILL' },
        { id: 'eye', glyph: '👁', label: 'EYE' },
      ];
      puzzleWorkingState = [0, 2, 0];

      const render = () => {
        stage.innerHTML = '';
        puzzleWorkingState.forEach((optIdx, slotIdx) => {
          const opt = options[optIdx];
          const wrap = document.createElement('div');
          wrap.className = 'dial-slot';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dial-btn';
          btn.innerHTML = `<span class="dial-glyph">${opt.glyph}</span><span class="dial-label">${opt.label}</span>`;
          btn.addEventListener('click', () => {
            audio.playClick();
            puzzleWorkingState[slotIdx] = (puzzleWorkingState[slotIdx] + 1) % options.length;
            render();
            const chosen = puzzleWorkingState.map((i) => options[i].id);
            if (chosen.every((val, k) => val === pz.solution[k])) {
              solveActivePuzzle(pz);
            }
          });
          const tag = document.createElement('span');
          tag.className = 'hud-label';
          tag.textContent = `DIAL ${slotIdx + 1}`;
          wrap.appendChild(btn);
          wrap.appendChild(tag);
          stage.appendChild(wrap);
        });
      };
      render();
    } else if (pz.kind === 'books') {
      const bookMeta = {
        crimson: { title: 'CRIMSON', year: 'I', bg: 'linear-gradient(180deg,#7c1622,#440911)' },
        emerald: { title: 'EMERALD', year: 'II', bg: 'linear-gradient(180deg,#195c3f,#0c3121)' },
        obsidian: { title: 'OBSIDIAN', year: 'III', bg: 'linear-gradient(180deg,#2b2436,#120e18)' },
        gold: { title: 'GOLD', year: 'IV', bg: 'linear-gradient(180deg,#9b6f1e,#583d0b)' },
      };
      puzzleWorkingState = ['obsidian', 'gold', 'crimson', 'emerald'];
      let selectedSlot = null;

      const render = () => {
        stage.innerHTML = '';
        puzzleWorkingState.forEach((bookId, idx) => {
          const meta = bookMeta[bookId];
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = `book-tile${selectedSlot === idx ? ' selected' : ''}`;
          tile.style.background = meta.bg;
          tile.innerHTML = `
            <span class="book-spine-tag">SLOT ${idx + 1}</span>
            <span>${meta.title}</span>
            <span class="book-spine-tag">✦</span>
          `;
          tile.addEventListener('click', () => {
            audio.playClick();
            if (selectedSlot === null) {
              selectedSlot = idx;
              render();
              return;
            }
            if (selectedSlot !== idx) {
              const tmp = puzzleWorkingState[selectedSlot];
              puzzleWorkingState[selectedSlot] = puzzleWorkingState[idx];
              puzzleWorkingState[idx] = tmp;
            }
            selectedSlot = null;
            render();
            if (puzzleWorkingState.every((val, k) => val === pz.solution[k])) {
              solveActivePuzzle(pz);
            }
          });
          stage.appendChild(tile);
        });
      };
      render();
    } else if (pz.kind === 'relics') {
      const options = [
        { id: 'astrolabe', glyph: '🧭', label: 'ASTROLABE (★)' },
        { id: 'seal', glyph: '🌑', label: 'OBSIDIAN SEAL (☽)' },
        { id: 'bell', glyph: '🔔', label: 'ASTRAL BELL (🔔)' },
      ];
      puzzleWorkingState = [1, 0, 2];

      const render = () => {
        stage.innerHTML = '';
        const legend = document.createElement('div');
        legend.className = 'cipher-legend';
        legend.innerHTML = '<span>Cipher Clue: ★ → 🔔 → ☽</span>';
        stage.appendChild(legend);

        puzzleWorkingState.forEach((optIdx, slotIdx) => {
          const opt = options[optIdx];
          const wrap = document.createElement('div');
          wrap.className = 'dial-slot';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dial-btn';
          btn.innerHTML = `<span class="dial-glyph">${opt.glyph}</span><span class="dial-label">${opt.label}</span>`;
          btn.addEventListener('click', () => {
            audio.playClick();
            puzzleWorkingState[slotIdx] = (puzzleWorkingState[slotIdx] + 1) % options.length;
            render();
            const chosen = puzzleWorkingState.map((i) => options[i].id);
            if (chosen.every((val, k) => val === pz.solution[k])) {
              solveActivePuzzle(pz);
            }
          });
          const tag = document.createElement('span');
          tag.className = 'hud-label';
          tag.textContent = `PEDESTAL ${slotIdx + 1}`;
          wrap.appendChild(btn);
          wrap.appendChild(tag);
          stage.appendChild(wrap);
        });
      };
      render();
    } else if (pz.kind === 'code') {
      puzzleWorkingState = [0, 0, 0, 0];

      const render = () => {
        stage.innerHTML = '';
        puzzleWorkingState.forEach((digit, slotIdx) => {
          const wrap = document.createElement('div');
          wrap.className = 'dial-slot';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dial-btn';
          btn.innerHTML = `<span class="dial-glyph">${digit}</span><span class="dial-label">TAP +1</span>`;
          btn.addEventListener('click', () => {
            audio.playClick();
            puzzleWorkingState[slotIdx] = (puzzleWorkingState[slotIdx] + 1) % 10;
            render();
            const chosen = puzzleWorkingState.map(String);
            if (chosen.every((val, k) => val === pz.solution[k])) {
              solveActivePuzzle(pz);
            }
          });
          const tag = document.createElement('span');
          tag.className = 'hud-label';
          tag.textContent = `DIGIT ${slotIdx + 1}`;
          wrap.appendChild(btn);
          wrap.appendChild(tag);
          stage.appendChild(wrap);
        });
      };
      render();
    }
  }

  function solveActivePuzzle(pz) {
    state.solvedPuzzles.add(pz.id);
    if (pz.setsFlag) state.flags[pz.setsFlag] = true;
    audio.playPuzzleSolved();

    if (pz.grantsItem) {
      state.collectedIds.add(pz.grantsItem.id);
      state.inventory.push(pz.grantsItem);
    }

    if (pz.setsFlag === 'l3_secret_open') {
      audio.playDoorCreak();
      triggerShake(6, 0.45);
    }

    if (pz.triggersChase) {
      activateFinalChase();
    }

    dom.puzzleFeedback.textContent = '✓ MECHANISM UNLOCKED!';
    setTimeout(() => {
      closePuzzleModal();
      showToast(pz.solvedText || 'Puzzle Solved!', 3.6);
      updateHUD();
    }, 520);
  }

  function activateFinalChase() {
    state.chaseActive = true;
    state.lightningFlash = 1.0;
    state.player.battery = Math.min(100, state.player.battery + 35);
    audio.playScare();
    triggerShake(11, 0.7);

    // Enrage existing Librarian and spawn a relentless Shadow Creature ahead on the escape path
    state.enemies.forEach((e) => {
      if (e.type === 'librarian') {
        e.patrolMin = 120;
        e.patrolMax = 3540;
        e.speed = 165;
        e.chaseSpeed = 205;
        e.detectRange = 1200;
        e.aiState = 'chase';
        e.alpha = 0.92;
        e.x = Math.min(3520, state.player.x + 190);
      }
    });
    state.enemies.push(
      createEnemy(
        {
          type: 'shadow',
          x: 1650,
          patrolMin: 180,
          patrolMax: 2900,
          speed: 190,
          detectRange: 400,
        },
        99
      )
    );
  }

  // ---------- Level Clear, Game Over & Victory ----------
  function completeLevel() {
    state.totalRunTime += state.levelTime;
    const lvlId = state.level.id;

    if (!save.completedLevels.includes(lvlId)) {
      save.completedLevels.push(lvlId);
    }
    if (lvlId < LEVELS.length && save.unlockedLevel < lvlId + 1) {
      save.unlockedLevel = lvlId + 1;
    }
    persistSave(save);

    dom.hud.classList.add('hidden');
    dom.dangerVignette.className = 'danger-vignette';

    if (state.level.isFinalLevel) {
      state.mode = 'VICTORY';
      syncTouchVisibility();
      audio.playVictory();
      dom.victoryStats.innerHTML = `
        <span class="stat-chip">Final Chapter Time: ${formatTime(state.levelTime)}</span>
        <span class="stat-chip">Lives Remaining: ${state.player.health}/3</span>
        <span class="stat-chip">Artifact: Research Journal Recovered</span>
      `;
      dom.screenVictory.classList.remove('hidden');
      return;
    }

    state.mode = 'LEVEL_CLEAR';
    syncTouchVisibility();
    audio.playPuzzleSolved();
    dom.clearTitle.textContent = `${state.level.code} COMPLETE`;
    dom.clearStory.textContent = state.level.clearStory;
    dom.clearStats.innerHTML = `
      <span class="stat-chip">Time: ${formatTime(state.levelTime)}</span>
      <span class="stat-chip">Lives: ${state.player.health}/3</span>
      <span class="stat-chip">Battery: ${Math.round(state.player.battery)}%</span>
    `;
    dom.screenClear.classList.remove('hidden');
  }

  function triggerGameOver(reason) {
    state.mode = 'GAME_OVER';
    syncTouchVisibility();
    dom.hud.classList.add('hidden');
    dom.dangerVignette.className = 'danger-vignette';
    audio.playGameOver();
    dom.gameoverReason.textContent = reason;
    dom.screenGameover.classList.remove('hidden');
  }

  function damagePlayer(sourceLabel, enemyRef) {
    const p = state.player;
    if (p.invulnTimer > 0 || state.mode !== 'PLAYING') return;

    p.health -= 1;
    p.invulnTimer = 1.65;
    p.hidden = false;
    p.hidingSpot = null;

    // Knockback away from enemy
    const ex = enemyRef ? enemyRef.x + enemyRef.w / 2 : p.x + 20;
    const dir = p.x + p.w / 2 < ex ? -1 : 1;
    p.vx = dir * 240;
    p.vy = -260;
    p.grounded = false;

    audio.playHurt();
    triggerShake(10, 0.45);
    state.lightningFlash = 0.55;
    spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#ff3b53', 18);
    updateHUD();

    if (p.health <= 0) {
      triggerGameOver(`${sourceLabel} caught you in the midnight darkness.`);
    } else {
      showToast(`⚠ Hit by ${sourceLabel}! (${p.health} lives left)`, 2.0);
    }
  }

  // ---------- Particles ----------
  function spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 110;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 2 + Math.random() * 3,
        alpha: 0.95,
        color,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        ambient: false,
      });
    }
  }

  // ---------- Physics & Update Loop ----------
  function getSolidObstacles() {
    const solids = [...state.level.obstacles];
    if (state.level.secretWalls) {
      for (const sw of state.level.secretWalls) {
        if (!state.flags[sw.flag]) {
          solids.push(sw);
        }
      }
    }
    return solids;
  }

  function update(dt) {
    state.time += dt;
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) dom.toast.classList.add('hidden');
    }

    if (state.mode !== 'PLAYING') return;

    state.levelTime += dt;
    const p = state.player;
    const lvl = state.level;

    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
    if (state.lightningFlash > 0) state.lightningFlash = Math.max(0, state.lightningFlash - dt * 1.9);

    // Toggle flashlight
    if (input.flashlightPressed) {
      input.flashlightPressed = false;
      if (p.battery > 1 || p.flashlightOn) {
        p.flashlightOn = !p.flashlightOn;
        audio.playClick();
        updateHUD();
      } else {
        showToast('Flashlight battery depleted! Find a battery.', 1.6);
      }
    }

    // Battery drain / slow emergency trickle near candles
    if (p.flashlightOn && !p.hidden) {
      p.battery = Math.max(0, p.battery - dt * 1.65);
      if (p.battery <= 0) {
        p.flashlightOn = false;
        showToast('🔦 Flashlight battery ran out!', 2.2);
        updateHUD();
      }
    } else if (!p.flashlightOn && p.battery < 18) {
      p.battery = Math.min(18, p.battery + dt * 1.8);
    }

    // Hide action
    if (input.hidePressed) {
      input.hidePressed = false;
      toggleHide();
    }

    // Interact action
    if (input.interactPressed) {
      input.interactPressed = false;
      handleInteract();
    }

    // Player movement (unless hidden)
    if (p.hidden) {
      // Pressing jump exits hiding cleanly
      if (input.jumpPressed) {
        input.jumpPressed = false;
        toggleHide();
      }
      p.vx = 0;
      p.vy = 0;
    } else {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0) {
        p.vx = moveDir * C.MOVE_SPEED;
        p.facing = moveDir;
      } else {
        p.vx *= Math.pow(0.001, dt);
        if (Math.abs(p.vx) < 4) p.vx = 0;
      }

      if (input.jumpPressed && p.grounded) {
        p.vy = C.JUMP_VEL;
        p.grounded = false;
        audio.playJump();
      }
      input.jumpPressed = false;

      // Gravity
      p.vy = Math.min(820, p.vy + C.GRAVITY * dt);

      const solids = getSolidObstacles();

      // Horizontal Move + Solid Collision
      p.x += p.vx * dt;
      p.x = clamp(p.x, 18, lvl.width - p.w - 18);
      for (const s of solids) {
        if (rectsOverlap(p, s)) {
          if (p.vx > 0) p.x = s.x - p.w;
          else if (p.vx < 0) p.x = s.x + s.w;
          p.vx = 0;
        }
      }

      // Vertical Move + Platform/Floor Collision
      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.grounded = false;

      if (p.y + p.h >= C.GROUND_Y) {
        p.y = C.GROUND_Y - p.h;
        p.vy = 0;
        p.grounded = true;
      }

      // One-way platforms (tables & balconies)
      if (p.vy >= 0) {
        for (const plat of lvl.platforms) {
          const horiz = p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4;
          if (horiz && prevBottom <= plat.y + 8 && p.y + p.h >= plat.y) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.grounded = true;
          }
        }
      }

      // Stand on solid obstacles (broken desks/rubble)
      for (const s of solids) {
        if (rectsOverlap(p, s)) {
          if (p.vy >= 0 && prevBottom <= s.y + 14) {
            p.y = s.y - p.h;
            p.vy = 0;
            p.grounded = true;
          } else if (p.vy < 0) {
            p.y = s.y + s.h;
            p.vy = 0;
          }
        }
      }

      // Walk animation & footsteps
      if (p.grounded && Math.abs(p.vx) > 25) {
        p.walkCycle += dt * 11;
        p.stepTimer -= dt;
        if (p.stepTimer <= 0) {
          p.stepTimer = 0.34;
          audio.playFootstep();
        }
      } else {
        p.walkCycle = 0;
        p.stepTimer = 0.06;
      }

      // Auto-collect batteries on walk-over for smooth gameplay
      for (const item of lvl.items) {
        if (item.type === 'battery' && !state.collectedIds.has(item.id)) {
          const itemBox = { x: item.x - 14, y: item.y - 14, w: 28, h: 28 };
          if (rectsOverlap(p, itemBox)) {
            collectItem(item);
          }
        }
      }

      // In Level 5 chase, reaching the open Main Entrance triggers escape automatically!
      if (lvl.isFinalLevel && state.chaseActive) {
        const d = lvl.door;
        if (p.x <= d.x + d.w) {
          completeLevel();
          return;
        }
      }
    }

    // Smooth camera follow
    const targetCam = clamp(p.x - C.VIEW_W * 0.42 + p.facing * 55, 0, lvl.width - C.VIEW_W);
    state.cameraX += (targetCam - state.cameraX) * Math.min(1, dt * 7);

    // Update nearby prompts
    state.nearbyInteract = findNearbyInteractable();
    state.nearbyHide = findNearbyHidingSpot();
    dom.touchInteract.classList.toggle('highlight-ready', !!state.nearbyInteract);
    dom.touchHide.classList.toggle('highlight-ready', !!state.nearbyHide || p.hidden);

    // Update Enemies & Danger Meter
    updateEnemies(dt);

    // Update Particles & Fog
    updateParticles(dt);

    // Audio heartbeat & eerie chimes
    audio.updateAmbient(dt, state.dangerLevel, true);

    // Vignette & HUD battery refresh
    if (state.dangerLevel > 0.55 || p.health === 1) {
      dom.dangerVignette.className = 'danger-vignette danger-high';
    } else if (state.dangerLevel > 0.2) {
      dom.dangerVignette.className = 'danger-vignette danger-low';
    } else {
      dom.dangerVignette.className = 'danger-vignette';
    }

    // Periodic HUD battery text update
    const pct = Math.round(p.battery);
    dom.hudBatteryFill.style.width = `${pct}%`;
    dom.hudBatteryFill.classList.toggle('low', pct < 25);
    dom.hudBatteryPct.textContent = p.flashlightOn ? `${pct}%` : 'OFF';
  }

  function updateEnemies(dt) {
    const p = state.player;
    const px = p.x + p.w / 2;
    const py = p.y + p.h / 2;
    let closestThreat = 9999;

    for (const e of state.enemies) {
      const ex = e.x + e.w / 2;
      const ey = e.y + e.h / 2;
      const dist = Math.hypot(px - ex, py - ey);

      if (e.type === 'librarian') {
        e.y = e.baseY + Math.sin(state.time * 2.4 + e.x * 0.01) * 9;

        // Phasing in/out of darkness
        if (e.canPhase && e.aiState !== 'chase') {
          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0 && e.aiState === 'patrol') {
            e.aiState = 'vanish';
            e.vanishTimer = 2.2;
            audio.playWhisper();
            spawnBurst(ex, ey, '#72e8d5', 10);
          }
        }

        if (e.aiState === 'vanish') {
          e.vanishTimer -= dt;
          e.alpha = Math.max(0.08, e.alpha - dt * 2.2);
          if (e.vanishTimer <= 0) {
            e.aiState = 'patrol';
            e.phaseTimer = 6 + Math.random() * 5;
            // Reappear safely away from player if too close
            let nextX = e.x + e.dir * 220;
            if (nextX < e.patrolMin || nextX > e.patrolMax) {
              e.dir *= -1;
              nextX = clamp(e.x + e.dir * 180, e.patrolMin, e.patrolMax);
            }
            if (Math.abs(nextX - px) < 160) {
              nextX = clamp(px + (px > (e.patrolMin + e.patrolMax) / 2 ? -240 : 240), e.patrolMin, e.patrolMax);
            }
            e.x = nextX;
            spawnBurst(e.x + e.w / 2, e.y + e.h / 2, '#72e8d5', 12);
          }
          continue;
        }

        e.alpha = Math.min(0.92, e.alpha + dt * 2.5);
        const effectiveRange = p.flashlightOn ? e.detectRange * 1.25 : e.detectRange * 0.72;
        const canSee = !p.hidden && dist < effectiveRange && Math.abs(py - ey) < 190;

        if (canSee || state.chaseActive) {
          if (e.aiState !== 'chase') {
            e.aiState = 'chase';
            e.alertTimer = 1.1;
            audio.playScare();
            triggerShake(6, 0.3);
          }
          const targetDir = px > ex ? 1 : -1;
          e.dir = targetDir;
          e.x = clamp(e.x + targetDir * e.chaseSpeed * dt, e.patrolMin, e.patrolMax);
        } else {
          if (e.aiState === 'chase') {
            e.aiState = 'patrol';
          }
          e.x += e.dir * e.speed * dt;
          if (e.x <= e.patrolMin) {
            e.x = e.patrolMin;
            e.dir = 1;
          } else if (e.x >= e.patrolMax) {
            e.x = e.patrolMax;
            e.dir = -1;
          }
        }

        if (e.alertTimer > 0) e.alertTimer -= dt;
        closestThreat = Math.min(closestThreat, dist);

        if (!p.hidden && rectsOverlap(p, { x: e.x + 5, y: e.y + 6, w: e.w - 10, h: e.h - 10 })) {
          damagePlayer('The Ghost Librarian', e);
        }
      } else if (e.type === 'shadow') {
        if (e.cooldown > 0) {
          e.cooldown -= dt;
          e.alpha = 0.2;
          continue;
        }
        e.alpha = 0.94;
        const canHunt = !p.hidden && dist < e.detectRange;
        if (canHunt) {
          if (e.aiState !== 'hunt') {
            e.aiState = 'hunt';
            audio.playWhisper();
          }
          e.dir = px > ex ? 1 : -1;
          e.x = clamp(e.x + e.dir * e.speed * dt, e.patrolMin, e.patrolMax);
          if (Math.random() < 0.35) {
            spawnBurst(ex, ey + 15, '#120816', 1);
          }
        } else {
          if (e.aiState === 'hunt' && p.hidden) {
            // Player hid! Shadow loses scent and pauses briefly
            e.aiState = 'stalk';
            e.cooldown = 2.4;
            spawnBurst(ex, ey, '#3a1a38', 10);
          }
          e.x += e.dir * (e.speed * 0.48) * dt;
          if (e.x <= e.patrolMin) {
            e.x = e.patrolMin;
            e.dir = 1;
          } else if (e.x >= e.patrolMax) {
            e.x = e.patrolMax;
            e.dir = -1;
          }
        }

        closestThreat = Math.min(closestThreat, dist);
        if (!p.hidden && rectsOverlap(p, { x: e.x + 4, y: e.y + 6, w: e.w - 8, h: e.h - 8 })) {
          damagePlayer('A Shadow Creature', e);
        }
      } else if (e.type === 'book') {
        e.flapPhase += dt * 10;
        e.x += e.dir * e.speed * dt;
        if (e.x <= e.patrolMin) {
          e.x = e.patrolMin;
          e.dir = 1;
        } else if (e.x >= e.patrolMax) {
          e.x = e.patrolMax;
          e.dir = -1;
        }
        // Swoop gently lower near player so player must jump or duck under
        const nearX = Math.abs(px - ex) < 170;
        const targetY = nearX ? C.GROUND_Y - 38 : e.baseY + Math.sin(e.flapPhase * 0.45) * 26;
        e.y += (targetY - e.y) * Math.min(1, dt * 3.8);

        closestThreat = Math.min(closestThreat, dist);
        if (!p.hidden && rectsOverlap(p, e)) {
          damagePlayer('A Haunted Book', e);
        }
      }
    }

    state.dangerLevel = clamp(1 - closestThreat / 360, 0, 1);
  }

  function updateParticles(dt) {
    const w = state.level.width;
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.ambient) {
        if (pt.x < 0) pt.x = w;
        if (pt.x > w) pt.x = 0;
        if (pt.y < 50) pt.y = C.GROUND_Y - 20;
        if (pt.y > C.GROUND_Y - 10) pt.y = 60;
      } else {
        pt.life -= dt;
        pt.alpha = Math.max(0, pt.life / pt.maxLife);
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
    }

    for (const fg of state.fogClouds) {
      fg.x += fg.speed * dt;
      if (fg.x > w + 120) fg.x = -fg.w;
    }
  }

  // ---------- Rendering ----------
  function render() {
    ctx.clearRect(0, 0, C.VIEW_W, C.VIEW_H);

    if (!state.level) {
      renderMenuBackdrop();
      return;
    }

    ctx.save();
    // Screen shake offset
    if (state.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * 2 * state.shakeMag;
      const sy = (Math.random() - 0.5) * 2 * state.shakeMag;
      ctx.translate(sx, sy);
    }

    const camX = state.cameraX;
    drawBackground(camX);
    drawEnvironmentProps(camX);
    drawCollectiblesAndNotes(camX);
    drawPlayer(camX);
    drawEnemies(camX);
    drawFogAndParticles(camX);
    drawLightingOverlay(camX);
    drawWorldPrompts(camX);

    if (state.lightningFlash > 0.01) {
      ctx.fillStyle = state.chaseActive
        ? `rgba(210, 28, 48, ${state.lightningFlash * 0.28})`
        : `rgba(215, 230, 255, ${state.lightningFlash * 0.25})`;
      ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    }

    ctx.restore();
  }

  function renderMenuBackdrop() {
    const grad = ctx.createLinearGradient(0, 0, 0, C.VIEW_H);
    grad.addColorStop(0, '#09050c');
    grad.addColorStop(1, '#180c17');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);

    // Subtle gothic silhouettes on main menu canvas
    ctx.fillStyle = '#110913';
    for (let x = 30; x < C.VIEW_W; x += 140) {
      ctx.fillRect(x, 120, 74, 350);
    }
    ctx.fillStyle = '#1b0f1b';
    ctx.fillRect(0, C.GROUND_Y, C.VIEW_W, C.VIEW_H - C.GROUND_Y);

    // Floating candle glow on menu
    const flicker = Math.sin(state.time * 7) * 5;
    const g = ctx.createRadialGradient(480, 270, 10, 480, 270, 220 + flicker);
    g.addColorStop(0, 'rgba(255, 165, 65, 0.22)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
  }

  function drawBackground(camX) {
    const lvl = state.level;
    // Wall gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, C.GROUND_Y);
    wallGrad.addColorStop(0, '#09060c');
    wallGrad.addColorStop(0.55, '#140c18');
    wallGrad.addColorStop(1, '#1d111a');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, C.VIEW_W, C.GROUND_Y);

    // Parallax Gothic Pillars
    ctx.fillStyle = '#0e0812';
    const pillarStep = 240;
    const startPillar = Math.floor((camX * 0.7) / pillarStep) * pillarStep;
    for (let px = startPillar; px < camX * 0.7 + C.VIEW_W + pillarStep; px += pillarStep) {
      const sx = px - camX * 0.7;
      ctx.fillRect(sx, 0, 34, C.GROUND_Y);
      ctx.fillStyle = '#160d1c';
      ctx.fillRect(sx + 6, 0, 6, C.GROUND_Y);
      ctx.fillStyle = '#0e0812';
    }

    // Tall Moonlight Windows
    for (const wx of lvl.windows) {
      const sx = wx - camX;
      if (sx < -160 || sx > C.VIEW_W + 160) continue;
      // Arched window frame
      ctx.fillStyle = '#1b283c';
      ctx.beginPath();
      ctx.arc(sx + 40, 140, 40, Math.PI, 0);
      ctx.lineTo(sx + 80, 290);
      ctx.lineTo(sx, 290);
      ctx.closePath();
      ctx.fill();

      // Mullion crossbars
      ctx.strokeStyle = '#0c0810';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx + 40, 100);
      ctx.lineTo(sx + 40, 290);
      ctx.moveTo(sx, 195);
      ctx.lineTo(sx + 80, 195);
      ctx.stroke();

      // Pale moonlight beam
      const beam = ctx.createLinearGradient(sx, 140, sx + 120, C.GROUND_Y);
      beam.addColorStop(0, 'rgba(130, 175, 225, 0.12)');
      beam.addColorStop(1, 'rgba(130, 175, 225, 0.0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx + 4, 290);
      ctx.lineTo(sx + 76, 290);
      ctx.lineTo(sx + 160, C.GROUND_Y);
      ctx.lineTo(sx - 20, C.GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }

    // Background Tall Bookshelves
    const spineColors = ['#4d171f', '#243c2c', '#3d2c1e', '#583d19', '#2b2238'];
    for (const bx of lvl.bookshelvesBg) {
      const sx = bx - camX;
      if (sx < -140 || sx > C.VIEW_W + 140) continue;
      ctx.fillStyle = '#1b1116';
      ctx.fillRect(sx, 168, 104, C.GROUND_Y - 168);
      ctx.strokeStyle = '#2d1b20';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, 168, 104, C.GROUND_Y - 168);

      for (let sy = 192; sy < C.GROUND_Y - 24; sy += 44) {
        ctx.fillStyle = '#2c1a1d';
        ctx.fillRect(sx + 4, sy + 32, 96, 6);
        for (let k = 0; k < 9; k++) {
          ctx.fillStyle = spineColors[(bx + sy + k) % spineColors.length];
          const bh = 22 + ((k * 7 + sy) % 8);
          ctx.fillRect(sx + 8 + k * 10, sy + 32 - bh, 8, bh);
        }
      }
    }

    // Cobwebs
    ctx.strokeStyle = 'rgba(210, 210, 220, 0.22)';
    ctx.lineWidth = 1.2;
    for (const cw of lvl.cobwebs) {
      const sx = cw.x - camX;
      if (sx < -100 || sx > C.VIEW_W + 100) continue;
      for (let a = 0; a <= 4; a++) {
        ctx.beginPath();
        ctx.moveTo(sx, cw.y);
        ctx.lineTo(sx + Math.cos((a / 4) * Math.PI * 0.5) * cw.size, cw.y + Math.sin((a / 4) * Math.PI * 0.5) * cw.size);
        ctx.stroke();
      }
      for (let r = 18; r <= cw.size; r += 18) {
        ctx.beginPath();
        ctx.arc(sx, cw.y, r, 0, Math.PI * 0.5);
        ctx.stroke();
      }
    }

    // Wooden Floorboards
    ctx.fillStyle = '#221417';
    ctx.fillRect(0, C.GROUND_Y, C.VIEW_W, C.VIEW_H - C.GROUND_Y);
    ctx.fillStyle = '#331e21';
    ctx.fillRect(0, C.GROUND_Y, C.VIEW_W, 8);
    ctx.strokeStyle = '#130a0c';
    ctx.lineWidth = 2;
    const plankOffset = -(camX % 64);
    for (let x = plankOffset; x < C.VIEW_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, C.GROUND_Y + 8);
      ctx.lineTo(x, C.VIEW_H);
      ctx.stroke();
    }
  }

  function drawEnvironmentProps(camX) {
    const lvl = state.level;

    // Flickering Wall Sconces / Candelabra
    for (const lt of lvl.lights) {
      const sx = lt.x - camX;
      if (sx < -60 || sx > C.VIEW_W + 60) continue;
      ctx.fillStyle = '#473429';
      ctx.fillRect(sx - 3, lt.y + 8, 6, 22);
      ctx.fillStyle = '#e8dec8';
      ctx.fillRect(sx - 2, lt.y - 2, 4, 10);
      const flick = Math.sin(state.time * 14 + lt.x) * 2;
      ctx.fillStyle = '#ff9a2e';
      ctx.beginPath();
      ctx.ellipse(sx, lt.y - 7 + flick * 0.3, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff0a6';
      ctx.fillRect(sx - 1.5, lt.y - 8, 3, 4);
    }

    // Hiding Spots (Cupboards & Bookshelf Alcoves)
    for (const spot of lvl.hidingSpots) {
      const sx = spot.x - camX;
      if (sx < -80 || sx > C.VIEW_W + 80) continue;
      const sy = C.GROUND_Y - spot.h;
      const isNear = state.nearbyHide === spot;

      if (spot.kind === 'cupboard') {
        ctx.fillStyle = '#2d1a15';
        ctx.fillRect(sx, sy, spot.w, spot.h);
        ctx.strokeStyle = isNear ? '#72e8d5' : '#4f2f24';
        ctx.lineWidth = isNear ? 2.5 : 2;
        ctx.strokeRect(sx, sy, spot.w, spot.h);
        // Double door seam & brass knobs
        ctx.beginPath();
        ctx.moveTo(sx + spot.w / 2, sy + 6);
        ctx.lineTo(sx + spot.w / 2, sy + spot.h - 4);
        ctx.stroke();
        ctx.fillStyle = '#d9a441';
        ctx.fillRect(sx + spot.w / 2 - 6, sy + spot.h * 0.5, 3, 5);
        ctx.fillRect(sx + spot.w / 2 + 3, sy + spot.h * 0.5, 3, 5);
      } else {
        ctx.fillStyle = '#1f131b';
        ctx.fillRect(sx, sy, spot.w, spot.h);
        ctx.strokeStyle = isNear ? '#72e8d5' : '#4a2e3c';
        ctx.lineWidth = isNear ? 2.5 : 2;
        ctx.strokeRect(sx, sy, spot.w, spot.h);
        // Shadow recess inside alcove
        ctx.fillStyle = '#09050a';
        ctx.fillRect(sx + 8, sy + 12, spot.w - 16, spot.h - 14);
      }
    }

    // Platforms (Tables & Balconies)
    for (const plat of lvl.platforms) {
      const sx = plat.x - camX;
      if (sx + plat.w < -20 || sx > C.VIEW_W + 20) continue;
      if (plat.kind === 'table') {
        ctx.fillStyle = '#4a2b20';
        ctx.fillRect(sx, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#331c15';
        ctx.fillRect(sx + 10, plat.y + plat.h, 10, C.GROUND_Y - (plat.y + plat.h));
        ctx.fillRect(sx + plat.w - 20, plat.y + plat.h, 10, C.GROUND_Y - (plat.y + plat.h));
      } else {
        ctx.fillStyle = '#3e2323';
        ctx.fillRect(sx, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#5c3632';
        ctx.fillRect(sx, plat.y, plat.w, 4);
        // Ornate railing posts
        ctx.fillStyle = '#29171a';
        for (let rx = sx + 12; rx < sx + plat.w - 8; rx += 34) {
          ctx.fillRect(rx, plat.y - 22, 4, 22);
        }
        ctx.fillRect(sx, plat.y - 22, plat.w, 4);
      }
    }

    // Solid Obstacles (Broken Desks & Fallen Rubble)
    for (const ob of lvl.obstacles) {
      const sx = ob.x - camX;
      if (sx + ob.w < -20 || sx > C.VIEW_W + 20) continue;
      if (ob.kind === 'desk') {
        ctx.fillStyle = '#47281e';
        ctx.fillRect(sx, ob.y, ob.w, 12);
        ctx.fillStyle = '#321b14';
        ctx.fillRect(sx + 4, ob.y + 12, 12, ob.h - 12);
        ctx.fillRect(sx + ob.w - 16, ob.y + 12, 12, ob.h - 12);
        ctx.strokeStyle = '#633a2c';
        ctx.strokeRect(sx, ob.y, ob.w, ob.h);
      } else {
        ctx.fillStyle = '#362d38';
        ctx.fillRect(sx, ob.y + 10, ob.w, ob.h - 10);
        ctx.fillStyle = '#4c404f';
        ctx.fillRect(sx + 8, ob.y, ob.w - 18, 16);
      }
    }

    // Secret Passage Wall (slides open when flag set)
    if (lvl.secretWalls) {
      for (const sw of lvl.secretWalls) {
        if (state.flags[sw.flag]) continue;
        const sx = sw.x - camX;
        ctx.fillStyle = '#241318';
        ctx.fillRect(sx, sw.y, sw.w, sw.h);
        ctx.strokeStyle = '#c92a3e';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, sw.y, sw.w, sw.h);
        for (let row = sw.y + 34; row < sw.y + sw.h - 20; row += 42) {
          ctx.fillStyle = '#3c2026';
          ctx.fillRect(sx + 4, row, sw.w - 8, 5);
          ctx.fillStyle = '#6c1f2c';
          ctx.fillRect(sx + 8, row - 20, 9, 20);
          ctx.fillStyle = '#254a36';
          ctx.fillRect(sx + 20, row - 22, 9, 22);
          ctx.fillStyle = '#8b6423';
          ctx.fillRect(sx + 32, row - 18, 9, 18);
        }
      }
    }

    // Exit Door
    const d = lvl.door;
    const dx = d.x - camX;
    const dy = C.GROUND_Y - d.h;
    const doorOpen =
      (!d.requiresItem || state.collectedIds.has(d.requiresItem)) &&
      (!d.requiresAllFlags || d.requiresAllFlags.every((f) => state.flags[f]));

    ctx.fillStyle = doorOpen ? '#243a2b' : '#2f1419';
    ctx.fillRect(dx, dy, d.w, d.h);
    ctx.strokeStyle = doorOpen ? '#72e8d5' : '#a62639';
    ctx.lineWidth = 3;
    ctx.strokeRect(dx, dy, d.w, d.h);

    // Door arch & handle
    ctx.fillStyle = doorOpen ? '#ffcf70' : '#8a662b';
    ctx.fillRect(dx + d.w - 14, dy + d.h * 0.52, 6, 10);
    ctx.fillStyle = doorOpen ? 'rgba(114, 232, 213, 0.25)' : 'rgba(201, 42, 62, 0.2)';
    ctx.fillRect(dx + 8, dy + 10, d.w - 16, 36);
  }

  function drawCollectiblesAndNotes(camX) {
    const lvl = state.level;
    const bob = Math.sin(state.time * 4) * 4;

    // Lore Notes (parchment stand)
    for (const note of lvl.notes) {
      const sx = note.x - camX;
      if (sx < -40 || sx > C.VIEW_W + 40) continue;
      ctx.fillStyle = '#4e3524';
      ctx.fillRect(sx - 3, note.y - 34, 6, 34);
      ctx.fillStyle = state.readNotes.has(note.id) ? '#bfa882' : '#f4e0b5';
      ctx.fillRect(sx - 11, note.y - 44, 22, 16);
      // Subtle glow pulse if unread
      if (!state.readNotes.has(note.id)) {
        ctx.strokeStyle = 'rgba(240, 178, 84, 0.75)';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 13, note.y - 46, 26, 20);
      }
    }

    // Puzzle Pedestals / Mechanisms
    for (const pz of lvl.puzzles) {
      const sx = pz.x - camX;
      if (sx < -50 || sx > C.VIEW_W + 50) continue;
      const solved = state.solvedPuzzles.has(pz.id);
      ctx.fillStyle = '#2d2433';
      ctx.fillRect(sx - 18, pz.y - 54, 36, 54);
      ctx.strokeStyle = solved ? '#72e8d5' : '#f0b254';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 18, pz.y - 54, 36, 54);
      ctx.fillStyle = solved ? '#72e8d5' : '#f0b254';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(solved ? '✓' : '❖', sx, pz.y - 26);
    }

    // Collectible Items
    for (const item of lvl.items) {
      if (state.collectedIds.has(item.id)) continue;
      const sx = item.x - camX;
      if (sx < -40 || sx > C.VIEW_W + 40) continue;
      const iy = item.y + bob;

      // Halo
      const g = ctx.createRadialGradient(sx, iy, 2, sx, iy, 22);
      g.addColorStop(0, item.type === 'battery' ? 'rgba(114,232,213,0.45)' : 'rgba(255,207,112,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, iy, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.icon, sx, iy);
    }
  }

  function drawPlayer(camX) {
    const p = state.player;
    const sx = Math.round(p.x - camX);
    const sy = Math.round(p.y);

    if (p.hidden) {
      // Faint silhouette inside hiding spot
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#72e8d5';
      ctx.fillRect(sx + 6, sy + 12, p.w - 12, p.h - 14);
      ctx.restore();
      return;
    }

    // Invulnerability blink
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) return;

    ctx.save();
    ctx.translate(sx + p.w / 2, sy);
    ctx.scale(p.facing, 1);

    const legSwing = p.grounded ? Math.sin(p.walkCycle) * 5 : 4;

    // Legs
    ctx.fillStyle = '#1b1622';
    ctx.fillRect(-7 + legSwing * 0.5, 34, 6, 18);
    ctx.fillRect(2 - legSwing * 0.5, 34, 6, 18);

    // Boots
    ctx.fillStyle = '#33201c';
    ctx.fillRect(-8 + legSwing * 0.5, 47, 8, 5);
    ctx.fillRect(1 - legSwing * 0.5, 47, 8, 5);

    // Trench coat torso
    ctx.fillStyle = '#3c2b36';
    ctx.fillRect(-10, 15, 20, 22);
    ctx.fillStyle = '#5c343f'; // scarf/collar
    ctx.fillRect(-8, 14, 16, 5);

    // Head
    ctx.fillStyle = '#e2bfa2';
    ctx.fillRect(-7, 2, 14, 13);
    // Hair / Hat brim
    ctx.fillStyle = '#20151d';
    ctx.fillRect(-9, 0, 18, 5);
    ctx.fillRect(-6, -4, 12, 4);
    // Eye
    ctx.fillStyle = '#160d14';
    ctx.fillRect(3, 6, 2, 3);

    // Arm & Flashlight
    ctx.fillStyle = '#4c3643';
    ctx.fillRect(2, 19, 11, 5);
    ctx.fillStyle = '#8b93a6';
    ctx.fillRect(10, 18, 8, 5);
    if (p.flashlightOn) {
      ctx.fillStyle = '#ffe999';
      ctx.fillRect(17, 18, 3, 5);
    }

    ctx.restore();
  }

  function drawEnemies(camX) {
    for (const e of state.enemies) {
      const sx = e.x - camX;
      if (sx < -120 || sx > C.VIEW_W + 120) continue;

      ctx.save();
      if (e.type === 'librarian') {
        ctx.globalAlpha = e.alpha;
        const cx = sx + e.w / 2;
        const cy = e.y;

        // Spectral outer aura
        const aura = ctx.createRadialGradient(cx, cy + 28, 4, cx, cy + 28, 46);
        aura.addColorStop(0, e.aiState === 'chase' ? 'rgba(255,59,83,0.45)' : 'rgba(114,232,213,0.34)');
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy + 28, 46, 0, Math.PI * 2);
        ctx.fill();

        // Tattered floating robes
        ctx.fillStyle = e.aiState === 'chase' ? '#4a1220' : '#1f363d';
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy + 16);
        ctx.lineTo(cx + 16, cy + 16);
        ctx.lineTo(cx + 20, cy + e.h);
        ctx.lineTo(cx + 6, cy + e.h - 8);
        ctx.lineTo(cx, cy + e.h);
        ctx.lineTo(cx - 8, cy + e.h - 7);
        ctx.lineTo(cx - 19, cy + e.h);
        ctx.closePath();
        ctx.fill();

        // Ghostly pale head & hood
        ctx.fillStyle = '#bfeae5';
        ctx.beginPath();
        ctx.arc(cx, cy + 12, 11, 0, Math.PI * 2);
        ctx.fill();

        // Hollow glowing eyes
        ctx.fillStyle = e.aiState === 'chase' ? '#ff2a46' : '#081216';
        ctx.fillRect(cx - 5, cy + 10, 3, 4);
        ctx.fillRect(cx + 2, cy + 10, 3, 4);

        if (e.alertTimer > 0 || e.aiState === 'chase') {
          ctx.fillStyle = '#ff3b53';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', cx, cy - 8);
        }
      } else if (e.type === 'shadow') {
        ctx.globalAlpha = e.alpha;
        const cx = sx + e.w / 2;
        const sy = e.y;

        // Writhing pitch-black form
        ctx.fillStyle = '#050208';
        ctx.beginPath();
        ctx.ellipse(cx, sy + 30, 15, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, sy + 10, 10, 0, Math.PI * 2);
        ctx.fill();

        // Crimson eyes
        ctx.fillStyle = '#ff2244';
        ctx.fillRect(cx - 5, sy + 8, 3, 3);
        ctx.fillRect(cx + 2, sy + 8, 3, 3);
      } else if (e.type === 'book') {
        const cx = sx + e.w / 2;
        const cy = e.y + e.h / 2;
        const wing = Math.sin(e.flapPhase) * 9;

        // Left & Right flapping cover wings
        ctx.fillStyle = '#5f1926';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx - 16, cy - 8 - wing);
        ctx.lineTo(cx - 14, cy + 6 - wing * 0.4);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + 16, cy - 8 - wing);
        ctx.lineTo(cx + 14, cy + 6 - wing * 0.4);
        ctx.closePath();
        ctx.fill();

        // Glowing rune spine
        ctx.fillStyle = '#f0b254';
        ctx.fillRect(cx - 2, cy - 6, 4, 12);
      }
      ctx.restore();
    }
  }

  function drawFogAndParticles(camX) {
    // Low creeping fog
    for (const fg of state.fogClouds) {
      const sx = fg.x - camX;
      if (sx + fg.w < -40 || sx > C.VIEW_W + 40) continue;
      ctx.fillStyle = `rgba(185, 200, 220, ${fg.alpha})`;
      ctx.beginPath();
      ctx.ellipse(sx + fg.w / 2, fg.y, fg.w / 2, fg.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dust & burst particles
    for (const pt of state.particles) {
      const sx = pt.x - camX;
      if (sx < -10 || sx > C.VIEW_W + 10) continue;
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(sx, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawLightingOverlay(camX) {
    const lvl = state.level;
    const p = state.player;

    lightCtx.clearRect(0, 0, C.VIEW_W, C.VIEW_H);
    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.fillStyle = `rgba(4, 2, 8, ${lvl.ambientDarkness})`;
    lightCtx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);

    // Punch out warm candle lights & flashlight beam
    lightCtx.globalCompositeOperation = 'destination-out';

    for (const lt of lvl.lights) {
      const sx = lt.x - camX;
      if (sx < -lt.radius || sx > C.VIEW_W + lt.radius) continue;
      const flick = Math.sin(state.time * 9 + lt.x * 0.1) * 7;
      const r = lt.radius + flick;
      const g = lightCtx.createRadialGradient(sx, lt.y, 12, sx, lt.y, r);
      g.addColorStop(0, 'rgba(0,0,0,0.92)');
      g.addColorStop(0.55, 'rgba(0,0,0,0.42)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lightCtx.fillStyle = g;
      lightCtx.beginPath();
      lightCtx.arc(sx, lt.y, r, 0, Math.PI * 2);
      lightCtx.fill();
    }

    // Subtle personal lantern aura around player so player is never totally lost
    const px = p.x + p.w / 2 - camX;
    const py = p.y + 22;
    const auraR = p.hidden ? 62 : 95;
    const pAura = lightCtx.createRadialGradient(px, py, 8, px, py, auraR);
    pAura.addColorStop(0, 'rgba(0,0,0,0.85)');
    pAura.addColorStop(1, 'rgba(0,0,0,0)');
    lightCtx.fillStyle = pAura;
    lightCtx.beginPath();
    lightCtx.arc(px, py, auraR, 0, Math.PI * 2);
    lightCtx.fill();

    // Directional Flashlight Cone
    if (p.flashlightOn && !p.hidden && p.battery > 0) {
      const beamLen = 330;
      const spread = 115;
      const startX = px + p.facing * 12;
      const endX = startX + p.facing * beamLen;

      const beamGrad = lightCtx.createRadialGradient(startX, py, 10, startX, py, beamLen);
      beamGrad.addColorStop(0, 'rgba(0,0,0,0.98)');
      beamGrad.addColorStop(0.7, 'rgba(0,0,0,0.68)');
      beamGrad.addColorStop(1, 'rgba(0,0,0,0)');

      lightCtx.fillStyle = beamGrad;
      lightCtx.beginPath();
      lightCtx.moveTo(startX, py - 10);
      lightCtx.lineTo(endX, py - spread);
      lightCtx.lineTo(endX, py + spread);
      lightCtx.lineTo(startX, py + 10);
      lightCtx.closePath();
      lightCtx.fill();
    }

    // Composite darkness mask onto main canvas
    ctx.drawImage(lightCanvas, 0, 0);
  }

  function drawWorldPrompts(camX) {
    if (state.player.hidden) return;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';

    if (state.nearbyInteract) {
      const d = state.nearbyInteract.data;
      const tx = (d.x + (d.w ? d.w / 2 : 0)) - camX;
      const ty = (d.y ? d.y - 54 : C.GROUND_Y - 135);
      drawPromptPill(tx, ty, `[E / USE] ${state.nearbyInteract.label}`, '#f0b254');
    } else if (state.nearbyHide) {
      const s = state.nearbyHide;
      const tx = s.x + s.w / 2 - camX;
      const ty = C.GROUND_Y - s.h - 14;
      drawPromptPill(tx, ty, `[H / HIDE] ${s.label}`, '#72e8d5');
    }
  }

  function drawPromptPill(x, y, text, borderColor) {
    const padX = 10;
    const textW = ctx.measureText(text).width;
    const boxW = textW + padX * 2;
    const bx = clamp(x - boxW / 2, 10, C.VIEW_W - boxW - 10);
    const by = clamp(y, 58, C.VIEW_H - 90);

    ctx.fillStyle = 'rgba(12, 7, 16, 0.9)';
    ctx.fillRect(bx, by, boxW, 24);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, boxW, 24);
    ctx.fillStyle = borderColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + boxW / 2, by + 12.5);
  }

  // ---------- Input Wiring (Keyboard + Multi-Touch) ----------
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(code)) {
      e.preventDefault();
    }
    audio.init();

    if (code === 'Escape') {
      if (state.mode === 'PLAYING') pauseGame();
      else if (state.mode === 'PAUSED') resumeGame();
      return;
    }

    if (state.mode !== 'PLAYING') return;

    if (code === 'ArrowLeft' || code === 'KeyA') input.left = true;
    if (code === 'ArrowRight' || code === 'KeyD') input.right = true;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (!e.repeat) input.jumpPressed = true;
    }
    if (code === 'KeyE' && !e.repeat) input.interactPressed = true;
    if (code === 'KeyH' && !e.repeat) input.hidePressed = true;
    if (code === 'KeyF' && !e.repeat) input.flashlightPressed = true;
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') input.left = false;
    if (code === 'ArrowRight' || code === 'KeyD') input.right = false;
  });

  function bindHoldButton(btn, onDown, onUp) {
    const down = (e) => {
      e.preventDefault();
      audio.init();
      btn.classList.add('active');
      onDown();
    };
    const up = (e) => {
      e.preventDefault();
      btn.classList.remove('active');
      onUp();
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
  }

  function bindTapButton(btn, onTap) {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.init();
      btn.classList.add('active');
      onTap();
    });
    const clear = () => btn.classList.remove('active');
    btn.addEventListener('pointerup', clear);
    btn.addEventListener('pointercancel', clear);
    btn.addEventListener('pointerleave', clear);
  }

  bindHoldButton(
    dom.touchLeft,
    () => { input.left = true; },
    () => { input.left = false; }
  );
  bindHoldButton(
    dom.touchRight,
    () => { input.right = true; },
    () => { input.right = false; }
  );
  bindTapButton(dom.touchJump, () => { input.jumpPressed = true; });
  bindTapButton(dom.touchInteract, () => { input.interactPressed = true; });
  bindTapButton(dom.touchHide, () => { input.hidePressed = true; });
  bindTapButton(dom.touchFlashlight, () => { input.flashlightPressed = true; });

  // ---------- Menu & Modal Button Handlers ----------
  function pauseGame() {
    if (state.mode !== 'PLAYING') return;
    state.mode = 'PAUSED';
    input.left = false;
    input.right = false;
    syncTouchVisibility();
    dom.pauseLevelLabel.textContent = `${state.level.code} — ${state.level.title}`;
    dom.screenPause.classList.remove('hidden');
  }

  function resumeGame() {
    if (state.mode !== 'PAUSED') return;
    dom.screenPause.classList.add('hidden');
    state.mode = 'PLAYING';
    syncTouchVisibility();
  }

  function toggleSound() {
    audio.init();
    save.soundEnabled = !save.soundEnabled;
    audio.setEnabled(save.soundEnabled);
    persistSave(save);
    syncSoundButtons();
  }

  function toggleFullscreen() {
    const docEl = document.documentElement;
    if (!document.fullscreenElement) {
      if (docEl.requestFullscreen) {
        docEl.requestFullscreen().catch(() => {});
      }
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  dom.btnDismissRotate.addEventListener('click', () => {
    dom.rotateOverlay.classList.add('dismissed');
  });

  dom.btnPlay.addEventListener('click', () => {
    audio.init();
    audio.playClick();
    startLevel(0);
  });

  dom.btnContinue.addEventListener('click', () => {
    audio.init();
    audio.playClick();
    startLevel(save.unlockedLevel - 1);
  });

  dom.btnLevels.addEventListener('click', () => {
    audio.init();
    audio.playClick();
    buildLevelSelect();
    dom.screenMenu.classList.add('hidden');
    dom.screenLevels.classList.remove('hidden');
  });

  dom.btnLevelsBack.addEventListener('click', () => {
    audio.playClick();
    dom.screenLevels.classList.add('hidden');
    dom.screenMenu.classList.remove('hidden');
  });

  dom.btnHowto.addEventListener('click', () => {
    audio.init();
    audio.playClick();
    dom.screenMenu.classList.add('hidden');
    dom.screenHowto.classList.remove('hidden');
  });

  dom.btnHowtoBack.addEventListener('click', () => {
    audio.playClick();
    dom.screenHowto.classList.add('hidden');
    dom.screenMenu.classList.remove('hidden');
  });

  dom.btnSettings.addEventListener('click', () => {
    audio.init();
    audio.playClick();
    syncSettingsUI();
    dom.screenMenu.classList.add('hidden');
    dom.screenSettings.classList.remove('hidden');
  });

  dom.btnSettingsBack.addEventListener('click', () => {
    audio.playClick();
    dom.screenSettings.classList.add('hidden');
    dom.screenMenu.classList.remove('hidden');
  });

  dom.btnSettingSound.addEventListener('click', toggleSound);
  dom.btnMenuSound.addEventListener('click', toggleSound);
  dom.btnHudSound.addEventListener('click', toggleSound);
  dom.btnPauseSound.addEventListener('click', toggleSound);

  dom.sliderVolume.addEventListener('input', (e) => {
    const val = Number(e.target.value) / 100;
    save.volume = val;
    audio.setVolume(val);
    persistSave(save);
  });

  dom.btnSettingTouch.addEventListener('click', () => {
    const order = ['auto', 'on', 'off'];
    const idx = (order.indexOf(save.touchMode) + 1) % order.length;
    save.touchMode = order[idx];
    persistSave(save);
    syncSettingsUI();
    syncTouchVisibility();
  });

  dom.btnSettingShake.addEventListener('click', () => {
    save.shakeEnabled = !save.shakeEnabled;
    persistSave(save);
    syncSettingsUI();
  });

  dom.btnResetSave.addEventListener('click', () => {
    save = {
      unlockedLevel: 1,
      completedLevels: [],
      soundEnabled: save.soundEnabled,
      volume: save.volume,
      touchMode: save.touchMode,
      shakeEnabled: save.shakeEnabled,
    };
    persistSave(save);
    syncSettingsUI();
    showToast('Saved progress reset.', 2.0);
  });

  dom.btnMenuFullscreen.addEventListener('click', toggleFullscreen);
  dom.btnHudFullscreen.addEventListener('click', toggleFullscreen);
  dom.btnHudPause.addEventListener('click', pauseGame);
  dom.btnResume.addEventListener('click', resumeGame);
  dom.btnRestartLevel.addEventListener('click', () => startLevel(state.levelIndex));
  dom.btnPauseMenu.addEventListener('click', showMenuScreen);

  dom.btnNoteClose.addEventListener('click', closeNoteModal);
  dom.btnPuzzleCancel.addEventListener('click', closePuzzleModal);
  dom.btnPuzzleReset.addEventListener('click', () => {
    if (state.activeModalPuzzle) {
      audio.playClick();
      initPuzzleUI(state.activeModalPuzzle);
    }
  });

  dom.btnNextLevel.addEventListener('click', () => {
    audio.playClick();
    startLevel(state.levelIndex + 1);
  });
  dom.btnClearMenu.addEventListener('click', showMenuScreen);

  dom.btnRetry.addEventListener('click', () => {
    audio.playClick();
    startLevel(state.levelIndex);
  });
  dom.btnGameoverMenu.addEventListener('click', showMenuScreen);

  dom.btnPlayAgain.addEventListener('click', () => {
    audio.playClick();
    startLevel(0);
  });
  dom.btnVictoryLevels.addEventListener('click', () => {
    audio.playClick();
    hideAllOverlays();
    buildLevelSelect();
    dom.screenLevels.classList.remove('hidden');
  });
  dom.btnVictoryMenu.addEventListener('click', showMenuScreen);

  // ---------- Main Animation Loop ----------
  let lastTs = performance.now();
  function gameLoop(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  // Expose lightweight debug hook for automated verification without affecting gameplay
  window.__HAUNTED_LIBRARY__ = {
    getState: () => state,
    startLevel,
  };

  showMenuScreen();
  requestAnimationFrame(gameLoop);
})();
