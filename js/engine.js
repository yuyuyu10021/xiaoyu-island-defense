// 《小鱼岛守卫战 · Word Knight》俯视角动作塔防引擎（纯 ESM）
// 涵盖：资源预加载与 Switch 卡通矢量兜底、1:1 等比自适应画布、Y-Sorting、
// 元气骑士自动索敌/近战月牙斩/前滚翻/彩虹潮汐大招、白天学词悬赏、8基座建造升级附魔、夜晚 Boids 绕障怪潮与第3夜Boss战

import { WORLD_CONFIG, DIFFICULTIES, BUILDINGS, BUILD_PADS, ENEMY_ARCHETYPES } from '../data/catalog.js';

const FALLBACK_WORDS = [
  { id: 'fb-ruler', en: 'ruler', zh: '尺子', tricky: 'u', unitId: 'g3s1-u1' },
  { id: 'fb-pencil', en: 'pencil', zh: '铅笔', tricky: 'ci', unitId: 'g3s1-u1' },
  { id: 'fb-eraser', en: 'eraser', zh: '橡皮', tricky: 'ra', unitId: 'g3s1-u1' },
  { id: 'fb-crayon', en: 'crayon', zh: '蜡笔', tricky: 'ay', unitId: 'g3s1-u1' },
  { id: 'fb-apple', en: 'apple', zh: '苹果', tricky: 'pp', unitId: 'g3s2-u5' },
  { id: 'fb-banana', en: 'banana', zh: '香蕉', tricky: 'na', unitId: 'g3s2-u5' },
  { id: 'fb-tiger', en: 'tiger', zh: '老虎', tricky: 'i', unitId: 'g3s1-u4' },
  { id: 'fb-rabbit', en: 'rabbit', zh: '兔子', tricky: 'bb', unitId: 'g3s1-u4' },
  { id: 'fb-water', en: 'water', zh: '水', tricky: 'wa', unitId: 'g3s1-u5' },
  { id: 'fb-school', en: 'school', zh: '学校', tricky: 'ch', unitId: 'g3s1-u1' },
];

const INK_PALETTE = ['#38BDF8', '#F97316', '#84CC16', '#A78BFA', '#FB7185', '#FACC15'];

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function dist2(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return dx * dx + dy * dy;
}

function isImgReady(img) {
  return Boolean(img && !img._failed && img.complete && img.naturalWidth > 0);
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function createGameEngine({ canvas, memory, audio, input, callbacks = {} }) {
  if (!canvas) {
    throw new Error('createGameEngine requires a canvas element');
  }
  const ctx = canvas.getContext('2d');

  // ---------- 1. 资源预加载与容错 ----------
  const assets = {
    heroRun: [],
    heroAction: [],
    heroPortrait: null,
    slime: [],
    imp: [],
    boss: [],
    props: [],
    buildings: [],
    buildingsLv3: [],
    grassTile: null,
    grassPattern: null,
  };
  let totalAssetCount = 0;
  let loadedAssetCount = 0;

  function loadImage(src, onLoaded) {
    totalAssetCount += 1;
    const img = new Image();
    img._failed = false;
    img.onload = () => {
      loadedAssetCount += 1;
      if (onLoaded) onLoaded(img);
    };
    img.onerror = () => {
      img._failed = true;
    };
    img.src = src;
    return img;
  }

  for (let i = 1; i <= 4; i++) {
    assets.heroRun.push(loadImage(`assets/sprites/hero/run-${i}.png`));
    assets.heroAction.push(loadImage(`assets/sprites/hero/action-${i}.png`));
    assets.slime.push(loadImage(`assets/sprites/enemies/slime-${i}.png`));
    assets.imp.push(loadImage(`assets/sprites/enemies/imp-${i}.png`));
    assets.boss.push(loadImage(`assets/sprites/enemies/boss-${i}.png`));
    assets.props.push(loadImage(`assets/sprites/props/props-${i}.png`));
    assets.buildings.push(loadImage(`assets/sprites/buildings/bld-${i}.png`));
    assets.buildingsLv3.push(loadImage(`assets/sprites/buildings/bld-lv3-${i}.png`));
  }
  assets.heroPortrait = loadImage('assets/sprites/hero/portrait.png');
  assets.grassTile = loadImage('assets/bg/island-grass-tile.jpg', (img) => {
    try {
      assets.grassPattern = ctx.createPattern(img, 'repeat');
    } catch {
      assets.grassPattern = null;
    }
  });

  // ---------- 2. 视口 Resize 与 1:1 相机 ----------
  let viewW = 0;
  let viewH = 0;
  let dpr = 1;
  let camZoom = 1;
  let camX = WORLD_CONFIG.baseX;
  let camY = WORLD_CONFIG.baseY;
  let shakeMag = 0;

  function resize() {
    const host = canvas.parentElement || canvas;
    const cw = host.clientWidth || canvas.clientWidth;
    const ch = host.clientHeight || canvas.clientHeight;
    if (cw <= 0 || ch <= 0) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = cw;
    viewH = ch;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);

    // 严格 1:1 等比缩放：桌面/iPad 原生 1:1，小屏竖屏适当缩小视野缩放保证看清周围且零压扁
    const minDim = Math.min(viewW, viewH);
    camZoom = minDim >= 680 ? 1 : Math.max(0.58, minDim / 680);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas.parentElement || canvas);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- 3. 静态海岛地形装饰 ----------
  const decorFlowers = [];
  const decorProps = [];
  (function initIslandDecor() {
    const margin = WORLD_CONFIG.coastMargin + 70;
    const w = WORLD_CONFIG.width;
    const h = WORLD_CONFIG.height;
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 95; i++) {
      const fx = margin + nextRand() * (w - margin * 2);
      const fy = margin + nextRand() * (h - margin * 2);
      if (dist2(fx, fy, WORLD_CONFIG.baseX, WORLD_CONFIG.baseY) < 180 * 180) continue;
      decorFlowers.push({
        x: fx,
        y: fy,
        kind: i % 3,
        color: i % 4 === 0 ? '#FFFFFF' : i % 4 === 1 ? '#FDE047' : i % 4 === 2 ? '#FB7185' : '#93C5FD',
        size: 4 + nextRand() * 4,
      });
    }

    // 外围生态装饰物（避开基地、8 基座和主通路）
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2 + 0.15;
      const rx = 740 + (i % 3) * 140;
      const ry = 520 + (i % 2) * 90;
      const px = clamp(WORLD_CONFIG.baseX + Math.cos(angle) * rx, margin + 20, w - margin - 20);
      const py = clamp(WORLD_CONFIG.baseY + Math.sin(angle) * ry, margin + 20, h - margin - 20);
      decorProps.push({
        x: px,
        y: py,
        spriteIdx: i % 2 === 0 ? 0 : 2, // 仅使用常态树 props-1 与常态水晶 props-3
        scale: 0.9 + (i % 3) * 0.12,
      });
    }
  })();

  // ---------- 4. 游戏核心状态 ----------
  let rafId = 0;
  let lastTimestamp = 0;
  let destroyed = false;
  let running = false;
  let paused = false;
  let worldTime = 0;
  let hitstopTimer = 0;
  let hudSyncTimer = 0;
  let nightAlpha = 0;

  let currentDiff = DIFFICULTIES.standard;
  let currentOpts = {};
  let nextEntityId = 1;

  const state = {
    day: 1,
    phase: 'day', // 'day' | 'night' | 'victory' | 'defeat'
    phaseTimer: 45,
    wood: 20,
    crystal: 15,
    combo: 0,
    maxCombo: 0,
    ultCharge: 0,
    wordsLearnedCount: 0,
    buildingsBuilt: 0,
    recentMasteredWord: '',
    bountyWord: null,
    recentWordIds: [],
    lastPadSignature: '',
  };

  const base = {
    x: WORLD_CONFIG.baseX,
    y: WORLD_CONFIG.baseY,
    radius: WORLD_CONFIG.baseRadius,
    hp: WORLD_CONFIG.baseMaxHp,
    maxHp: WORLD_CONFIG.baseMaxHp,
    flashTimer: 0,
  };

  const hero = {
    x: WORLD_CONFIG.baseX,
    y: WORLD_CONFIG.baseY + 110,
    radius: WORLD_CONFIG.heroRadius,
    hp: WORLD_CONFIG.heroMaxHp,
    maxHp: WORLD_CONFIG.heroMaxHp,
    facing: 1, // 1 right, -1 left
    aimAngle: 0,
    moving: false,
    animTime: 0,
    fireTimer: 0,
    actionTimer: 0,
    rollTimer: 0,
    rollCooldown: 0,
    rollDirX: 1,
    rollDirY: 0,
    invulnTimer: 0,
    flashTimer: 0,
    isDead: false,
    respawnTimer: 0,
    afterimages: [],
  };

  let pads = BUILD_PADS.map((pad) => ({ pad, building: null }));
  let activePad = null;
  let lockedTarget = null;
  let dayTargets = [];
  let enemies = [];
  let lootDrops = [];
  let projectiles = [];
  let slashArcs = [];
  let shockwaves = [];
  let particles = [];
  let popups = [];

  const waveCtrl = {
    spawnTimer: 0,
    spawnInterval: 2.2,
    spawnedCount: 0,
    bossSpawned: false,
    bossDefeated: false,
  };

  // ---------- 5. 词库读取与悬赏抽取 ----------
  function getWordPool() {
    if (Array.isArray(currentOpts.words) && currentOpts.words.length >= 3) {
      return currentOpts.words;
    }
    try {
      if (typeof memory?.getAllWords === 'function') {
        const list = memory.getAllWords(currentOpts.packId);
        if (Array.isArray(list) && list.length >= 3) return list;
      }
      if (typeof memory?.getWords === 'function') {
        const list = memory.getWords(currentOpts.packId);
        if (Array.isArray(list) && list.length >= 3) return list;
      }
      if (typeof memory?.selectRoundWords === 'function') {
        const list = memory.selectRoundWords(currentOpts.unitId || null, 45);
        if (Array.isArray(list) && list.length >= 3) return list;
      }
      if (Array.isArray(memory?.words) && memory.words.length >= 3) {
        return memory.words;
      }
    } catch {
      // 忽略外部 memory 读取异常，退回兜底词表
    }
    return FALLBACK_WORDS;
  }

  function pickBountySet() {
    if (typeof memory?.pickBountyWord === 'function' && typeof memory?.pickDistractors === 'function') {
      try {
        const chosen = memory.pickBountyWord(currentOpts.unitScope || 'all', state.recentWordIds);
        if (chosen && chosen.id && chosen.en) {
          const distractors = memory.pickDistractors(chosen, 2, currentOpts.unitScope || 'all');
          if (Array.isArray(distractors) && distractors.length >= 2) {
            return { bountyWord: chosen, distractors };
          }
        }
      } catch {
        // fallback below
      }
    }

    if (typeof memory?.pickBountySet === 'function') {
      try {
        const res = memory.pickBountySet(state.recentWordIds);
        if (res && res.bountyWord && Array.isArray(res.distractors) && res.distractors.length >= 2) {
          return res;
        }
      } catch {
        // fallback below
      }
    }

    const pool = getWordPool();
    const recentSet = new Set(state.recentWordIds);
    const candidates = pool.filter((w) => w && w.en && !recentSet.has(w.id));
    const usable = candidates.length >= 3 ? candidates : pool;

    // 优先 FSRS 待复习/错词
    const scored = usable.map((w) => {
      let priority = Math.random() * 2;
      try {
        const cs = memory?.getCardState?.(w.id);
        if (cs) {
          if (cs.lapses > 0) priority += 4;
          if (cs.due && new Date(cs.due).getTime() <= Date.now()) priority += 3;
          if ((cs.reps || 0) === 0) priority += 1.5;
        }
      } catch {
        // ignore
      }
      return { word: w, priority };
    });
    scored.sort((a, b) => b.priority - a.priority);

    const topN = Math.min(5, scored.length);
    const chosen = scored[Math.floor(Math.random() * topN)].word;

    const others = pool.filter(
      (w) => w && w.en && w.id !== chosen.id && w.en.toLowerCase() !== chosen.en.toLowerCase(),
    );
    // 优先同单元或相近字母长度作为易混干扰项
    others.sort((a, b) => {
      const aSame = a.unitId === chosen.unitId ? -3 : 0;
      const bSame = b.unitId === chosen.unitId ? -3 : 0;
      const aLen = Math.abs(a.en.length - chosen.en.length);
      const bLen = Math.abs(b.en.length - chosen.en.length);
      return (aSame + aLen + Math.random() * 2) - (bSame + bLen + Math.random() * 2);
    });

    const distractors = others.slice(0, 2);
    while (distractors.length < 2) {
      distractors.push(FALLBACK_WORDS[(distractors.length + 3) % FALLBACK_WORDS.length]);
    }

    return { bountyWord: chosen, distractors };
  }

  function clampToIsland(x, y, pad = 28) {
    const m = WORLD_CONFIG.coastMargin + pad;
    return {
      x: clamp(x, m, WORLD_CONFIG.width - m),
      y: clamp(y, m, WORLD_CONFIG.height - m),
    };
  }

  function spawnDayTargetsForBounty() {
    dayTargets = [];
    const { bountyWord, distractors } = pickBountySet();
    state.bountyWord = bountyWord;
    state.recentWordIds.push(bountyWord.id);
    if (state.recentWordIds.length > 8) state.recentWordIds.shift();

    const kinds = ['tree', 'crystal', 'word_slime'];
    // 随机打乱正确/干扰槽位
    const entries = [
      { word: bountyWord, isCorrect: true },
      { word: distractors[0], isCorrect: false },
      { word: distractors[1], isCorrect: false },
    ];
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }

    const baseAngle = randRange(0, Math.PI * 2);
    for (let i = 0; i < WORLD_CONFIG.dayTargetCount; i++) {
      const entry = entries[i % entries.length];
      const kind = kinds[(i + state.wordsLearnedCount) % kinds.length];

      // 分布在中圈/外圈（距离基地 290~540px），彼此间隔 >= 230px，远离基地核心且不过远
      let tx = WORLD_CONFIG.baseX;
      let ty = WORLD_CONFIG.baseY;
      for (let attempt = 0; attempt < 24; attempt++) {
        const ang = baseAngle + i * ((Math.PI * 2) / 3) + randRange(-0.38, 0.38);
        const dist = randRange(310, 540);
        const clamped = clampToIsland(
          WORLD_CONFIG.baseX + Math.cos(ang) * dist,
          WORLD_CONFIG.baseY + Math.sin(ang) * dist,
          65,
        );
        const tooCloseToBase = dist2(clamped.x, clamped.y, WORLD_CONFIG.baseX, WORLD_CONFIG.baseY) < 260 * 260;
        const tooCloseToHero = dist2(clamped.x, clamped.y, hero.x, hero.y) < 150 * 150;
        const tooCloseToPad = pads.some((p) => dist2(clamped.x, clamped.y, p.pad.x, p.pad.y) < 95 * 95);
        const tooCloseToOther = dayTargets.some((t) => dist2(clamped.x, clamped.y, t.x, t.y) < 230 * 230);
        tx = clamped.x;
        ty = clamped.y;
        if (!tooCloseToBase && !tooCloseToHero && !tooCloseToPad && !tooCloseToOther) break;
      }

      dayTargets.push({
        id: nextEntityId++,
        kind,
        x: tx,
        y: ty,
        anchorX: tx,
        anchorY: ty,
        wanderAngle: randRange(0, Math.PI * 2),
        facing: tx >= hero.x ? -1 : 1,
        radius: kind === 'word_slime' ? 28 : 34,
        hp: entry.isCorrect ? 42 : 34,
        maxHp: entry.isCorrect ? 42 : 34,
        word: entry.word,
        isCorrect: entry.isCorrect,
        flashTimer: 0,
        stunTimer: 0,
        wobbleTimer: 0,
      });
    }

    callbacks.onBountyChange?.(bountyWord);
    emitStateChange(true);
  }

  // ---------- 6. 特效、飘字与音效助手 ----------
  function spawnParticles(x, y, count, colors = INK_PALETTE, speedMin = 60, speedMax = 210, radius = 5) {
    for (let i = 0; i < count; i++) {
      const ang = randRange(0, Math.PI * 2);
      const spd = randRange(speedMin, speedMax);
      const life = randRange(0.28, 0.58);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(20, 60),
        color: colors[i % colors.length],
        radius: radius * randRange(0.7, 1.35),
        life,
        maxLife: life,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#FFFFFF', scale = 1) {
    popups.push({
      x,
      y,
      vy: -56,
      text,
      color,
      scale,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  function addShake(amount) {
    shakeMag = Math.max(shakeMag, amount);
  }

  function playPickupAudio() {
    try {
      if (typeof audio?.playPickup === 'function') {
        audio.playPickup();
      } else {
        audio?.playSfx?.('success', { volume: 0.45, rate: 1.35 });
      }
    } catch {
      // ignore
    }
  }

  function playComboAudio(combo) {
    try {
      if (typeof audio?.playComboTone === 'function') {
        audio.playComboTone(combo);
      } else if (typeof audio?.playComboNote === 'function') {
        audio.playComboNote(combo);
      } else {
        audio?.playSfx?.('combo', { volume: 0.7 });
      }
    } catch {
      // ignore
    }
  }

  function safeSfx(name, opts) {
    try {
      audio?.playSfx?.(name, opts);
    } catch {
      // ignore
    }
  }

  // ---------- 7. 白天目标结算（正确/错误） ----------
  function spawnLootBurst(x, y, woodTotal, crystalTotal) {
    const woodOrbs = Math.max(2, Math.min(5, Math.ceil(woodTotal / 3)));
    const crystalOrbs = Math.max(2, Math.min(4, Math.ceil(crystalTotal / 3)));

    const splitAmount = (total, n) => {
      const arr = [];
      let rem = total;
      for (let i = 0; i < n; i++) {
        const val = i === n - 1 ? rem : Math.max(1, Math.floor(total / n));
        rem -= val;
        arr.push(val);
      }
      return arr;
    };

    splitAmount(woodTotal, woodOrbs).forEach((val) => {
      const ang = randRange(0, Math.PI * 2);
      const spd = randRange(90, 175);
      lootDrops.push({
        id: nextEntityId++,
        kind: 'wood',
        value: val,
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        bobPhase: randRange(0, Math.PI * 2),
        life: 30,
      });
    });

    splitAmount(crystalTotal, crystalOrbs).forEach((val) => {
      const ang = randRange(0, Math.PI * 2);
      const spd = randRange(90, 175);
      lootDrops.push({
        id: nextEntityId++,
        kind: 'crystal',
        value: val,
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        bobPhase: randRange(0, Math.PI * 2),
        life: 30,
      });
    });
  }

  function autoCollectAllLoot() {
    if (lootDrops.length === 0) return;
    let gained = false;
    for (const d of lootDrops) {
      if (d.kind === 'wood') state.wood += d.value;
      else state.crystal += d.value;
      gained = true;
    }
    lootDrops = [];
    if (gained) {
      playPickupAudio();
      emitStateChange(true);
    }
  }

  function handleCorrectTargetBroken(target) {
    const mult = currentDiff.rewardMult || 1;
    const woodGain = Math.round((target.kind === 'tree' ? 12 : 9) * mult);
    const crystalGain = Math.round((target.kind === 'crystal' ? 10 : 7) * mult);

    // 一半以上即时入袋保证远程射击也有即时反馈，其余化作磁吸掉落物
    const instantWood = Math.ceil(woodGain * 0.55);
    const instantCrystal = Math.ceil(crystalGain * 0.55);
    state.wood += instantWood;
    state.crystal += instantCrystal;

    spawnLootBurst(target.x, target.y, Math.max(2, woodGain - instantWood), Math.max(2, crystalGain - instantCrystal));
    spawnParticles(target.x, target.y, 18, ['#84CC16', '#38BDF8', '#FFC312', '#FFFFFF'], 80, 260, 6);
    addShake(5);

    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.ultCharge = Math.min(100, state.ultCharge + 28);
    state.wordsLearnedCount += 1;
    if (state.bountyWord?.en) {
      state.recentMasteredWord = state.bountyWord.en;
    }

    try {
      memory?.recordReview?.(state.bountyWord.id, true);
    } catch {
      // ignore
    }

    playComboAudio(state.combo);
    spawnPopup(target.x, target.y - 36, `✨ ${target.word.en}!`, '#FFC312', 1.25);
    if (state.combo >= 2) {
      spawnPopup(hero.x, hero.y - 54, `COMBO ×${state.combo}!`, '#84CC16', 1.15);
    }

    callbacks.onCorrectFeedback?.({
      word: state.bountyWord,
      combo: state.combo,
      woodGain,
      crystalGain,
    });

    // 清掉旧目标并刷出下一轮悬赏词
    for (const old of dayTargets) {
      if (old.id !== target.id) {
        spawnParticles(old.x, old.y, 6, ['#E2E8F0', '#BAE6FD'], 40, 110, 4);
      }
    }
    spawnDayTargetsForBounty();
  }

  function handleWrongTargetHit(target) {
    // 主角轻弹开 + 保底留 >= 1 HP 绝不打死
    const dx = hero.x - target.x;
    const dy = hero.y - target.y;
    const d = Math.hypot(dx, dy) || 1;
    const clamped = clampToIsland(hero.x + (dx / d) * 46, hero.y + (dy / d) * 46, hero.radius);
    hero.x = clamped.x;
    hero.y = clamped.y;

    if (hero.hp > 1) {
      hero.hp = Math.max(1, hero.hp - 6);
    }
    hero.flashTimer = 0.28;
    state.combo = 0;

    target.stunTimer = 1.0;
    target.hp = target.maxHp;
    target.flashTimer = 0.35;

    try {
      memory?.recordReview?.(state.bountyWord.id, false);
    } catch {
      // ignore
    }

    safeSfx('error', { volume: 0.65 });
    try {
      audio?.speakWord?.(state.bountyWord.en);
    } catch {
      // ignore
    }

    addShake(4);
    spawnParticles(target.x, target.y, 10, ['#FB7185', '#FDE047', '#CBD5E1'], 60, 180, 5);
    spawnPopup(hero.x, hero.y - 46, `-6 HP · 是 ${state.bountyWord.en}`, '#FB7185', 1.1);

    callbacks.onWrongFeedback?.({
      targetWord: target.word,
      expectedWord: state.bountyWord,
    });
    emitStateChange(true);
  }

  function damageDayTarget(target, dmg) {
    if (!target || target.stunTimer > 0 || target.hp <= 0) return;
    target.hp -= dmg;
    target.flashTimer = 0.12;
    target.wobbleTimer = 0.2;
    spawnParticles(target.x, target.y - 10, 6, INK_PALETTE, 50, 160, 4);
    spawnPopup(target.x + randRange(-14, 14), target.y - 24, `-${Math.round(dmg)}`, '#FFFFFF', 0.9);
    safeSfx('impact', { volume: 0.45, rate: randRange(0.95, 1.15) });

    if (target.hp <= 0) {
      if (target.isCorrect) {
        handleCorrectTargetBroken(target);
      } else {
        handleWrongTargetHit(target);
      }
    }
  }

  // ---------- 8. 8 基座建造 / 升级 / 修复 ----------
  function computePadInfo(padSlot) {
    if (!padSlot) return null;
    const { pad, building } = padSlot;
    if (!building) {
      const recType = pad.hintType || 'turret';
      const cost = BUILDINGS[recType].levels[0];
      return {
        pad,
        building: null,
        recommendedType: recType,
        canBuild: state.wood >= cost.wood && state.crystal >= cost.crystal,
        canUpgrade: false,
        canRepair: false,
        nextCost: { wood: cost.wood, crystal: cost.crystal },
        repairCost: null,
        costsByType: {
          wall: BUILDINGS.wall.levels[0],
          turret: BUILDINGS.turret.levels[0],
          frost: BUILDINGS.frost.levels[0],
        },
      };
    }

    const cfg = BUILDINGS[building.type];
    const currLv = cfg.levels[building.level - 1];
    const nextLv = building.level < 3 ? cfg.levels[building.level] : null;
    const needsRepair = building.hp < building.maxHp;
    const repairCost = needsRepair
      ? {
          wood: Math.max(2, Math.round(currLv.wood * 0.25)),
          crystal: currLv.crystal > 0 ? Math.max(1, Math.round(currLv.crystal * 0.2)) : 0,
        }
      : null;

    return {
      pad,
      building: { ...building },
      recommendedType: building.type,
      canBuild: false,
      canUpgrade: Boolean(nextLv && state.wood >= nextLv.wood && state.crystal >= nextLv.crystal),
      canRepair: Boolean(
        repairCost && state.wood >= repairCost.wood && state.crystal >= repairCost.crystal,
      ),
      nextCost: nextLv ? { wood: nextLv.wood, crystal: nextLv.crystal } : null,
      repairCost,
    };
  }

  function updateActivePad(forceEmit = false) {
    let closest = null;
    let bestD2 = 85 * 85;
    for (const slot of pads) {
      const d2 = dist2(hero.x, hero.y, slot.pad.x, slot.pad.y);
      if (d2 <= bestD2) {
        bestD2 = d2;
        closest = slot;
      }
    }
    activePad = closest;
    const info = computePadInfo(activePad);
    const sig = info
      ? `${info.pad.id}:${info.building ? `${info.building.type}-${info.building.level}-${Math.round(info.building.hp)}` : 'empty'}:${state.wood}:${state.crystal}`
      : 'none';
    if (forceEmit || sig !== state.lastPadSignature) {
      state.lastPadSignature = sig;
      callbacks.onPadNear?.(info);
    }
  }

  function buildAtActivePad(type = 'wall') {
    if (!running || state.phase === 'victory' || state.phase === 'defeat') return false;
    if (!activePad || activePad.building) return false;
    const cfg = BUILDINGS[type];
    if (!cfg) return false;
    const lv1 = cfg.levels[0];
    if (state.wood < lv1.wood || state.crystal < lv1.crystal) {
      spawnPopup(activePad.pad.x, activePad.pad.y - 34, '资源不足!', '#FB7185', 1);
      safeSfx('error', { volume: 0.45 });
      return false;
    }

    state.wood -= lv1.wood;
    state.crystal -= lv1.crystal;
    state.buildingsBuilt += 1;
    activePad.building = {
      type,
      level: 1,
      hp: lv1.hp,
      maxHp: lv1.hp,
      cooldown: 0.15,
      enchantWord: '',
      flashTimer: 0,
    };

    safeSfx('support', { volume: 0.72 });
    spawnParticles(activePad.pad.x, activePad.pad.y, 14, ['#FFC312', cfg.accent, '#FFFFFF'], 60, 190, 5);
    spawnPopup(activePad.pad.x, activePad.pad.y - 36, `建造 ${cfg.name}!`, '#FFC312', 1.1);
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function upgradeActivePad() {
    if (!running || !activePad || !activePad.building) return false;
    const b = activePad.building;
    if (b.level >= 3) return false;
    const cfg = BUILDINGS[b.type];
    const nextLv = cfg.levels[b.level];
    if (state.wood < nextLv.wood || state.crystal < nextLv.crystal) {
      spawnPopup(activePad.pad.x, activePad.pad.y - 34, '升级资源不足!', '#FB7185', 1);
      safeSfx('error', { volume: 0.45 });
      return false;
    }

    state.wood -= nextLv.wood;
    state.crystal -= nextLv.crystal;
    b.level += 1;
    b.maxHp = nextLv.hp;
    b.hp = nextLv.hp;
    if (b.level === 3) {
      b.enchantWord = state.recentMasteredWord || state.bountyWord?.en || 'knight';
    }

    safeSfx('support', { volume: 0.85, rate: 1.15 });
    spawnParticles(activePad.pad.x, activePad.pad.y, 18, ['#FFC312', '#38BDF8', '#84CC16'], 70, 220, 6);
    spawnPopup(
      activePad.pad.x,
      activePad.pad.y - 40,
      b.level === 3 ? `✨ Lv.3 ${b.enchantWord}!` : `⬆️ Lv.${b.level}!`,
      '#FFC312',
      1.15,
    );
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function repairActivePad() {
    if (!running || !activePad || !activePad.building) return false;
    const info = computePadInfo(activePad);
    if (!info?.repairCost) return false;
    if (state.wood < info.repairCost.wood || state.crystal < info.repairCost.crystal) {
      spawnPopup(activePad.pad.x, activePad.pad.y - 34, '修复资源不足!', '#FB7185', 1);
      safeSfx('error', { volume: 0.45 });
      return false;
    }

    state.wood -= info.repairCost.wood;
    state.crystal -= info.repairCost.crystal;
    activePad.building.hp = activePad.building.maxHp;

    safeSfx('support', { volume: 0.65, rate: 1.25 });
    spawnParticles(activePad.pad.x, activePad.pad.y, 10, ['#84CC16', '#FFFFFF'], 50, 150, 5);
    spawnPopup(activePad.pad.x, activePad.pad.y - 34, '🛠️ 已修复!', '#84CC16', 1.05);
    updateActivePad(true);
    emitStateChange(true);
    return true;
  }

  function smartInteractActivePad() {
    if (!activePad) return false;
    if (!activePad.building) {
      return buildAtActivePad(activePad.pad.hintType || 'turret');
    }
    const b = activePad.building;
    if (b.hp < b.maxHp * 0.7 || b.level >= 3) {
      if (repairActivePad()) return true;
    }
    if (b.level < 3 && upgradeActivePad()) return true;
    return repairActivePad();
  }

  // ---------- 9. 夜晚刷怪、Boss 与昼夜流转 ----------
  function spawnEnemy(type, xOverride, yOverride) {
    const arch = ENEMY_ARCHETYPES[type] || ENEMY_ARCHETYPES.slime;
    let sx = xOverride;
    let sy = yOverride;
    if (typeof sx !== 'number' || typeof sy !== 'number') {
      const m = WORLD_CONFIG.coastMargin + 26;
      const edge = Math.floor(Math.random() * 4);
      if (edge === 0) {
        sx = randRange(m + 200, WORLD_CONFIG.width - m - 200);
        sy = m;
      } else if (edge === 1) {
        sx = randRange(m + 200, WORLD_CONFIG.width - m - 200);
        sy = WORLD_CONFIG.height - m;
      } else if (edge === 2) {
        sx = m;
        sy = randRange(m + 140, WORLD_CONFIG.height - m - 140);
      } else {
        sx = WORLD_CONFIG.width - m;
        sy = randRange(m + 140, WORLD_CONFIG.height - m - 140);
      }
    }

    const hpMult = (currentDiff.enemyHpMult || 1) * (1 + (state.day - 1) * 0.14);
    const dmgMult = currentDiff.enemyDmgMult || 1;
    const maxHp = Math.round(arch.hp * hpMult);

    enemies.push({
      id: nextEntityId++,
      type: arch.id,
      name: arch.name,
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      facingLeft: sx >= base.x,
      radius: arch.radius,
      hp: maxHp,
      maxHp,
      speed: arch.speed,
      dmg: Math.round(arch.dmg * dmgMult),
      attackRate: arch.attackRate,
      attackCooldown: randRange(0.2, 0.7),
      range: arch.range,
      woodDrop: arch.woodDrop,
      crystalDrop: arch.crystalDrop,
      hitTimer: 0,
      flashTimer: 0,
      slowTimer: 0,
      slowFactor: 0,
      animTime: randRange(0, 3),
      slamTimer: 4.5,
      slamCharge: 0,
      summonTimer: 6.5,
    });
  }

  function enterNightPhase() {
    autoCollectAllLoot();
    dayTargets = [];
    lockedTarget = null;
    state.phase = 'night';
    state.phaseTimer = currentDiff.nightSec;
    waveCtrl.spawnTimer = 0.6;
    waveCtrl.spawnInterval = state.day === 1 ? 2.1 : state.day === 2 ? 1.55 : 1.35;
    waveCtrl.spawnedCount = 0;
    waveCtrl.bossSpawned = false;
    waveCtrl.bossDefeated = false;

    // 入夜给现存建筑轻微回血并点亮灯火
    for (const slot of pads) {
      if (slot.building) {
        slot.building.hp = Math.min(slot.building.maxHp, slot.building.hp + Math.round(slot.building.maxHp * 0.2));
      }
    }

    safeSfx('shield', { volume: 0.72 });
    callbacks.onPhaseBanner?.({
      day: state.day,
      phase: 'night',
      title: state.day === 3 ? '第 3 夜 · 墨水大魔王来袭！' : `第 ${state.day} 夜 · 守护小鱼基地！`,
      subtitle: state.day === 3 ? '坚持守卫并击败 Boss 即可赢下海岛！' : '防御塔已自动点亮，协助守住海岛！',
    });
    emitStateChange(true);
  }

  function enterDayPhase(dayNum) {
    state.day = dayNum;
    state.phase = 'day';
    state.phaseTimer = currentDiff.daySec;
    enemies = [];
    projectiles = projectiles.filter((p) => p.fromHero);

    if (!hero.isDead) {
      hero.hp = Math.min(hero.maxHp, hero.hp + 25);
    } else {
      hero.isDead = false;
      hero.respawnTimer = 0;
      hero.hp = hero.maxHp;
    }

    spawnDayTargetsForBounty();
    safeSfx('success', { volume: 0.6 });
    callbacks.onPhaseBanner?.({
      day: state.day,
      phase: 'day',
      title: `第 ${state.day} 天 · 阳光收集时刻`,
      subtitle: '砍对悬赏单词树/矿石攒资源，随时加固基地！',
    });
    emitStateChange(true);
  }

  function finishGame(victory) {
    state.phase = victory ? 'victory' : 'defeat';
    running = false;
    safeSfx(victory ? 'success' : 'failure', { volume: 0.85 });
    callbacks.onGameOver?.({
      victory,
      day: state.day,
      wordsLearnedCount: state.wordsLearnedCount,
      maxCombo: state.maxCombo,
      buildingsBuilt: state.buildingsBuilt,
      baseHp: Math.max(0, Math.round(base.hp)),
    });
    emitStateChange(true);
  }

  // ---------- 10. 动作招式：发射、近战月牙斩、翻滚 / 彩虹潮汐大招 ----------
  function findAutoAimTarget() {
    const maxD2 = WORLD_CONFIG.heroRange * WORLD_CONFIG.heroRange;
    let best = null;
    let bestD2 = maxD2;

    if (state.phase === 'day') {
      for (const t of dayTargets) {
        if (t.hp <= 0 || t.stunTimer > 0) continue;
        const d2 = dist2(hero.x, hero.y, t.x, t.y);
        if (d2 <= bestD2) {
          bestD2 = d2;
          best = t;
        }
      }
    } else if (state.phase === 'night') {
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const d2 = dist2(hero.x, hero.y, e.x, e.y);
        if (d2 <= bestD2) {
          bestD2 = d2;
          best = e;
        }
      }
    }
    return best;
  }

  function fireHeroAttack() {
    if (hero.isDead || hero.fireTimer > 0) return;
    hero.fireTimer = WORLD_CONFIG.heroFireInterval;
    hero.actionTimer = 0.2;

    const target = findAutoAimTarget();
    lockedTarget = target;
    let angle = hero.aimAngle;
    if (target) {
      angle = Math.atan2(target.y - hero.y, target.x - hero.x);
      hero.facing = target.x >= hero.x ? 1 : -1;
      hero.aimAngle = angle;
    }

    const muzzleX = hero.x + Math.cos(angle) * 24;
    const muzzleY = hero.y + Math.sin(angle) * 24 - 4;
    const color = INK_PALETTE[(state.combo + Math.floor(worldTime * 8)) % INK_PALETTE.length];

    projectiles.push({
      id: nextEntityId++,
      fromHero: true,
      kind: 'ink_bubble',
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(angle) * 780,
      vy: Math.sin(angle) * 780,
      radius: 9,
      dmg: 22,
      splash: 0,
      color,
      life: 0.62,
      trail: [],
    });

    try {
      audio?.playBubbleLaunch?.('classic');
    } catch {
      safeSfx('type', { volume: 0.35, rate: 1.3 });
    }

    // 近距离 <= 95px 对单词树/矿/近身敌怪挥出亮青月牙斩击波
    let slashed = false;
    if (state.phase === 'day') {
      for (const t of dayTargets) {
        if (t.hp <= 0 || t.stunTimer > 0) continue;
        if (dist2(hero.x, hero.y, t.x, t.y) <= 95 * 95) {
          slashed = true;
          damageDayTarget(t, 18);
          break; // 一次斩击优先劈中最近目标，防止同时误伤旁边的干扰词
        }
      }
    } else if (state.phase === 'night') {
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        if (dist2(hero.x, hero.y, e.x, e.y) <= (95 + e.radius) * (95 + e.radius)) {
          slashed = true;
          damageEnemy(e, 18, true);
        }
      }
    }

    if (slashed) {
      slashArcs.push({
        x: hero.x,
        y: hero.y - 4,
        angle,
        radius: 86,
        life: 0.18,
        maxLife: 0.18,
      });
      hitstopTimer = Math.max(hitstopTimer, 0.02);
    }
  }

  function triggerRollOrUlt() {
    if (!running || hero.isDead || state.phase === 'victory' || state.phase === 'defeat') return false;

    if (state.ultCharge >= 100) {
      state.ultCharge = 0;
      hero.hp = Math.min(hero.maxHp, hero.hp + 15);
      hero.invulnTimer = Math.max(hero.invulnTimer, 0.85);
      hero.actionTimer = 0.35;

      shockwaves.push({
        x: hero.x,
        y: hero.y,
        radius: 24,
        maxRadius: 520,
        color: 'rainbow',
        life: 0.45,
        maxLife: 0.45,
      });

      addShake(11);
      safeSfx('success', { volume: 0.85, rate: 1.1 });
      spawnParticles(hero.x, hero.y, 32, INK_PALETTE, 120, 380, 7);
      spawnPopup(hero.x, hero.y - 50, '🌈 彩虹潮汐! +15 HP', '#FFC312', 1.3);

      if (state.phase === 'night') {
        const snapshot = [...enemies];
        for (const e of snapshot) {
          const d = Math.hypot(e.x - hero.x, e.y - hero.y);
          if (d <= 520) {
            const dmg = e.type === 'boss' ? 140 : 110;
            damageEnemy(e, dmg, true);
            if (e.hp > 0 && e.type !== 'boss') {
              const push = clampToIsland(e.x + ((e.x - hero.x) / (d || 1)) * 70, e.y + ((e.y - hero.y) / (d || 1)) * 70, e.radius);
              e.x = push.x;
              e.y = push.y;
            }
          }
        }
      } else if (state.phase === 'day') {
        const correct = dayTargets.find((t) => t.isCorrect && dist2(hero.x, hero.y, t.x, t.y) <= 520 * 520);
        if (correct) {
          damageDayTarget(correct, 999);
        }
      }
      emitStateChange(true);
      return true;
    }

    if (hero.rollCooldown <= 0 && hero.rollTimer <= 0) {
      const snap = input?.getSnapshot ? input.getSnapshot(false) : { moveX: 0, moveY: 0 };
      let rx = snap.moveX || 0;
      let ry = snap.moveY || 0;
      const len = Math.hypot(rx, ry);
      if (len > 0.1) {
        rx /= len;
        ry /= len;
      } else {
        rx = Math.cos(hero.aimAngle);
        ry = Math.sin(hero.aimAngle);
      }
      hero.rollDirX = rx;
      hero.rollDirY = ry;
      hero.rollTimer = WORLD_CONFIG.heroRollDuration;
      hero.invulnTimer = WORLD_CONFIG.heroRollDuration;
      hero.rollCooldown = WORLD_CONFIG.heroRollCooldown;
      hero.actionTimer = WORLD_CONFIG.heroRollDuration;
      if (Math.abs(rx) > 0.1) hero.facing = rx >= 0 ? 1 : -1;

      safeSfx('reload', { volume: 0.55, rate: 1.3 });
      spawnParticles(hero.x, hero.y + 8, 8, ['#BAE6FD', '#FFFFFF'], 40, 130, 4);
      emitStateChange(true);
      return true;
    }
    return false;
  }

  // ---------- 11. 伤害结算（怪物/主角/建筑/基地） ----------
  function damageEnemy(e, dmg, isBig = false) {
    if (!e || e.hp <= 0) return;
    e.hp -= dmg;
    e.hitTimer = 0.24; // 切换至 frame-3 眩晕圈眼+星星
    e.flashTimer = 0.1;
    spawnParticles(e.x, e.y - 6, isBig ? 10 : 6, ['#38BDF8', '#FFC312', '#FB7185'], 60, 190, 4.5);
    spawnPopup(e.x + randRange(-12, 12), e.y - e.radius - 10, `-${Math.round(dmg)}`, isBig ? '#FFC312' : '#FFFFFF', isBig ? 1.15 : 0.95);
    safeSfx('impact', { volume: 0.45, rate: randRange(0.92, 1.15) });

    if (e.hp <= 0) {
      const idx = enemies.indexOf(e);
      if (idx !== -1) enemies.splice(idx, 1);

      state.ultCharge = Math.min(100, state.ultCharge + (e.type === 'boss' ? 40 : 10));
      const woodDrop = e.woodDrop || 3;
      const crystalDrop = e.crystalDrop || 2;
      spawnLootBurst(e.x, e.y, woodDrop, crystalDrop);
      spawnParticles(e.x, e.y, e.type === 'boss' ? 38 : 16, INK_PALETTE, 80, 280, e.type === 'boss' ? 8 : 5.5);
      addShake(e.type === 'boss' ? 14 : 4);
      if (isBig) hitstopTimer = Math.max(hitstopTimer, 0.025);

      if (e.type === 'boss') {
        waveCtrl.bossDefeated = true;
        spawnPopup(e.x, e.y - 50, '🎉 击败墨水大魔王!', '#FFC312', 1.4);
      }
      if (
        state.day >= WORLD_CONFIG.totalDays &&
        state.phase === 'night' &&
        waveCtrl.bossSpawned &&
        waveCtrl.bossDefeated &&
        enemies.length === 0
      ) {
        finishGame(true);
        return;
      }
      emitStateChange(true);
    }
  }

  function damageHero(dmg) {
    if (hero.isDead || hero.invulnTimer > 0) return;
    hero.hp = Math.max(0, hero.hp - dmg);
    hero.flashTimer = 0.2;
    hero.invulnTimer = 0.35;
    addShake(5);
    safeSfx('hurt', { volume: 0.65 });
    spawnPopup(hero.x, hero.y - 40, `-${Math.round(dmg)}`, '#EF4444', 1.05);

    if (hero.hp <= 0) {
      hero.isDead = true;
      hero.respawnTimer = WORLD_CONFIG.heroRespawnSec;
      hero.x = base.x;
      hero.y = base.y + 96;
      spawnParticles(hero.x, hero.y, 16, ['#38BDF8', '#FFFFFF', '#FFC312'], 60, 180, 5);
      spawnPopup(hero.x, hero.y - 50, '回泉水复活中...', '#38BDF8', 1.15);
    }
    emitStateChange(true);
  }

  function damageBuildingOrBase(target, dmg) {
    if (target === base) {
      base.hp = Math.max(0, base.hp - dmg);
      base.flashTimer = 0.14;
      spawnParticles(base.x + randRange(-30, 30), base.y + randRange(-20, 20), 6, ['#FB7185', '#FDE047'], 50, 140, 4);
      if (base.hp <= 0 && state.phase !== 'defeat') {
        finishGame(false);
      }
      emitStateChange(true);
      return;
    }

    // Building slot
    const slot = pads.find((p) => p.building === target);
    if (!slot) return;
    target.hp -= dmg;
    target.flashTimer = 0.12;
    spawnParticles(slot.pad.x, slot.pad.y, 5, ['#FDBA74', '#94A3B8'], 40, 130, 4);
    if (target.hp <= 0) {
      spawnParticles(slot.pad.x, slot.pad.y, 18, ['#F97316', '#CBD5E1', '#FFFFFF'], 70, 220, 6);
      spawnPopup(slot.pad.x, slot.pad.y - 30, '建筑损毁!', '#FB7185', 1.05);
      slot.building = null;
      updateActivePad(true);
      emitStateChange(true);
    }
  }

  // ---------- 12. 碰撞分离与帧更新 ----------
  function pushOutOfSolid(entityX, entityY, entityR, solidX, solidY, solidR) {
    const dx = entityX - solidX;
    const dy = entityY - solidY;
    const minDist = entityR + solidR;
    const d2 = dx * dx + dy * dy;
    if (d2 < minDist * minDist && d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const push = minDist - d;
      return { x: entityX + (dx / d) * push, y: entityY + (dy / d) * push };
    }
    return { x: entityX, y: entityY };
  }

  function update(dt) {
    worldTime += dt;
    nightAlpha += ((state.phase === 'night' ? 0.45 : 0) - nightAlpha) * Math.min(1, dt * 4);
    shakeMag = Math.max(0, shakeMag - dt * 28);

    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      return;
    }

    // 读取双端输入
    const snap = input?.getSnapshot ? input.getSnapshot(true) : { moveX: 0, moveY: 0 };
    if (snap.speakPressed) speakCurrentWord();
    if (snap.quickBuildSlot === 1) buildAtActivePad('wall');
    else if (snap.quickBuildSlot === 2) buildAtActivePad('turret');
    else if (snap.quickBuildSlot === 3) buildAtActivePad('frost');
    if (snap.buildPressed) smartInteractActivePad();
    if (snap.rollPressed) triggerRollOrUlt();

    // 主角状态更新
    hero.fireTimer = Math.max(0, hero.fireTimer - dt);
    hero.actionTimer = Math.max(0, hero.actionTimer - dt);
    hero.rollCooldown = Math.max(0, hero.rollCooldown - dt);
    hero.invulnTimer = Math.max(0, hero.invulnTimer - dt);
    hero.flashTimer = Math.max(0, hero.flashTimer - dt);

    for (let i = hero.afterimages.length - 1; i >= 0; i--) {
      hero.afterimages[i].life -= dt;
      if (hero.afterimages[i].life <= 0) hero.afterimages.splice(i, 1);
    }

    if (hero.isDead) {
      hero.respawnTimer -= dt;
      if (hero.respawnTimer <= 0) {
        hero.isDead = false;
        hero.hp = hero.maxHp;
        hero.invulnTimer = 1.6;
        spawnParticles(hero.x, hero.y, 18, ['#84CC16', '#38BDF8', '#FFC312'], 70, 210, 5);
        spawnPopup(hero.x, hero.y - 45, '✨ 满血回归!', '#84CC16', 1.2);
      }
    } else {
      if (hero.rollTimer > 0) {
        hero.rollTimer = Math.max(0, hero.rollTimer - dt);
        hero.x += hero.rollDirX * WORLD_CONFIG.heroRollSpeed * dt;
        hero.y += hero.rollDirY * WORLD_CONFIG.heroRollSpeed * dt;
        hero.moving = true;
        hero.afterimages.push({ x: hero.x, y: hero.y, facing: hero.facing, life: 0.16, maxLife: 0.16 });
      } else {
        const moveMag = Math.hypot(snap.moveX, snap.moveY);
        if (moveMag > 0.04) {
          hero.x += snap.moveX * WORLD_CONFIG.heroSpeed * dt;
          hero.y += snap.moveY * WORLD_CONFIG.heroSpeed * dt;
          hero.moving = true;
          hero.animTime += dt * (4 + moveMag * 5);
          if (Math.abs(snap.moveX) > 0.08) hero.facing = snap.moveX >= 0 ? 1 : -1;
          hero.aimAngle = Math.atan2(snap.moveY, snap.moveX);
        } else {
          hero.moving = false;
          hero.animTime += dt * 2;
        }
      }

      // 基地与建筑碰撞推离（保留操作手感的轻推）
      let pos = pushOutOfSolid(hero.x, hero.y, hero.radius, base.x, base.y, base.radius - 6);
      for (const slot of pads) {
        if (slot.building) {
          const bRad = BUILDINGS[slot.building.type].radius - 6;
          pos = pushOutOfSolid(pos.x, pos.y, hero.radius, slot.pad.x, slot.pad.y, bRad);
        }
      }
      const clamped = clampToIsland(pos.x, pos.y, hero.radius);
      hero.x = clamped.x;
      hero.y = clamped.y;

      lockedTarget = findAutoAimTarget();
      if (snap.firing) {
        fireHeroAttack();
      }
    }

    updateActivePad(false);

    // 掉落物磁吸拾取
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      const d = lootDrops[i];
      d.bobPhase += dt * 5;
      d.vx *= Math.pow(0.06, dt);
      d.vy *= Math.pow(0.06, dt);
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      const dd2 = dist2(d.x, d.y, hero.x, hero.y);
      if (!hero.isDead && dd2 <= 240 * 240) {
        const dist = Math.sqrt(dd2) || 1;
        const pull = 560 * (1 - dist / 260 + 0.35);
        d.x += ((hero.x - d.x) / dist) * pull * dt;
        d.y += ((hero.y - d.y) / dist) * pull * dt;
        if (dist <= 28) {
          if (d.kind === 'wood') state.wood += d.value;
          else state.crystal += d.value;
          lootDrops.splice(i, 1);
          playPickupAudio();
          emitStateChange(true);
          continue;
        }
      }
      d.life -= dt;
      if (d.life <= 0) lootDrops.splice(i, 1);
    }

    // 白天逻辑
    if (state.phase === 'day') {
      state.phaseTimer = Math.max(0, state.phaseTimer - dt);
      for (const t of dayTargets) {
        t.flashTimer = Math.max(0, t.flashTimer - dt);
        t.wobbleTimer = Math.max(0, t.wobbleTimer - dt);
        if (t.stunTimer > 0) {
          t.stunTimer -= dt;
          if (t.stunTimer <= 0) {
            // 眩晕结束后刷新位置，避免原地重复误触
            const ang = randRange(0, Math.PI * 2);
            const cl = clampToIsland(t.anchorX + Math.cos(ang) * 90, t.anchorY + Math.sin(ang) * 90, 60);
            if (dist2(cl.x, cl.y, base.x, base.y) > 250 * 250) {
              t.x = cl.x;
              t.y = cl.y;
            }
          }
        } else if (t.kind === 'word_slime') {
          t.wanderAngle += dt * 1.1;
          const nx = t.anchorX + Math.cos(t.wanderAngle) * 56;
          const ny = t.anchorY + Math.sin(t.wanderAngle * 1.3) * 42;
          t.facing = nx >= t.x ? -1 : 1;
          const cl = clampToIsland(nx, ny, 45);
          t.x = cl.x;
          t.y = cl.y;
        }
      }

      if (state.phaseTimer <= 0) {
        enterNightPhase();
      }
    }

    // 夜晚塔防逻辑
    if (state.phase === 'night') {
      state.phaseTimer = Math.max(0, state.phaseTimer - dt);

      // 1) 刷怪与第 3 夜 Boss
      if (state.day === 3 && !waveCtrl.bossSpawned && state.phaseTimer <= currentDiff.nightSec - 2.5) {
        waveCtrl.bossSpawned = true;
        spawnEnemy('boss');
        safeSfx('shield', { volume: 0.85, rate: 0.8 });
        addShake(9);
        spawnPopup(base.x, base.y - 120, '⚠️ 墨水大魔王登场!', '#EF4444', 1.4);
      }

      if (state.phaseTimer > 3.5) {
        waveCtrl.spawnTimer -= dt;
        if (waveCtrl.spawnTimer <= 0) {
          waveCtrl.spawnTimer = waveCtrl.spawnInterval;
          const batch = state.day === 1 ? 1 : state.day === 2 ? (waveCtrl.spawnedCount % 3 === 0 ? 2 : 1) : 2;
          for (let i = 0; i < batch; i++) {
            const type =
              state.day === 1
                ? 'slime'
                : state.day === 2
                  ? Math.random() < 0.42 ? 'imp' : 'slime'
                  : Math.random() < 0.48 ? 'imp' : 'slime';
            spawnEnemy(type);
            waveCtrl.spawnedCount += 1;
          }
        }
      }

      // 2) 防御塔自动索敌开火
      for (const slot of pads) {
        const b = slot.building;
        if (!b) continue;
        b.flashTimer = Math.max(0, b.flashTimer - dt);
        if (b.type === 'wall') continue;

        const cfg = BUILDINGS[b.type];
        const lv = cfg.levels[b.level - 1];
        b.cooldown -= dt;
        if (b.cooldown <= 0 && enemies.length > 0) {
          let bestE = null;
          let bestD2 = lv.range * lv.range;
          for (const e of enemies) {
            const d2 = dist2(slot.pad.x, slot.pad.y, e.x, e.y);
            if (d2 <= bestD2) {
              bestD2 = d2;
              bestE = e;
            }
          }
          if (bestE) {
            b.cooldown = lv.rate;
            if (b.type === 'turret') {
              const ang = Math.atan2(bestE.y - slot.pad.y, bestE.x - slot.pad.x);
              projectiles.push({
                id: nextEntityId++,
                fromHero: false,
                fromBuilding: true,
                kind: 'turret_bolt',
                x: slot.pad.x,
                y: slot.pad.y - 18,
                vx: Math.cos(ang) * 700,
                vy: Math.sin(ang) * 700,
                radius: 7,
                dmg: lv.dmg,
                splash: lv.splash,
                color: b.level >= 3 ? '#FFC312' : '#0284C7',
                life: 0.75,
                trail: [],
              });
            } else if (b.type === 'frost') {
              // 寒冰减速塔：冰霜星环范围伤害 + 减速
              shockwaves.push({
                x: bestE.x,
                y: bestE.y,
                radius: 16,
                maxRadius: lv.splash,
                color: '#38BDF8',
                life: 0.34,
                maxLife: 0.34,
              });
              const targets = [...enemies];
              for (const e of targets) {
                if (dist2(bestE.x, bestE.y, e.x, e.y) <= (lv.splash + e.radius) * (lv.splash + e.radius)) {
                  e.slowTimer = 2.4;
                  e.slowFactor = lv.slow;
                  damageEnemy(e, lv.dmg, false);
                }
              }
            }
          }
        }
      }

      // 3) 怪物寻路、Boids 分离力、障碍切向绕行与攻击
      const eSnapshot = [...enemies];
      for (const e of eSnapshot) {
        if (e.hp <= 0) continue;
        e.animTime += dt * (e.type === 'imp' ? 7 : 5);
        e.hitTimer = Math.max(0, e.hitTimer - dt);
        e.flashTimer = Math.max(0, e.flashTimer - dt);
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (e.slowTimer <= 0) e.slowFactor = 0;
        e.attackCooldown = Math.max(0, e.attackCooldown - dt);

        // Boss 蓄力红圈砸地与召唤小怪
        if (e.type === 'boss') {
          e.summonTimer -= dt;
          if (e.summonTimer <= 0 && enemies.length < 18) {
            e.summonTimer = 7.2;
            spawnEnemy('slime', e.x + randRange(-70, 70), e.y + randRange(-60, 60));
            spawnEnemy('imp', e.x + randRange(-70, 70), e.y + randRange(-60, 60));
            spawnPopup(e.x, e.y - 70, '召唤小怪!', '#A78BFA', 1.15);
          }

          if (e.slamCharge > 0) {
            e.slamCharge -= dt;
            if (e.slamCharge <= 0) {
              // 砸地爆发
              const slamR = 132;
              shockwaves.push({
                x: e.x,
                y: e.y,
                radius: 20,
                maxRadius: slamR,
                color: '#EF4444',
                life: 0.36,
                maxLife: 0.36,
              });
              addShake(10);
              safeSfx('impact', { volume: 0.8, rate: 0.7 });
              if (!hero.isDead && dist2(hero.x, hero.y, e.x, e.y) <= slamR * slamR) {
                damageHero(Math.round(e.dmg * 1.25));
              }
              if (dist2(base.x, base.y, e.x, e.y) <= (slamR + base.radius) * (slamR + base.radius)) {
                damageBuildingOrBase(base, Math.round(e.dmg * 1.25));
              }
              for (const slot of pads) {
                if (slot.building && dist2(slot.pad.x, slot.pad.y, e.x, e.y) <= (slamR + 36) * (slamR + 36)) {
                  damageBuildingOrBase(slot.building, Math.round(e.dmg * 1.25));
                }
              }
            }
            continue; // 蓄力期间原地不动
          }

          e.slamTimer -= dt;
          if (e.slamTimer <= 0) {
            e.slamTimer = 5.4;
            e.slamCharge = 1.35;
            spawnPopup(e.x, e.y - 68, '⚠️ 蓄力重击!', '#EF4444', 1.2);
            continue;
          }
        }

        // 目标优先级：近身主角 < 150px -> 阻路城墙/近距离建筑 -> 基地
        let targetObj = base;
        let targetX = base.x;
        let targetY = base.y;
        let targetRadius = base.radius;

        const heroD2 = !hero.isDead ? dist2(e.x, e.y, hero.x, hero.y) : Infinity;
        if (heroD2 < 150 * 150) {
          targetObj = hero;
          targetX = hero.x;
          targetY = hero.y;
          targetRadius = hero.radius;
        } else {
          let bestScore = Math.hypot(base.x - e.x, base.y - e.y);
          for (const slot of pads) {
            if (!slot.building) continue;
            const d = Math.hypot(slot.pad.x - e.x, slot.pad.y - e.y);
            // 城墙自带 -70 优先级吸引仇恨；仅当建筑明显比基地近或处于阻路半区时转火
            const score = d + (slot.building.type === 'wall' ? -70 : 0);
            if (d < 260 && score < bestScore) {
              bestScore = score;
              targetObj = slot.building;
              targetX = slot.pad.x;
              targetY = slot.pad.y;
              targetRadius = BUILDINGS[slot.building.type].radius;
            }
          }
        }

        const dx = targetX - e.x;
        const dy = targetY - e.y;
        const distToTarget = Math.hypot(dx, dy) || 1;
        e.facingLeft = dx <= 0;

        if (distToTarget <= targetRadius + e.range) {
          // 攻击目标
          if (e.attackCooldown <= 0) {
            e.attackCooldown = e.attackRate;
            if (e.type === 'imp') {
              const ang = Math.atan2(dy, dx);
              projectiles.push({
                id: nextEntityId++,
                fromHero: false,
                kind: 'enemy_ink',
                x: e.x,
                y: e.y - 8,
                vx: Math.cos(ang) * 340,
                vy: Math.sin(ang) * 340,
                radius: 7,
                dmg: e.dmg,
                splash: 0,
                color: '#9333EA',
                life: 1.0,
                trail: [],
              });
            } else {
              if (targetObj === hero) damageHero(e.dmg);
              else damageBuildingOrBase(targetObj, e.dmg);
            }
          }
        } else {
          // Seek + Boids 同伴分离 + 障碍圆切向绕行 Steering
          let steerX = dx / distToTarget;
          let steerY = dy / distToTarget;

          // Boids 分离力
          let sepX = 0;
          let sepY = 0;
          for (const other of enemies) {
            if (other === e) continue;
            const ox = e.x - other.x;
            const oy = e.y - other.y;
            const minSep = e.radius + other.radius + 14;
            const od2 = ox * ox + oy * oy;
            if (od2 > 0.001 && od2 < minSep * minSep) {
              const od = Math.sqrt(od2);
              const weight = (minSep - od) / minSep;
              sepX += (ox / od) * weight * 1.45;
              sepY += (oy / od) * weight * 1.45;
            }
          }

          // 障碍圆切向绕行（避免卡死在非目标建筑边缘）
          let avoidX = 0;
          let avoidY = 0;
          for (const slot of pads) {
            if (!slot.building || slot.building === targetObj) continue;
            const bRad = BUILDINGS[slot.building.type].radius;
            const ax = e.x - slot.pad.x;
            const ay = e.y - slot.pad.y;
            const safeR = e.radius + bRad + 22;
            const ad2 = ax * ax + ay * ay;
            if (ad2 > 0.001 && ad2 < safeR * safeR) {
              const ad = Math.sqrt(ad2);
              const nx = ax / ad;
              const ny = ay / ad;
              // 取切向向量与外推向量结合，保证顺滑绕开
              const tx = -ny;
              const ty = nx;
              const side = tx * steerX + ty * steerY >= 0 ? 1 : -1;
              avoidX += nx * 0.9 + tx * side * 1.1;
              avoidY += ny * 0.9 + ty * side * 1.1;
            }
          }

          steerX += sepX + avoidX;
          steerY += sepY + avoidY;
          const sLen = Math.hypot(steerX, steerY) || 1;
          const curSpeed = e.speed * (1 - e.slowFactor);
          e.x += (steerX / sLen) * curSpeed * dt;
          e.y += (steerY / sLen) * curSpeed * dt;

          const clamped = clampToIsland(e.x, e.y, e.radius);
          e.x = clamped.x;
          e.y = clamped.y;
        }
      }

      // 4) 夜晚结束判定
      if (state.day < WORLD_CONFIG.totalDays) {
        if (state.phaseTimer <= 0) {
          // 黎明到来，剩余零散小怪退散
          for (const straggler of enemies) {
            spawnParticles(straggler.x, straggler.y, 8, ['#BAE6FD', '#FFFFFF'], 40, 120, 4);
          }
          enterDayPhase(state.day + 1);
        }
      } else {
        // 第 3 夜：Boss 被击败且时间到或全场清零 -> 胜利
        if (waveCtrl.bossSpawned && waveCtrl.bossDefeated) {
          if (enemies.length === 0 || state.phaseTimer <= 0) {
            enemies = [];
            finishGame(true);
            return;
          }
        }
      }
    }

    // 子弹更新
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        projectiles.splice(i, 1);
        continue;
      }

      if (p.fromHero || p.fromBuilding) {
        let hit = false;
        if (p.fromHero && state.phase === 'day') {
          for (const t of dayTargets) {
            if (t.hp <= 0 || t.stunTimer > 0) continue;
            if (dist2(p.x, p.y, t.x, t.y) <= (p.radius + t.radius) * (p.radius + t.radius)) {
              damageDayTarget(t, p.dmg);
              hit = true;
              break;
            }
          }
        } else if (state.phase === 'night') {
          for (const e of enemies) {
            if (e.hp <= 0) continue;
            if (dist2(p.x, p.y, e.x, e.y) <= (p.radius + e.radius) * (p.radius + e.radius)) {
              if (p.splash > 0) {
                const snapE = [...enemies];
                for (const other of snapE) {
                  if (dist2(p.x, p.y, other.x, other.y) <= (p.splash + other.radius) * (p.splash + other.radius)) {
                    damageEnemy(other, other === e ? p.dmg : Math.round(p.dmg * 0.55), other === e);
                  }
                }
              } else {
                damageEnemy(e, p.dmg, false);
              }
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          projectiles.splice(i, 1);
        }
      } else {
        // 敌方弹幕
        if (!hero.isDead && dist2(p.x, p.y, hero.x, hero.y) <= (p.radius + hero.radius) * (p.radius + hero.radius)) {
          damageHero(p.dmg);
          projectiles.splice(i, 1);
          continue;
        }
        if (dist2(p.x, p.y, base.x, base.y) <= (p.radius + base.radius) * (p.radius + base.radius)) {
          damageBuildingOrBase(base, p.dmg);
          projectiles.splice(i, 1);
          continue;
        }
        for (const slot of pads) {
          if (!slot.building) continue;
          const bRad = BUILDINGS[slot.building.type].radius;
          if (dist2(p.x, p.y, slot.pad.x, slot.pad.y) <= (p.radius + bRad) * (p.radius + bRad)) {
            damageBuildingOrBase(slot.building, p.dmg);
            projectiles.splice(i, 1);
            break;
          }
        }
      }
    }

    // 剑气、冲击波、粒子、飘字衰减
    for (let i = slashArcs.length - 1; i >= 0; i--) {
      slashArcs[i].life -= dt;
      if (slashArcs[i].life <= 0) slashArcs.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      const t = 1 - s.life / s.maxLife;
      s.radius = 20 + (s.maxRadius - 20) * t;
      if (s.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 240 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.y += pp.vy * dt;
      pp.vy *= Math.pow(0.2, dt);
      pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }
    base.flashTimer = Math.max(0, base.flashTimer - dt);

    // 相机平滑跟随
    const halfWorldW = viewW / (2 * camZoom);
    const halfWorldH = viewH / (2 * camZoom);
    let targetCamX = hero.x;
    let targetCamY = hero.y;
    if (halfWorldW * 2 >= WORLD_CONFIG.width) {
      targetCamX = WORLD_CONFIG.width * 0.5;
    } else {
      targetCamX = clamp(targetCamX, halfWorldW - 30, WORLD_CONFIG.width - halfWorldW + 30);
    }
    if (halfWorldH * 2 >= WORLD_CONFIG.height) {
      targetCamY = WORLD_CONFIG.height * 0.5;
    } else {
      targetCamY = clamp(targetCamY, halfWorldH - 30, WORLD_CONFIG.height - halfWorldH + 30);
    }
    camX += (targetCamX - camX) * Math.min(1, dt * 8);
    camY += (targetCamY - camY) * Math.min(1, dt * 8);

    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.14) {
      hudSyncTimer = 0;
      emitStateChange(false);
    }
  }

  // ---------- 13. Switch 卡通矢量兜底与渲染管线 ----------
  function drawShadow(x, y, rx, ry) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpriteOrFallback(img, x, y, size, flipX, fallbackFn, flash = false) {
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);

    if (isImgReady(img)) {
      if (flash) {
        ctx.filter = 'brightness(1.68) contrast(1.08)';
      }
      ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
      if (flash) {
        ctx.filter = 'none';
      }
    } else {
      fallbackFn(flash);
    }
    ctx.restore();
  }

  function drawIslandWorld() {
    const w = WORLD_CONFIG.width;
    const h = WORLD_CONFIG.height;
    const m = WORLD_CONFIG.coastMargin;

    // 1. 晴空海面背景
    const seaGrad = ctx.createLinearGradient(0, 0, 0, h);
    seaGrad.addColorStop(0, '#38BDF8');
    seaGrad.addColorStop(0.5, '#0EA5E9');
    seaGrad.addColorStop(1, '#0284C7');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, w, h);

    // 海面波纹动画
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const waveOffset = Math.sin(worldTime * 1.8) * 14;
    for (let wy = 70; wy < h; wy += 140) {
      for (let wx = 70; wx < w; wx += 220) {
        if (wx > m + 20 && wx < w - m - 20 && wy > m + 20 && wy < h - m - 20) continue;
        ctx.beginPath();
        ctx.arc(wx + waveOffset, wy, 26, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. 白色浪花海岸线
    const foamExpand = 14 + Math.sin(worldTime * 3) * 5;
    drawRoundedRectPath(ctx, m - foamExpand, m - foamExpand, w - (m - foamExpand) * 2, h - (m - foamExpand) * 2, 190);
    ctx.fillStyle = 'rgba(240, 249, 255, 0.82)';
    ctx.fill();

    // 3. 金色沙滩
    drawRoundedRectPath(ctx, m, m, w - m * 2, h - m * 2, 175);
    ctx.fillStyle = '#FDE68A';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();

    // 4. 内圈绿草地（tile 贴图或高亮草地兜底）
    const gm = m + 42;
    ctx.save();
    drawRoundedRectPath(ctx, gm, gm, w - gm * 2, h - gm * 2, 145);
    ctx.clip();
    if (assets.grassPattern) {
      ctx.fillStyle = assets.grassPattern;
      ctx.fillRect(gm, gm, w - gm * 2, h - gm * 2);
    } else {
      ctx.fillStyle = '#7ED957';
      ctx.fillRect(gm, gm, w - gm * 2, h - gm * 2);
      // 轻质草皮网格质感
      ctx.fillStyle = 'rgba(132, 204, 22, 0.35)';
      for (let gx = gm; gx < w - gm; gx += 120) {
        for (let gy = gm; gy < h - gm; gy += 120) {
          if (((gx + gy) / 120) % 2 === 0) {
            ctx.fillRect(gx, gy, 120, 120);
          }
        }
      }
    }
    ctx.restore();

    // 草地边描边
    drawRoundedRectPath(ctx, gm, gm, w - gm * 2, h - gm * 2, 145);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#65A30D';
    ctx.stroke();

    // 5. 小花小草装饰
    for (const fl of decorFlowers) {
      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.size * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. 温暖砂石小路（基地广场连向 8 个基座）
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 42;
    for (const slot of pads) {
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(slot.pad.x, slot.pad.y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 34;
    for (const slot of pads) {
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(slot.pad.x, slot.pad.y);
      ctx.stroke();
    }
    ctx.restore();

    // 7. 中央圆形石板基地广场
    ctx.save();
    ctx.beginPath();
    ctx.arc(base.x, base.y, 165, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#D97706';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(base.x, base.y, 126, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 12]);
    ctx.stroke();
    ctx.restore();

    // 8. 8 个基座圆盘
    const padImg = assets.buildingsLv3[3]; // bld-lv3-4.png
    const padImgReady = padImg && padImg.complete && !padImg._failed && padImg.naturalWidth > 0;
    for (const slot of pads) {
      const isNear = activePad === slot;
      ctx.save();
      if (padImgReady && !slot.building) {
        const s = isNear ? 92 : 82;
        ctx.drawImage(padImg, slot.pad.x - s / 2, slot.pad.y - s / 2, s, s);
        if (isNear) {
          ctx.beginPath();
          ctx.arc(slot.pad.x, slot.pad.y, 44, 0, Math.PI * 2);
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#F97316';
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.arc(slot.pad.x, slot.pad.y, 40, 0, Math.PI * 2);
        ctx.fillStyle = isNear ? '#FEF08A' : '#E2E8F0';
        ctx.fill();
        ctx.lineWidth = isNear ? 4.5 : 3;
        ctx.strokeStyle = isNear ? '#F97316' : '#64748B';
        if (!slot.building) ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (!slot.building) {
          ctx.fillStyle = isNear ? '#EA580C' : '#475569';
          ctx.font = '700 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const hintIcon = BUILDINGS[slot.pad.hintType]?.icon || '+';
          ctx.fillText(hintIcon, slot.pad.x, slot.pad.y);
        }
      }
      ctx.restore();
    }
  }

  function drawAimAndLockOn() {
    if (hero.isDead || !lockedTarget) return;
    const tx = lockedTarget.x;
    const ty = lockedTarget.y;
    const isNight = state.phase === 'night';
    const color = isNight ? '#F97316' : '#38BDF8';

    ctx.save();
    // 细虚线瞄准指引
    ctx.beginPath();
    ctx.moveTo(hero.x, hero.y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = isNight ? 'rgba(249, 115, 22, 0.45)' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 目标脚下动态旋转锁定圈
    const r = (lockedTarget.radius || 28) + 12 + Math.sin(worldTime * 8) * 3;
    ctx.translate(tx, ty + 8);
    ctx.rotate(worldTime * 2.8);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r, i * (Math.PI / 2) + 0.18, i * (Math.PI / 2) + Math.PI / 2 - 0.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBaseEntity() {
    drawShadow(base.x, base.y + 38, 66, 22);
    const img = assets.buildings[0]; // bld-1.png
    drawSpriteOrFallback(
      img,
      base.x,
      base.y - 12,
      148,
      false,
      (flash) => {
        // Switch 潮玩小鱼城堡兜底
        ctx.fillStyle = flash ? '#FFFFFF' : '#F8FAFC';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 4;
        drawRoundedRectPath(ctx, -50, -34, 100, 74, 18);
        ctx.fill();
        ctx.stroke();

        // 天蓝屋顶
        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.moveTo(-60, -28);
        ctx.lineTo(0, -68);
        ctx.lineTo(60, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 小鱼徽章
        ctx.fillStyle = '#FFC312';
        ctx.beginPath();
        ctx.arc(0, 4, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      },
      base.flashTimer > 0,
    );

    // 基地头顶血条
    const bw = 110;
    const ratio = clamp(base.hp / base.maxHp, 0, 1);
    ctx.save();
    drawRoundedRectPath(ctx, base.x - bw / 2, base.y - 96, bw, 12, 6);
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    drawRoundedRectPath(ctx, base.x - bw / 2 + 2, base.y - 94, (bw - 4) * ratio, 8, 4);
    ctx.fillStyle = ratio > 0.4 ? '#84CC16' : '#EF4444';
    ctx.fill();
    ctx.restore();
  }

  function drawBuildingEntity(slot) {
    const b = slot.building;
    const { x, y } = slot.pad;
    const cfg = BUILDINGS[b.type];
    drawShadow(x, y + 22, 34, 12);

    const bIdx = b.type === 'wall' ? 1 : b.type === 'turret' ? 2 : 3; // bld-2/3/4
    const lv3Idx = b.type === 'wall' ? 0 : b.type === 'turret' ? 1 : 2; // bld-lv3-1/2/3
    const img = b.level >= 3 ? assets.buildingsLv3[lv3Idx] : assets.buildings[bIdx];

    drawSpriteOrFallback(
      img,
      x,
      y - 10,
      b.level >= 3 ? 88 : 78,
      false,
      (flash) => {
        ctx.fillStyle = flash ? '#FFFFFF' : cfg.accent;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3.5;
        if (b.type === 'wall') {
          drawRoundedRectPath(ctx, -28, -22, 56, 46, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(-18, -12, 36, 10);
        } else if (b.type === 'turret') {
          drawRoundedRectPath(ctx, -24, -18, 48, 42, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFC312';
          ctx.beginPath();
          ctx.arc(0, -18, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          drawRoundedRectPath(ctx, -24, -16, 48, 40, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#BAE6FD';
          ctx.beginPath();
          ctx.moveTo(0, -40);
          ctx.lineTo(18, -14);
          ctx.lineTo(-18, -14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      },
      b.flashTimer > 0,
    );

    // 等级标记与血条
    ctx.save();
    if (b.hp < b.maxHp) {
      const bw = 54;
      const ratio = clamp(b.hp / b.maxHp, 0, 1);
      drawRoundedRectPath(ctx, x - bw / 2, y - 56, bw, 8, 4);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      drawRoundedRectPath(ctx, x - bw / 2 + 1.5, y - 54.5, (bw - 3) * ratio, 5, 2.5);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
    }

    // Lv3 满级单词附魔小绶带
    if (b.level >= 3 && b.enchantWord) {
      const floatY = y - 66 + Math.sin(worldTime * 3.5 + x) * 3;
      const label = `✨ ${b.enchantWord}`;
      ctx.font = '800 13px sans-serif';
      const tw = ctx.measureText(label).width + 16;
      drawRoundedRectPath(ctx, x - tw / 2, floatY - 12, tw, 22, 11);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1E293B';
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, floatY - 1);
    }
    ctx.restore();
  }

  function drawHeroEntity() {
    if (hero.isDead) {
      // 复活倒计时光环
      ctx.save();
      ctx.beginPath();
      ctx.arc(hero.x, hero.y, 34, 0, Math.PI * 2);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.ceil(hero.respawnTimer)}s`, hero.x, hero.y);
      ctx.restore();
      return;
    }

    // 残影拖尾
    for (const ghost of hero.afterimages) {
      ctx.save();
      ctx.globalAlpha = (ghost.life / ghost.maxLife) * 0.45;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(ghost.x, ghost.y - 6, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawShadow(hero.x, hero.y + 18, 22, 9);

    const frameIdx = Math.floor(hero.animTime) % 4;
    let img = assets.heroAction[0]; // 静止待机 action-1
    if (hero.rollTimer > 0) {
      img = assets.heroAction[3]; // 前滚翻冲刺 action-4
    } else if (hero.actionTimer > 0) {
      img = hero.actionTimer > 0.22 ? assets.heroAction[1] : assets.heroAction[2]; // 蓄力挥砍/发射彩墨
    } else if (hero.moving) {
      img = assets.heroRun[frameIdx]; // 奔跑 4 帧循环
    }
    const flipX = hero.facing < 0;

    ctx.save();
    if (hero.invulnTimer > 0 && Math.floor(worldTime * 20) % 2 === 0) {
      ctx.globalAlpha = 0.72;
    }
    drawSpriteOrFallback(
      img,
      hero.x,
      hero.y - 8,
      74,
      flipX,
      (flash) => {
        // 小鱼主角 Q 版潮玩兜底
        ctx.fillStyle = flash ? '#FFFFFF' : '#38BDF8';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        // 身体
        drawRoundedRectPath(ctx, -18, -14, 36, 36, 14);
        ctx.fill();
        ctx.stroke();
        // 头部与护目镜
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(0, -22, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F97316';
        drawRoundedRectPath(ctx, -12, -30, 26, 11, 5);
        ctx.fill();
        ctx.stroke();
        // 水枪
        ctx.fillStyle = '#FFC312';
        drawRoundedRectPath(ctx, 10, -6, 22, 11, 4);
        ctx.fill();
        ctx.stroke();
      },
      hero.flashTimer > 0,
    );
    ctx.restore();
  }

  function drawDayTargetEntity(t) {
    drawShadow(t.x, t.y + 20, 28, 10);
    const wobble = t.wobbleTimer > 0 ? Math.sin(worldTime * 45) * 4 : 0;

    let img = null;
    if (t.kind === 'tree') {
      img = t.wobbleTimer > 0 ? assets.props[1] : assets.props[0]; // props-1 常态橡树 / props-2 受击落叶
    } else if (t.kind === 'crystal') {
      img = t.wobbleTimer > 0 ? assets.props[3] : assets.props[2]; // props-3 常态水晶 / props-4 爆星受击
    } else {
      const fIdx = t.stunTimer > 0 ? 1 : Math.floor(worldTime * 4) % 2 === 0 ? 0 : 2; // slime-2 眩晕受击
      img = assets.slime[fIdx];
    }

    drawSpriteOrFallback(
      img,
      t.x + wobble,
      t.y - 10,
      t.kind === 'word_slime' ? 68 : 78,
      t.kind === 'word_slime' ? t.facing > 0 : false,
      (flash) => {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        if (t.kind === 'tree') {
          ctx.fillStyle = '#92400E';
          drawRoundedRectPath(ctx, -9, -4, 18, 28, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = flash ? '#FFFFFF' : '#84CC16';
          ctx.beginPath();
          ctx.arc(0, -18, 25, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (t.kind === 'crystal') {
          ctx.fillStyle = flash ? '#FFFFFF' : '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(0, -36);
          ctx.lineTo(22, -6);
          ctx.lineTo(14, 20);
          ctx.lineTo(-14, 20);
          ctx.lineTo(-22, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = flash ? '#FFFFFF' : '#A78BFA';
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-8, -4, 5, 0, Math.PI * 2);
          ctx.arc(6, -4, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      t.flashTimer > 0,
    );

    if (t.stunTimer > 0) {
      ctx.save();
      ctx.fillStyle = '#FACC15';
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💫', t.x + Math.sin(worldTime * 10) * 14, t.y - 44);
      ctx.restore();
    }
  }

  function drawEnemyEntity(e) {
    drawShadow(e.x, e.y + e.radius * 0.55, e.radius * 0.95, e.radius * 0.35);

    // 受击帧强制切至 frame-2（索引 1：螺旋圈眼+星星）
    let frameIdx = 0;
    if (e.type === 'boss') {
      if (e.hitTimer > 0) frameIdx = 1; // boss-2 眩晕受击
      else if (e.slamCharge > 0 || e.attackCooldown > e.attackRate - 0.28) frameIdx = 2; // boss-3 举锤蓄力砸地
      else frameIdx = 0; // boss-1 巡游（保留 boss-4 为投降彩墨态）
    } else {
      if (e.hitTimer > 0) frameIdx = 1; // slime-2 / imp-2 眩晕受击
      else if (e.attackCooldown > e.attackRate - 0.25) frameIdx = 3; // *-4 喷墨/吐弹攻击
      else frameIdx = Math.floor(e.animTime) % 2 === 0 ? 0 : 2; // *-1 与 *-3 移动交替
    }

    const list = e.type === 'boss' ? assets.boss : e.type === 'imp' ? assets.imp : assets.slime;
    const img = list[frameIdx];
    // 敌怪原图统一朝左；面向左时 flipX=false，向右时翻转
    const flipX = !e.facingLeft;
    const drawSize = e.type === 'boss' ? 128 : e.type === 'imp' ? 66 : 64;

    ctx.save();
    if (e.type === 'boss' && e.slamCharge > 0) {
      const progress = 1 - e.slamCharge / 1.35;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 132, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.15 + progress * 0.25})`;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#EF4444';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(e.x, e.y, 132 * progress, 0, Math.PI * 2);
      ctx.strokeStyle = '#FCA5A5';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    drawSpriteOrFallback(
      img,
      e.x,
      e.y - 8,
      drawSize,
      flipX,
      (flash) => {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        ctx.fillStyle = flash
          ? '#FFFFFF'
          : e.slowTimer > 0
            ? '#38BDF8'
            : e.type === 'boss'
              ? '#7C3AED'
              : e.type === 'imp'
                ? '#EC4899'
                : '#4ADE80';
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 朝左眼睛（受击时圈眼）
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-e.radius * 0.35, -e.radius * 0.2, e.radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
        if (e.hitTimer > 0) {
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(-e.radius * 0.35, -e.radius * 0.2, e.radius * 0.12, 0, Math.PI * 2);
          ctx.stroke();
        }
      },
      e.flashTimer > 0,
    );

    // 冰霜减速叠加层与受击小星星
    if (e.slowTimer > 0) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.arc(e.x, e.y - 6, e.radius * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.hitTimer > 0) {
      ctx.fillStyle = '#FACC15';
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⭐', e.x - 10, e.y - e.radius - 14);
      ctx.fillText('⭐', e.x + 12, e.y - e.radius - 10);
    }

    // 血条
    if (e.hp < e.maxHp || e.type === 'boss') {
      const bw = e.type === 'boss' ? 96 : 44;
      const ratio = clamp(e.hp / e.maxHp, 0, 1);
      const by = e.y - e.radius - (e.type === 'boss' ? 28 : 18);
      drawRoundedRectPath(ctx, e.x - bw / 2, by, bw, 8, 4);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      drawRoundedRectPath(ctx, e.x - bw / 2 + 1.5, by + 1.5, (bw - 3) * ratio, 5, 2.5);
      ctx.fillStyle = e.type === 'boss' ? '#F97316' : '#EF4444';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLootEntity(d) {
    const bobY = d.y + Math.sin(d.bobPhase) * 4;
    drawShadow(d.x, d.y + 10, 11, 5);
    ctx.save();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    if (d.kind === 'wood') {
      ctx.fillStyle = '#D97706';
      drawRoundedRectPath(ctx, d.x - 10, bobY - 8, 20, 14, 5);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(d.x, bobY - 11);
      ctx.lineTo(d.x + 10, bobY);
      ctx.lineTo(d.x, bobY + 11);
      ctx.lineTo(d.x - 10, bobY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWordBubbles() {
    if (state.phase !== 'day') return;
    for (const t of dayTargets) {
      const text = t.word?.en || '';
      if (!text) continue;
      ctx.save();
      ctx.font = '800 17px "Nunito", "PingFang SC", sans-serif';
      const tw = Math.max(66, ctx.measureText(text).width + 26);
      const bx = t.x - tw / 2;
      const by = t.y - 78;

      // Switch 立体白卡 + 4px 深墨底阴影
      drawRoundedRectPath(ctx, bx, by + 4, tw, 32, 12);
      ctx.fillStyle = t.stunTimer > 0 ? '#E11D48' : '#1E293B';
      ctx.fill();

      drawRoundedRectPath(ctx, bx, by, tw, 32, 12);
      ctx.fillStyle = t.stunTimer > 0 ? '#FFE4E6' : '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = t.stunTimer > 0 ? '#E11D48' : '#1E293B';
      ctx.stroke();

      ctx.fillStyle = t.stunTimer > 0 ? '#BE123C' : '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, t.x, by + 16);

      if (t.hp < t.maxHp) {
        const bw = tw - 12;
        const ratio = clamp(t.hp / t.maxHp, 0, 1);
        drawRoundedRectPath(ctx, t.x - bw / 2, by + 35, bw, 6, 3);
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        drawRoundedRectPath(ctx, t.x - bw / 2 + 1, by + 36, (bw - 2) * ratio, 4, 2);
        ctx.fillStyle = '#84CC16';
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawNightLightingOverlay() {
    if (nightAlpha <= 0.01) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = `rgba(18, 28, 66, ${nightAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);

    // 暖金径向光晕（基地、主角、已建造防御塔）
    ctx.globalCompositeOperation = 'lighter';
    const drawWarmGlow = (wx, wy, radiusWorld, alpha = 0.22) => {
      const sx = (wx - camX) * camZoom + viewW * 0.5;
      const sy = (wy - camY) * camZoom + viewH * 0.5;
      const sr = radiusWorld * camZoom;
      if (sx + sr < 0 || sx - sr > viewW || sy + sr < 0 || sy - sr > viewH) return;
      const g = ctx.createRadialGradient(sx, sy, sr * 0.1, sx, sy, sr);
      g.addColorStop(0, `rgba(255, 224, 130, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    };

    drawWarmGlow(base.x, base.y, 280, 0.34);
    if (!hero.isDead) drawWarmGlow(hero.x, hero.y, 220, 0.28);
    for (const slot of pads) {
      if (slot.building) drawWarmGlow(slot.pad.x, slot.pad.y, 165, 0.22);
    }
    ctx.restore();
  }

  function drawScreenEdgeArrows() {
    if (state.phase !== 'day' || dayTargets.length === 0) return;
    const padMargin = 38;
    const halfW = viewW * 0.5 - padMargin;
    const halfH = viewH * 0.5 - padMargin;
    if (halfW <= 20 || halfH <= 20) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const t of dayTargets) {
      const sx = (t.x - camX) * camZoom + viewW * 0.5;
      const sy = (t.y - camY) * camZoom + viewH * 0.5;
      if (sx >= 32 && sx <= viewW - 32 && sy >= 56 && sy <= viewH - 32) continue;

      const dx = sx - viewW * 0.5;
      const dy = sy - viewH * 0.5;
      const scale = Math.min(halfW / (Math.abs(dx) || 1), halfH / (Math.abs(dy) || 1));
      const ax = viewW * 0.5 + dx * scale;
      const ay = viewH * 0.5 + dy * scale;
      const ang = Math.atan2(dy, dx);
      const distMeters = Math.max(1, Math.round(Math.hypot(t.x - hero.x, t.y - hero.y) / 30));
      const letter = (t.word?.en || '?')[0].toUpperCase();

      ctx.save();
      ctx.translate(ax, ay);

      // 方向箭头
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = '#FFC312';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(8, -9);
      ctx.lineTo(8, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 圆形徽章显示首字母与距离
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, 0, -4);
      ctx.fillStyle = '#0284C7';
      ctx.font = '800 9px sans-serif';
      ctx.fillText(`${distMeters}m`, 0, 8);

      ctx.restore();
    }

    ctx.restore();
  }

  function drawVirtualJoystick() {
    if (!input?.getJoystickVisual) return;
    const j = input.getJoystickVisual();
    if (!j || !j.active) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 明亮 Switch 半透明摇杆底座
    ctx.beginPath();
    ctx.arc(j.ox, j.oy, j.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.stroke();

    // 摇杆圆头
    ctx.beginPath();
    ctx.arc(j.kx, j.ky, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.9)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.restore();
  }

  function render() {
    if (viewW <= 0 || viewH <= 0) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    // 世界相机变换（严格 1:1 等比缩放）
    const sx = shakeMag > 0.1 ? randRange(-shakeMag, shakeMag) : 0;
    const sy = shakeMag > 0.1 ? randRange(-shakeMag, shakeMag) : 0;
    ctx.save();
    ctx.translate(viewW * 0.5 + sx, viewH * 0.5 + sy);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camX, -camY);

    drawIslandWorld();
    drawAimAndLockOn();

    // Y-Sorting 地面实体集合
    const drawList = [];
    drawList.push({ sortY: base.y + 30, fn: drawBaseEntity });

    for (const slot of pads) {
      if (slot.building) {
        drawList.push({ sortY: slot.pad.y + 20, fn: () => drawBuildingEntity(slot) });
      }
    }

    for (const dp of decorProps) {
      drawList.push({
        sortY: dp.y + 18,
        fn: () => {
          drawShadow(dp.x, dp.y + 18, 22, 8);
          const img = assets.props[dp.spriteIdx];
          drawSpriteOrFallback(img, dp.x, dp.y - 6, 62 * dp.scale, false, () => {
            ctx.fillStyle = '#4ADE80';
            ctx.strokeStyle = '#1E293B';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
        },
      });
    }

    for (const t of dayTargets) {
      drawList.push({ sortY: t.y + 18, fn: () => drawDayTargetEntity(t) });
    }
    for (const d of lootDrops) {
      drawList.push({ sortY: d.y + 10, fn: () => drawLootEntity(d) });
    }
    for (const e of enemies) {
      drawList.push({ sortY: e.y + e.radius * 0.45, fn: () => drawEnemyEntity(e) });
    }
    drawList.push({ sortY: hero.y + 16, fn: drawHeroEntity });

    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.fn();

    // 剑气月牙斩
    for (const arc of slashArcs) {
      const alpha = arc.life / arc.maxLife;
      ctx.save();
      ctx.translate(arc.x, arc.y);
      ctx.rotate(arc.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius * 0.72, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius * 0.76, -0.8, 0.8);
      ctx.stroke();
      ctx.restore();
    }

    // 冲击波
    for (const sw of shockwaves) {
      const alpha = sw.life / sw.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = sw.color === 'rainbow' ? 14 : 7;
      if (sw.color === 'rainbow') {
        const grad = ctx.createRadialGradient(sw.x, sw.y, sw.radius * 0.7, sw.x, sw.y, sw.radius);
        grad.addColorStop(0, '#38BDF8');
        grad.addColorStop(0.5, '#FFC312');
        grad.addColorStop(1, '#EC4899');
        ctx.strokeStyle = grad;
      } else {
        ctx.strokeStyle = sw.color;
      }
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 彩墨子弹与拖尾
    for (const p of projectiles) {
      ctx.save();
      for (let t = 0; t < p.trail.length; t++) {
        const pt = p.trail[t];
        ctx.globalAlpha = ((t + 1) / (p.trail.length + 1)) * 0.45;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.radius * ((t + 1) / p.trail.length) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(p.x - 2.5, p.y - 2.5, p.radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 彩墨粒子
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 白天单词气泡卡片
    drawWordBubbles();

    // 飘字
    for (const pp of popups) {
      ctx.save();
      ctx.globalAlpha = clamp(pp.life / pp.maxLife, 0, 1);
      ctx.font = `900 ${Math.round(18 * pp.scale)}px "Nunito", "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1E293B';
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    }

    ctx.restore(); // 结束世界空间

    // 夜间滤镜与暖金光晕
    drawNightLightingOverlay();
    // 屏幕边缘指向箭头
    drawScreenEdgeArrows();
    // 左半屏虚拟摇杆
    drawVirtualJoystick();
  }

  // ---------- 14. 主循环 & 状态同步 ----------
  function loop(timestamp) {
    if (destroyed) return;
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    if (running && !paused) {
      update(dt);
    }
    render();
    rafId = requestAnimationFrame(loop);
  }

  function getDebugSnapshot() {
    const boss = enemies.find((e) => e.type === 'boss') || null;
    return {
      running,
      paused,
      day: state.day,
      phase: state.phase,
      phaseTimer: Number(state.phaseTimer.toFixed(2)),
      wood: state.wood,
      crystal: state.crystal,
      combo: state.combo,
      maxCombo: state.maxCombo,
      ultCharge: state.ultCharge,
      wordsLearnedCount: state.wordsLearnedCount,
      bountyWord: state.bountyWord ? { ...state.bountyWord } : null,
      hero: {
        x: Math.round(hero.x),
        y: Math.round(hero.y),
        hp: Math.round(hero.hp),
        maxHp: hero.maxHp,
        isDead: hero.isDead,
        respawnTimer: Number(hero.respawnTimer.toFixed(2)),
        rollCooldown: Number(hero.rollCooldown.toFixed(2)),
        invulnTimer: Number(hero.invulnTimer.toFixed(2)),
      },
      base: {
        x: base.x,
        y: base.y,
        hp: Math.round(base.hp),
        maxHp: base.maxHp,
      },
      activePadId: activePad?.pad?.id || null,
      buildings: pads
        .filter((p) => p.building)
        .map((p) => ({ padId: p.pad.id, ...p.building })),
      dayTargets: dayTargets.map((t) => ({
        id: t.id,
        kind: t.kind,
        x: Math.round(t.x),
        y: Math.round(t.y),
        hp: Math.round(t.hp),
        isCorrect: t.isCorrect,
        word: t.word?.en || '',
      })),
      enemies: enemies.map((e) => ({
        id: e.id,
        type: e.type,
        x: Math.round(e.x),
        y: Math.round(e.y),
        hp: Math.round(e.hp),
        maxHp: e.maxHp,
        slowed: e.slowTimer > 0,
      })),
      boss: boss
        ? {
            x: Math.round(boss.x),
            y: Math.round(boss.y),
            hp: Math.round(boss.hp),
            maxHp: boss.maxHp,
            charging: boss.slamCharge > 0,
          }
        : null,
      canvas: {
        width: canvas.width,
        height: canvas.height,
        viewW,
        viewH,
        dpr,
        camZoom: Number(camZoom.toFixed(3)),
      },
      assetsLoaded: {
        loaded: loadedAssetCount,
        total: totalAssetCount,
      },
    };
  }

  function emitStateChange(immediate = false) {
    if (!callbacks.onStateChange) return;
    if (immediate) hudSyncTimer = 0;
    const boss = enemies.find((e) => e.type === 'boss') || null;
    callbacks.onStateChange({
      running,
      paused,
      day: state.day,
      totalDays: WORLD_CONFIG.totalDays,
      phase: state.phase,
      phaseTimer: Math.max(0, Math.ceil(state.phaseTimer)),
      wood: state.wood,
      crystal: state.crystal,
      combo: state.combo,
      maxCombo: state.maxCombo,
      ultCharge: state.ultCharge,
      wordsLearnedCount: state.wordsLearnedCount,
      bountyWord: state.bountyWord,
      heroHp: Math.round(hero.hp),
      heroMaxHp: hero.maxHp,
      heroDead: hero.isDead,
      heroRespawn: Math.ceil(hero.respawnTimer),
      rollCooldown: hero.rollCooldown,
      baseHp: Math.round(base.hp),
      baseMaxHp: base.maxHp,
      enemyCount: enemies.length,
      boss: boss ? { name: boss.name, hp: Math.round(boss.hp), maxHp: boss.maxHp } : null,
    });
  }

  // ---------- 15. 公共接口与测试调试钩子 ----------
  function start(opts = {}) {
    currentOpts = { ...opts };
    currentDiff = DIFFICULTIES[opts.difficulty] || DIFFICULTIES.standard;

    state.day = 1;
    state.phase = 'day';
    state.phaseTimer = currentDiff.daySec;
    state.wood = currentDiff.startWood;
    state.crystal = currentDiff.startCrystal;
    state.combo = 0;
    state.maxCombo = 0;
    state.ultCharge = 0;
    state.wordsLearnedCount = 0;
    state.buildingsBuilt = 0;
    state.recentMasteredWord = '';
    state.recentWordIds = [];
    state.lastPadSignature = '';

    base.hp = WORLD_CONFIG.baseMaxHp;
    base.maxHp = WORLD_CONFIG.baseMaxHp;
    base.flashTimer = 0;

    hero.x = WORLD_CONFIG.baseX;
    hero.y = WORLD_CONFIG.baseY + 115;
    hero.hp = WORLD_CONFIG.heroMaxHp;
    hero.maxHp = WORLD_CONFIG.heroMaxHp;
    hero.facing = 1;
    hero.aimAngle = 0;
    hero.isDead = false;
    hero.respawnTimer = 0;
    hero.rollTimer = 0;
    hero.rollCooldown = 0;
    hero.invulnTimer = 0.5;
    hero.afterimages = [];

    pads = BUILD_PADS.map((pad) => ({ pad, building: null }));
    activePad = null;
    enemies = [];
    lootDrops = [];
    projectiles = [];
    slashArcs = [];
    shockwaves = [];
    particles = [];
    popups = [];
    nightAlpha = 0;

    resize();
    camX = hero.x;
    camY = hero.y;
    spawnDayTargetsForBounty();
    updateActivePad(true);

    running = true;
    paused = false;
    lastTimestamp = 0;
    if (!rafId) rafId = requestAnimationFrame(loop);

    callbacks.onPhaseBanner?.({
      day: 1,
      phase: 'day',
      title: '第 1 天 · 阳光海岛启程！',
      subtitle: '砍对悬赏单词树/矿石收集资源，准备守夜！',
    });
    emitStateChange(true);
  }

  function stop() {
    running = false;
    paused = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    emitStateChange(true);
  }

  function pause(flag) {
    paused = Boolean(flag);
    emitStateChange(true);
  }

  function skipDayToNight() {
    if (!running || state.phase !== 'day') return false;
    enterNightPhase();
    return true;
  }

  function speakCurrentWord() {
    if (!state.bountyWord?.en) return false;
    try {
      audio?.speakWord?.(state.bountyWord.en);
    } catch {
      // ignore
    }
    return true;
  }

  function debugForcePhase(day, phase) {
    const d = clamp(Number(day) || 1, 1, WORLD_CONFIG.totalDays);
    state.day = d;
    running = true;
    paused = false;
    if (phase === 'night') {
      enterNightPhase();
      nightAlpha = 0.45;
      if (d === 3 && !waveCtrl.bossSpawned) {
        waveCtrl.bossSpawned = true;
        spawnEnemy('boss', base.x + 340, base.y - 25);
        spawnEnemy('slime', base.x + 290, base.y + 85);
        spawnEnemy('imp', base.x - 310, base.y - 70);
        spawnEnemy('slime', base.x - 280, base.y + 95);
      } else if (d < 3) {
        spawnEnemy('slime', base.x + 320, base.y + 40);
        spawnEnemy('slime', base.x - 320, base.y - 40);
      }
    } else {
      enterDayPhase(d);
    }
    if (!rafId) rafId = requestAnimationFrame(loop);
    return getDebugSnapshot();
  }

  function debugTeleport(x, y) {
    const cl = clampToIsland(Number(x) || base.x, Number(y) || base.y, hero.radius);
    hero.x = cl.x;
    hero.y = cl.y;
    camX = hero.x;
    camY = hero.y;
    updateActivePad(true);
    emitStateChange(true);
    return { x: hero.x, y: hero.y, activePadId: activePad?.pad?.id || null };
  }

  function debugHitTarget(kind = 'correct') {
    if (kind === 'correct') {
      const target = dayTargets.find((t) => t.isCorrect);
      if (target) {
        damageDayTarget(target, 999);
        return true;
      }
      return false;
    }
    if (kind === 'wrong') {
      const target = dayTargets.find((t) => !t.isCorrect);
      if (target) {
        damageDayTarget(target, 999);
        return true;
      }
      return false;
    }
    if (kind === 'boss') {
      const boss = enemies.find((e) => e.type === 'boss');
      if (boss) {
        damageEnemy(boss, Math.ceil(boss.maxHp * 0.55), true);
        return true;
      }
      return false;
    }
    if (kind === 'enemy') {
      const enemy = enemies[0];
      if (enemy) {
        damageEnemy(enemy, 999, true);
        return true;
      }
      return false;
    }
    return false;
  }

  function destroy() {
    destroyed = true;
    stop();
    window.removeEventListener('resize', resize);
    resizeObserver?.disconnect();
    resizeObserver = null;
  }

  return {
    start,
    stop,
    pause,
    destroy,
    resize,
    skipDayToNight,
    buildAtActivePad,
    upgradeActivePad,
    repairActivePad,
    triggerRollOrUlt,
    speakCurrentWord,
    getDebugSnapshot,
    debugForcePhase,
    debugTeleport,
    debugHitTarget,
  };
}
