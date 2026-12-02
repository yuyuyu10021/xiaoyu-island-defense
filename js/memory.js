/**
 * 《小鱼岛守卫战 · Word Knight》词库调度与 FSRS-6 记忆引擎 (纯 ESM)
 * - 基于 ts-fsrs (FSRS-6) 的单词调度与错词巩固
 * - 本地持久化 Key: xiaoyu_island_defense_v1（含 file:/// 禁用 localStorage 内存降级）
 * - 人教版 PEP 小学三年级英语上下册 8 单元 135 词调度、干扰项与易错字母高亮
 */

import { createEmptyCard, fsrs, generatorParameters, Rating } from '../vendor/ts-fsrs/index.mjs';
import { UNITS, ALL_WORDS, WORD_MAP } from '../data/words_g3.js';

const STORAGE_KEY = 'xiaoyu_island_defense_v1';

const fsrsParams = generatorParameters({
  enable_fuzz: true,
  enable_short_term: true,
});
const scheduler = fsrs(fsrsParams);

const UNIT_MAP = new Map(UNITS.map((unit) => [unit.id, unit]));
const VALID_DIFFICULTIES = new Set(['relaxed', 'standard', 'hero', 'easy', 'normal', 'hard']);
const VALID_GAME_MODES = new Set(['classic', 'endless', 'blitz']);
const VALID_WEAPONS = new Set(['blaster', 'boomerang', 'lightning', 'frost_wand']);

let memoryFallbackRaw = null;

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function inferTrickyPart(en) {
  const cleanEn = String(en || '').trim();
  if (!cleanEn) return '';
  const lower = cleanEn.toLowerCase();
  const match = lower.match(/(tion|igh|ear|air|oo|ee|ea|ai|ay|oa|ow|ou|ch|sh|th|ph|ck|qu|[aeiou]{2}|[aeiou])/);
  if (match) {
    const idx = match.index ?? 0;
    return cleanEn.slice(idx, idx + match[0].length);
  }
  if (cleanEn.length >= 3) return cleanEn.slice(1, 3);
  return cleanEn.slice(0, 1);
}

function formatWord(word) {
  if (!word) return null;
  return {
    id: word.id,
    unitId: word.unitId,
    en: word.en,
    zh: word.zh,
    phonetic: word.phonetic || '',
    emoji: word.emoji || '✨',
    syllables: Array.isArray(word.syllables) && word.syllables.length > 0 ? [...word.syllables] : [word.en],
    tricky: word.tricky || inferTrickyPart(word.en),
    example: word.example || '',
    exampleZh: word.exampleZh || '',
  };
}

function hydrateCard(rawCard) {
  const empty = createEmptyCard();
  if (!rawCard || typeof rawCard !== 'object') {
    return empty;
  }
  const src = rawCard.card && typeof rawCard.card === 'object' ? rawCard.card : rawCard;
  const dueDate = src.due ? new Date(src.due) : empty.due;
  const lastReviewDate = src.last_review ? new Date(src.last_review) : undefined;
  return {
    ...empty,
    ...src,
    due: Number.isNaN(dueDate.getTime()) ? empty.due : dueDate,
    last_review:
      lastReviewDate && !Number.isNaN(lastReviewDate.getTime()) ? lastReviewDate : undefined,
  };
}

function serializeCard(card) {
  return {
    ...card,
    due: card.due instanceof Date ? card.due.toISOString() : card.due,
    last_review:
      card.last_review instanceof Date ? card.last_review.toISOString() : card.last_review,
  };
}

function ensureProfileShape(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const today = getLocalDateKey();
  const storedDate = typeof safe.todayDate === 'string' && safe.todayDate ? safe.todayDate : today;
  const isSameDay = storedDate === today;

  const wrongIdSet = new Set();
  if (Array.isArray(safe.wrongIds)) {
    for (const id of safe.wrongIds) {
      if (typeof id === 'string' && WORD_MAP.has(id)) {
        wrongIdSet.add(id);
      }
    }
  }

  const rawWrongStats = safe.wrongStats && typeof safe.wrongStats === 'object' ? safe.wrongStats : {};
  const wrongStats = {};
  for (const [id, stat] of Object.entries(rawWrongStats)) {
    if (!WORD_MAP.has(id) || !stat || typeof stat !== 'object') continue;
    wrongStats[id] = {
      count: Math.max(0, Math.floor(Number(stat.count) || 0)),
      lastWrongAt: Number(stat.lastWrongAt) || 0,
      correctStreak: Math.max(0, Math.floor(Number(stat.correctStreak) || 0)),
    };
  }

  const rawCards = safe.cards && typeof safe.cards === 'object' ? safe.cards : {};
  const cards = {};
  for (const [id, cardData] of Object.entries(rawCards)) {
    if (!cardData || typeof cardData !== 'object') continue;
    cards[id] = serializeCard(hydrateCard(cardData));
  }

  const unlockedSubjectsSet = new Set(['en-g3']);
  if (Array.isArray(safe.unlockedSubjects)) {
    for (const subj of safe.unlockedSubjects) {
      if (typeof subj === 'string' && subj.trim()) {
        unlockedSubjectsSet.add(subj.trim());
      }
    }
  }

  const rawDifficulty = String(safe.difficulty || 'standard');
  const difficulty = VALID_DIFFICULTIES.has(rawDifficulty) ? rawDifficulty : 'standard';

  const rawUnitScope = String(safe.unitScope || 'all');
  const unitScope = rawUnitScope === 'all' || UNIT_MAP.has(rawUnitScope) ? rawUnitScope : 'all';

  const rawGameMode = String(safe.gameMode || 'classic');
  const gameMode = VALID_GAME_MODES.has(rawGameMode) ? rawGameMode : 'classic';

  const rawWeaponId = String(safe.weaponId || 'blaster');
  const weaponId = VALID_WEAPONS.has(rawWeaponId) ? rawWeaponId : 'blaster';

  return {
    version: 2,
    xp: Math.max(0, Math.floor(Number(safe.xp) || 0)),
    coins: Math.max(0, Math.floor(Number(safe.coins) || 0)),
    difficulty,
    unitScope,
    gameMode,
    weaponId,
    bestEndlessWave: Math.max(0, Math.floor(Number(safe.bestEndlessWave) || 0)),
    bestBlitzScore: Math.max(0, Math.floor(Number(safe.bestBlitzScore) || 0)),
    soundMuted: Boolean(safe.soundMuted),
    bgmOn: Boolean(safe.bgmOn),
    bestStars: Math.max(0, Math.min(3, Math.floor(Number(safe.bestStars) || 0))),
    clearedRuns: Math.max(0, Math.floor(Number(safe.clearedRuns) || 0)),
    todayDate: today,
    todayPracticed: isSameDay ? Math.max(0, Math.floor(Number(safe.todayPracticed) || 0)) : 0,
    totalCorrect: Math.max(0, Math.floor(Number(safe.totalCorrect) || 0)),
    totalWrong: Math.max(0, Math.floor(Number(safe.totalWrong) || 0)),
    wrongIds: Array.from(wrongIdSet),
    wrongStats,
    cards,
    unlockedSubjects: Array.from(unlockedSubjectsSet),
  };
}

export function loadProfile() {
  let raw = null;
  const storage = getStorage();
  if (storage) {
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      raw = memoryFallbackRaw;
    }
  } else {
    raw = memoryFallbackRaw;
  }

  if (!raw) {
    return ensureProfileShape(null);
  }

  try {
    const parsed = JSON.parse(raw);
    return ensureProfileShape(parsed);
  } catch {
    return ensureProfileShape(null);
  }
}

export function saveProfile(profile) {
  const normalized = ensureProfileShape(profile);
  const raw = JSON.stringify(normalized);
  memoryFallbackRaw = raw;
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, raw);
    } catch {
      // file:/// 或隐私模式下禁用 localStorage 时保留内存降级副本
    }
  }
  return normalized;
}

export function getUnits() {
  return UNITS;
}

export function getWordById(id) {
  if (!id) return null;
  const word = WORD_MAP.get(String(id));
  return formatWord(word);
}

function getScopedPool(unitScope = 'all') {
  if (unitScope && unitScope !== 'all' && UNIT_MAP.has(unitScope)) {
    return UNIT_MAP.get(unitScope).words;
  }
  return ALL_WORDS;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickBountyWord(unitScope = 'all', excludeIds = []) {
  const pool = getScopedPool(unitScope);
  if (pool.length === 0) return null;

  const excludeSet = new Set(Array.isArray(excludeIds) ? excludeIds : Array.from(excludeIds || []));
  let candidates = pool.filter((w) => !excludeSet.has(w.id));
  if (candidates.length === 0) {
    const lastExcluded = Array.isArray(excludeIds) && excludeIds.length > 0
      ? excludeIds[excludeIds.length - 1]
      : null;
    candidates = pool.length > 1 && lastExcluded
      ? pool.filter((w) => w.id !== lastExcluded)
      : pool;
  }

  const profile = loadProfile();
  const wrongSet = new Set(profile.wrongIds);
  const nowMs = Date.now();

  const weighted = candidates.map((word) => {
    const rawCard = profile.cards[word.id];
    const card = rawCard ? hydrateCard(rawCard) : null;
    const wrongCount = profile.wrongStats[word.id]?.count || 0;
    const isWrong = wrongSet.has(word.id);
    const isSeen = Boolean(card && card.reps > 0);
    const isDue = Boolean(card && isSeen && card.due.getTime() <= nowMs);

    let weight = 1;
    if (isWrong) {
      weight = 10 + Math.min(8, wrongCount * 2);
      if (isDue) weight += 4;
    } else if (isDue) {
      weight = 7;
    } else if (!isSeen) {
      weight = 3;
    } else {
      weight = 1;
    }

    return { word, weight };
  });

  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) {
    return formatWord(candidates[Math.floor(Math.random() * candidates.length)]);
  }

  let r = Math.random() * totalWeight;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) {
      return formatWord(item.word);
    }
  }

  return formatWord(weighted[weighted.length - 1].word);
}

export function pickDistractors(targetWord, count = 2, unitScope = 'all') {
  const targetCount = Math.max(0, Math.floor(Number(count) || 2));
  if (targetCount === 0) return [];

  const resolvedTarget =
    typeof targetWord === 'string'
      ? WORD_MAP.get(targetWord) || ALL_WORDS.find((w) => w.en.toLowerCase() === targetWord.toLowerCase())
      : targetWord;

  const targetEnLower = String(resolvedTarget?.en || '').trim().toLowerCase();
  const targetZh = String(resolvedTarget?.zh || '').trim();
  const preferredUnitId =
    resolvedTarget?.unitId && UNIT_MAP.has(resolvedTarget.unitId)
      ? resolvedTarget.unitId
      : unitScope !== 'all' && UNIT_MAP.has(unitScope)
        ? unitScope
        : null;

  const usedEn = new Set(targetEnLower ? [targetEnLower] : []);
  const usedZh = new Set(targetZh ? [targetZh] : []);
  const picked = [];

  const tryPickFrom = (list) => {
    for (const candidate of shuffleArray(list)) {
      if (picked.length >= targetCount) break;
      const enLower = String(candidate.en || '').trim().toLowerCase();
      const zhTrim = String(candidate.zh || '').trim();
      if (!enLower || !zhTrim) continue;
      if (usedEn.has(enLower) || usedZh.has(zhTrim)) continue;
      usedEn.add(enLower);
      usedZh.add(zhTrim);
      picked.push(formatWord(candidate));
    }
  };

  if (preferredUnitId) {
    tryPickFrom(UNIT_MAP.get(preferredUnitId).words);
  }
  if (picked.length < targetCount && unitScope !== 'all' && UNIT_MAP.has(unitScope)) {
    tryPickFrom(UNIT_MAP.get(unitScope).words);
  }
  if (picked.length < targetCount) {
    tryPickFrom(ALL_WORDS);
  }

  return picked;
}

export function recordReview(wordId, isCorrect) {
  const id = String(wordId || '');
  const profile = loadProfile();
  const now = new Date();
  const currentCard = hydrateCard(profile.cards[id]);
  const rating = isCorrect ? Rating.Good : Rating.Again;
  const scheduled = scheduler.next(currentCard, now, rating);

  profile.cards[id] = serializeCard(scheduled.card);
  profile.todayPracticed += 1;

  const existingStat = profile.wrongStats[id] || {
    count: 0,
    lastWrongAt: 0,
    correctStreak: 0,
  };

  let masteredFromWrong = false;

  if (isCorrect) {
    profile.totalCorrect += 1;
    if (existingStat.count > 0 || profile.wrongIds.includes(id)) {
      existingStat.correctStreak += 1;
      profile.wrongStats[id] = existingStat;
      if (existingStat.correctStreak >= 2) {
        profile.wrongIds = profile.wrongIds.filter((item) => item !== id);
        masteredFromWrong = true;
      }
    }
  } else {
    profile.totalWrong += 1;
    existingStat.count += 1;
    existingStat.lastWrongAt = now.getTime();
    existingStat.correctStreak = 0;
    profile.wrongStats[id] = existingStat;
    profile.wrongIds = [id, ...profile.wrongIds.filter((item) => item !== id)];
  }

  saveProfile(profile);

  return {
    wordId: id,
    isCorrect: Boolean(isCorrect),
    card: scheduled.card,
    wrongCount: profile.wrongStats[id]?.count || 0,
    mastered: masteredFromWrong || !profile.wrongIds.includes(id),
  };
}

export function getWrongWords() {
  const profile = loadProfile();
  const list = [];
  for (const id of profile.wrongIds) {
    const word = WORD_MAP.get(id);
    if (!word) continue;
    const stat = profile.wrongStats[id];
    list.push({
      ...formatWord(word),
      wrongCount: Math.max(1, stat?.count || 1),
      lastWrongAt: stat?.lastWrongAt || 0,
      correctStreak: stat?.correctStreak || 0,
    });
  }
  list.sort((a, b) => {
    if (b.lastWrongAt !== a.lastWrongAt) return b.lastWrongAt - a.lastWrongAt;
    return b.wrongCount - a.wrongCount;
  });
  return list;
}

export function removeWrongWord(wordId) {
  const id = String(wordId || '');
  const profile = loadProfile();
  profile.wrongIds = profile.wrongIds.filter((item) => item !== id);
  if (profile.wrongStats[id]) {
    profile.wrongStats[id].correctStreak = Math.max(2, profile.wrongStats[id].correctStreak || 0);
  }
  saveProfile(profile);
  return getWrongWords();
}

export function clearWrongWords() {
  const profile = loadProfile();
  profile.wrongIds = [];
  saveProfile(profile);
  return [];
}

export function recordRunSummary({
  victory = false,
  mode = 'classic',
  dayReached = 1,
  waveReached = 0,
  blitzScore = 0,
  kills = 0,
  wordsCollected = 0,
  wrongWordIds = [],
  stars = 0,
  xp,
  coins,
} = {}) {
  const profile = loadProfile();
  const safeDays = Math.max(1, Math.floor(Number(dayReached) || 1));
  const safeWave = Math.max(0, Math.floor(Number(waveReached) || 0));
  const safeBlitz = Math.max(0, Math.floor(Number(blitzScore) || 0));
  const safeKills = Math.max(0, Math.floor(Number(kills) || 0));
  const safeWords = Math.max(0, Math.floor(Number(wordsCollected) || 0));
  const clampedStars = victory ? Math.max(1, Math.min(3, Math.round(Number(stars) || 1))) : 0;

  const earnedXp = Number.isFinite(xp)
    ? Math.max(0, Math.floor(xp))
    : Math.max(10, safeKills * 4 + safeWords * 15 + safeDays * 20 + safeWave * 18 + (victory ? 60 : 0) + clampedStars * 20);
  const earnedCoins = Number.isFinite(coins)
    ? Math.max(0, Math.floor(coins))
    : Math.max(5, safeKills * 2 + safeWords * 8 + safeDays * 10 + safeWave * 10 + (victory ? 40 : 0) + clampedStars * 15);

  profile.xp += earnedXp;
  profile.coins += earnedCoins;

  if (mode === 'endless') {
    profile.bestEndlessWave = Math.max(profile.bestEndlessWave || 0, safeWave || safeDays);
  } else if (mode === 'blitz') {
    profile.bestBlitzScore = Math.max(profile.bestBlitzScore || 0, safeBlitz);
  }

  if (victory) {
    profile.clearedRuns += 1;
    profile.bestStars = Math.max(profile.bestStars, clampedStars);
  }

  saveProfile(profile);

  return {
    victory: Boolean(victory),
    mode,
    dayReached: safeDays,
    waveReached: safeWave,
    blitzScore: safeBlitz,
    kills: safeKills,
    wordsCollected: safeWords,
    wrongWordIds: Array.isArray(wrongWordIds) ? [...wrongWordIds] : [],
    stars: clampedStars,
    earnedXp,
    earnedCoins,
    xp: profile.xp,
    coins: profile.coins,
    clearedRuns: profile.clearedRuns,
    bestStars: profile.bestStars,
    bestEndlessWave: profile.bestEndlessWave,
    bestBlitzScore: profile.bestBlitzScore,
  };
}

export function getStats() {
  const profile = loadProfile();
  const totalAttempts = profile.totalCorrect + profile.totalWrong;
  const accuracy = totalAttempts > 0 ? Math.round((profile.totalCorrect / totalAttempts) * 100) : 0;

  let seenCount = 0;
  let masteredCount = 0;
  const wrongSet = new Set(profile.wrongIds);
  for (const word of ALL_WORDS) {
    const rawCard = profile.cards[word.id];
    if (rawCard && Number(rawCard.reps) > 0) {
      seenCount += 1;
      if (!wrongSet.has(word.id)) {
        masteredCount += 1;
      }
    }
  }

  return {
    todayDate: profile.todayDate,
    todayPracticed: profile.todayPracticed,
    totalCorrect: profile.totalCorrect,
    totalWrong: profile.totalWrong,
    accuracy,
    wrongCount: profile.wrongIds.length,
    bestStars: profile.bestStars,
    bestEndlessWave: profile.bestEndlessWave || 0,
    bestBlitzScore: profile.bestBlitzScore || 0,
    clearedRuns: profile.clearedRuns,
    xp: profile.xp,
    coins: profile.coins,
    seenCount,
    masteredCount,
    totalWords: ALL_WORDS.length,
  };
}

export function getTrickyParts(en, tricky) {
  const word = String(en || '');
  if (!word) {
    return { prefix: '', highlight: '', suffix: '' };
  }

  const needle = String(tricky || '').trim();
  if (needle) {
    const idx = word.toLowerCase().indexOf(needle.toLowerCase());
    if (idx >= 0) {
      return {
        prefix: word.slice(0, idx),
        highlight: word.slice(idx, idx + needle.length),
        suffix: word.slice(idx + needle.length),
      };
    }
  }

  // 无匹配时高亮中间字母
  const midIdx = Math.floor((word.length - 1) / 2);
  return {
    prefix: word.slice(0, midIdx),
    highlight: word.slice(midIdx, midIdx + 1),
    suffix: word.slice(midIdx + 1),
  };
}

/**
 * 活水词库调度器（无尽扩容 + 错词慢回炉）：
 * - 单单元开局连对 2 轮（且无待回炉错词）自动解锁扩容下一单元
 * - 答错词进入冷却回炉队列，隔 3 题后温柔重考，连续答对 2 次彻底巩固
 */
export function createSessionWordDirector(initialUnitScope = 'all') {
  const allMode = !initialUnitScope || initialUnitScope === 'all' || !UNIT_MAP.has(initialUnitScope);
  const orderedUnitIds = UNITS.map((u) => u.id);
  const unlockedUnitIds = allMode ? [...orderedUnitIds] : [initialUnitScope];
  const sessionWordCorrect = new Map();
  const rehearsalQueue = []; // [{ id, cooldown, streak }]
  let pendingExpandedUnit = null;

  const getActivePool = () => {
    const words = [];
    for (const uid of unlockedUnitIds) {
      const u = UNIT_MAP.get(uid);
      if (u && Array.isArray(u.words)) words.push(...u.words);
    }
    return words.length > 0 ? words : ALL_WORDS;
  };

  const checkAutoExpand = () => {
    if (allMode || unlockedUnitIds.length >= orderedUnitIds.length) return null;
    if (rehearsalQueue.length > 0) return null;

    const latestUnitId = unlockedUnitIds[unlockedUnitIds.length - 1];
    const latestUnit = UNIT_MAP.get(latestUnitId);
    if (!latestUnit || !Array.isArray(latestUnit.words) || latestUnit.words.length === 0) return null;

    let mastered = 0;
    for (const w of latestUnit.words) {
      if ((sessionWordCorrect.get(w.id) || 0) >= 2) mastered += 1;
    }
    const allTwoRounds = mastered >= latestUnit.words.length;
    if (!allTwoRounds) return null;

    // 顺延解锁下一个尚未解锁的单元（循环顺序覆盖全部 8 单元）
    const startIdx = orderedUnitIds.indexOf(latestUnitId);
    for (let step = 1; step < orderedUnitIds.length; step++) {
      const nextId = orderedUnitIds[(startIdx + step) % orderedUnitIds.length];
      if (!unlockedUnitIds.includes(nextId)) {
        unlockedUnitIds.push(nextId);
        const nextUnit = UNIT_MAP.get(nextId);
        pendingExpandedUnit = nextUnit
          ? { id: nextUnit.id, unitLabel: nextUnit.unitLabel, title: nextUnit.title }
          : null;
        return pendingExpandedUnit;
      }
    }
    return null;
  };

  function getProgress() {
    const latestUnitId = unlockedUnitIds[unlockedUnitIds.length - 1];
    const latestUnit = UNIT_MAP.get(latestUnitId);
    let masteredInUnit = 0;
    const totalInUnit = latestUnit?.words?.length || 0;
    if (latestUnit?.words) {
      for (const w of latestUnit.words) {
        if ((sessionWordCorrect.get(w.id) || 0) >= 2) masteredInUnit += 1;
      }
    }
    return {
      allMode,
      unlockedCount: unlockedUnitIds.length,
      totalUnits: orderedUnitIds.length,
      currentUnitId: latestUnitId,
      currentUnitLabel: allMode ? '全册活水' : latestUnit?.unitLabel || 'Unit',
      currentUnitTitle: allMode ? 'PEP 三年级全册' : latestUnit?.title || '',
      masteredInUnit,
      totalInUnit,
      rehearsalCount: rehearsalQueue.length,
    };
  }

  function nextBountyWord(excludeIds = []) {
    const excludeSet = new Set(Array.isArray(excludeIds) ? excludeIds : Array.from(excludeIds || []));

    // 1. 冷却递减并优先抽取到期回炉错词
    for (const item of rehearsalQueue) {
      item.cooldown -= 1;
    }
    const readyWrong = rehearsalQueue.find((item) => item.cooldown <= 0 && !excludeSet.has(item.id))
      || rehearsalQueue.find((item) => item.cooldown <= 0);
    if (readyWrong && WORD_MAP.has(readyWrong.id)) {
      const expanded = pendingExpandedUnit;
      pendingExpandedUnit = null;
      return {
        word: formatWord(WORD_MAP.get(readyWrong.id)),
        isRehearsal: true,
        expandedUnit: expanded,
        progress: getProgress(),
      };
    }

    // 2. 从当前已解锁词池优先挑本局掌握次数 < 2 的新词/生词
    const pool = getActivePool();
    let candidates = pool.filter((w) => !excludeSet.has(w.id));
    if (candidates.length === 0) {
      const lastId = Array.isArray(excludeIds) && excludeIds.length > 0 ? excludeIds[excludeIds.length - 1] : null;
      candidates = pool.length > 1 && lastId ? pool.filter((w) => w.id !== lastId) : pool;
    }

    const unmastered = candidates.filter((w) => (sessionWordCorrect.get(w.id) || 0) < 2);
    const drawFrom = unmastered.length > 0 ? unmastered : candidates;

    const profile = loadProfile();
    const wrongSet = new Set(profile.wrongIds);
    const nowMs = Date.now();
    const weighted = drawFrom.map((w) => {
      const sessDone = sessionWordCorrect.get(w.id) || 0;
      const card = profile.cards[w.id] ? hydrateCard(profile.cards[w.id]) : null;
      const isDue = Boolean(card && card.reps > 0 && card.due.getTime() <= nowMs);
      let weight = sessDone === 0 ? 5 : sessDone === 1 ? 3 : 1;
      if (wrongSet.has(w.id)) weight += 4;
      if (isDue) weight += 3;
      return { word: w, weight };
    });

    const totalWeight = weighted.reduce((acc, it) => acc + it.weight, 0);
    let chosen = weighted[0].word;
    if (totalWeight > 0) {
      let r = Math.random() * totalWeight;
      for (const it of weighted) {
        r -= it.weight;
        if (r <= 0) {
          chosen = it.word;
          break;
        }
      }
    }

    const expanded = pendingExpandedUnit;
    pendingExpandedUnit = null;
    return {
      word: formatWord(chosen),
      isRehearsal: false,
      expandedUnit: expanded,
      progress: getProgress(),
    };
  }

  function recordSessionResult(wordId, isCorrect) {
    const id = String(wordId || '');
    const res = recordReview(id, isCorrect);
    if (!id) {
      return { ...res, expandedUnit: null, progress: getProgress() };
    }

    const idx = rehearsalQueue.findIndex((item) => item.id === id);
    if (isCorrect) {
      sessionWordCorrect.set(id, (sessionWordCorrect.get(id) || 0) + 1);
      if (idx >= 0) {
        rehearsalQueue[idx].streak += 1;
        if (rehearsalQueue[idx].streak >= 2) {
          rehearsalQueue.splice(idx, 1);
        } else {
          rehearsalQueue[idx].cooldown = 2;
        }
      }
    } else {
      if (idx >= 0) {
        rehearsalQueue[idx].cooldown = 3;
        rehearsalQueue[idx].streak = 0;
      } else {
        rehearsalQueue.push({ id, cooldown: 3, streak: 0 });
      }
    }

    const expandedUnit = checkAutoExpand();
    return {
      ...res,
      expandedUnit,
      progress: getProgress(),
    };
  }

  function pickDistractorsForSession(targetWord, count = 2) {
    return pickDistractors(targetWord, count, allMode ? 'all' : unlockedUnitIds[unlockedUnitIds.length - 1]);
  }

  return {
    nextBountyWord,
    recordSessionResult,
    pickDistractors: pickDistractorsForSession,
    getProgress,
    getUnlockedUnitIds: () => [...unlockedUnitIds],
  };
}

export { UNITS, ALL_WORDS, WORD_MAP };
