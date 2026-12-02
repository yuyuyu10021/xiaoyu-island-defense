/**
 * 《小鱼岛守卫战 · Word Knight》UI 壳层与引擎编排主入口 (纯 ESM)
 * - Switch 亮色阳光潮玩大厅 + 100dvh 战斗舞台 + 双弹窗 + 15 分钟护眼提醒
 * - 全端响应式：桌面 1280×800 / iPad 1024×768 / 手机横屏 844×390 / 手机竖屏 390×844
 * - 全局调试钩子 window.__xiaoyuDebug
 */

import { SUBJECT_PACKS, DIFFICULTIES, BUILDINGS, WORLD_CONFIG } from '../data/catalog.js';
import {
  loadProfile,
  saveProfile,
  getUnits,
  getWordById,
  pickBountyWord,
  pickDistractors,
  recordReview,
  getWrongWords,
  removeWrongWord,
  clearWrongWords,
  recordRunSummary,
  getStats,
  getTrickyParts,
} from './memory.js';
import { WORD_AUDIO_MAP, audio } from './audio.js';
import { createInputManager } from './input.js';
import { createGameEngine } from './engine.js';

const memoryBridge = {
  loadProfile,
  saveProfile,
  getUnits,
  getWordById,
  pickBountyWord,
  pickDistractors,
  recordReview,
  getWrongWords,
  removeWrongWord,
  clearWrongWords,
  recordRunSummary,
  getStats,
  getTrickyParts,
};

const WOOD_ICO_HTML =
  '<svg class="ico-wood" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="4" width="13" height="8" rx="2.5" fill="#D97706" stroke="#1E293B" stroke-width="1.4"/><line x1="4.5" y1="6.8" x2="11.5" y2="6.8" stroke="#FEF3C7" stroke-width="1.2" stroke-linecap="round"/><line x1="5.5" y1="9.2" x2="10.5" y2="9.2" stroke="#92400E" stroke-width="1.2" stroke-linecap="round"/></svg>';

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTrickyWordHtml(en, tricky) {
  const parts = getTrickyParts(en, tricky);
  if (!parts || !parts.highlight) {
    return escapeHtml(en);
  }
  return `${escapeHtml(parts.prefix)}<mark class="tricky-hl">${escapeHtml(parts.highlight)}</mark>${escapeHtml(parts.suffix)}`;
}

function formatSecClock(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function isTouchPreferred() {
  if (typeof window === 'undefined') return false;
  const smallViewport = window.innerWidth <= 1024;
  const coarsePointer = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const hasTouchPoints = (navigator.maxTouchPoints || 0) > 0;
  return smallViewport || coarsePointer || hasTouchPoints;
}

function bootApp() {
  const els = {
    screenLobby: document.getElementById('screen-lobby'),
    screenPlay: document.getElementById('screen-play'),
    canvasStage: document.getElementById('canvas-stage'),
    canvas: document.getElementById('game-canvas'),

    // 大厅
    statToday: document.getElementById('stat-today'),
    statWrong: document.getElementById('stat-wrong'),
    statCoins: document.getElementById('stat-coins'),
    btnLobbyMute: document.getElementById('btn-lobby-mute'),
    btnLobbyBgm: document.getElementById('btn-lobby-bgm'),
    subjectPacks: document.getElementById('subject-packs'),
    unitSelector: document.getElementById('unit-selector'),
    unitWordSummary: document.getElementById('unit-word-summary'),
    difficultySelector: document.getElementById('difficulty-selector'),
    btnOpenWrong: document.getElementById('btn-open-wrong'),
    lobbyWrongBadge: document.getElementById('lobby-wrong-badge'),
    btnStartGame: document.getElementById('btn-start-game'),

    // 战斗 HUD
    hudDayBadge: document.getElementById('hud-day-badge'),
    hudPhaseBadge: document.getElementById('hud-phase-badge'),
    hudTimer: document.getElementById('hud-timer'),
    btnSkipDay: document.getElementById('btn-skip-day'),
    hudBaseBar: document.getElementById('hud-base-bar'),
    hudBaseTxt: document.getElementById('hud-base-txt'),
    hudHeroBar: document.getElementById('hud-hero-bar'),
    hudHeroTxt: document.getElementById('hud-hero-txt'),
    hudWood: document.getElementById('hud-wood'),
    hudCrystal: document.getElementById('hud-crystal'),
    hudComboPill: document.getElementById('hud-combo-pill'),
    hudCombo: document.getElementById('hud-combo'),

    hudBountyPanel: document.getElementById('hud-bounty-panel'),
    bountyZh: document.getElementById('bounty-zh'),
    bountyEmoji: document.getElementById('bounty-emoji'),
    bountyPhonetic: document.getElementById('bounty-phonetic'),
    bountyComboTag: document.getElementById('bounty-combo-tag'),
    btnSpeakWord: document.getElementById('btn-speak-word'),
    wrongFeedbackBanner: document.getElementById('wrong-feedback-banner'),
    wrongFeedbackText: document.getElementById('wrong-feedback-text'),

    hudNightPanel: document.getElementById('hud-night-panel'),
    hudEnemiesLeft: document.getElementById('hud-enemies-left'),
    bossHpWrap: document.getElementById('boss-hp-wrap'),
    bossHpTxt: document.getElementById('boss-hp-txt'),
    bossHpBar: document.getElementById('boss-hp-bar'),

    playEyecareTimer: document.getElementById('play-eyecare-timer'),
    btnPlayMute: document.getElementById('btn-play-mute'),
    btnPlayBgm: document.getElementById('btn-play-bgm'),
    btnToggleTouch: document.getElementById('btn-toggle-touch'),
    btnBackLobby: document.getElementById('btn-back-lobby'),
    eyecareBanner: document.getElementById('eyecare-banner'),
    btnDismissEyecare: document.getElementById('btn-dismiss-eyecare'),
    playToast: document.getElementById('play-toast'),

    // 底部建造栏
    buildBar: document.getElementById('build-bar'),
    buildPadName: document.getElementById('build-pad-name'),
    buildPadStatus: document.getElementById('build-pad-status'),
    buildOptions: document.getElementById('build-options'),
    buildExisting: document.getElementById('build-existing'),
    existingName: document.getElementById('existing-name'),
    existingHpBar: document.getElementById('existing-hp-bar'),
    existingHpTxt: document.getElementById('existing-hp-txt'),
    btnPadUpgrade: document.getElementById('btn-pad-upgrade'),
    upgradeBtnLabel: document.getElementById('upgrade-btn-label'),
    btnPadRepair: document.getElementById('btn-pad-repair'),
    repairBtnLabel: document.getElementById('repair-btn-label'),

    // 触控按键区
    touchControls: document.getElementById('touch-controls'),
    joystickThumb: document.getElementById('joystick-thumb'),
    btnTouchAttack: document.getElementById('btn-touch-attack'),
    btnTouchRoll: document.getElementById('btn-touch-roll'),
    touchRollPct: document.getElementById('touch-roll-pct'),
    btnTouchBuild: document.getElementById('btn-touch-build'),
    touchBuildLbl: document.getElementById('touch-build-lbl'),
    btnTouchSpeak: document.getElementById('btn-touch-speak'),

    // 弹窗
    modalWrong: document.getElementById('modal-wrong'),
    wrongModalList: document.getElementById('wrong-modal-list'),
    btnCloseWrong: document.getElementById('btn-close-wrong'),
    btnCloseWrongFoot: document.getElementById('btn-close-wrong-foot'),
    btnClearWrong: document.getElementById('btn-clear-wrong'),

    modalResult: document.getElementById('modal-result'),
    resultStars: document.getElementById('result-stars'),
    modalResultTitle: document.getElementById('modal-result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    resKills: document.getElementById('res-kills'),
    resWords: document.getElementById('res-words'),
    resCombo: document.getElementById('res-combo'),
    resCoins: document.getElementById('res-coins'),
    resultWrongList: document.getElementById('result-wrong-list'),
    btnResultLobby: document.getElementById('btn-result-lobby'),
    btnResultRetry: document.getElementById('btn-result-retry'),
  };

  const profile = loadProfile();
  const appState = {
    subjectId: 'en-g3',
    unitScope: profile.unitScope || 'all',
    difficulty: DIFFICULTIES[profile.difficulty] ? profile.difficulty : 'standard',
    currentBountyWord: null,
    activePad: null,
    hudState: {
      day: 1,
      totalDays: WORLD_CONFIG.totalDays,
      phase: 'day',
      wood: 0,
      crystal: 0,
    },
    inPlay: false,
    touchManualOverride: null,
    eyeCareSeconds: 0,
    eyeCareWarned: false,
    sessionWrongIds: [],
    sessionKills: 0,
    prevEnemyCount: 0,
    prevPhase: 'day',
    lastSpeakCount: audio.getDebugState().speakCount || 0,
    speakPulseTimer: null,
    toastTimer: null,
    wrongFeedbackTimer: null,
    eyeCareInterval: null,
  };

  // 初始化音频静音与 BGM 偏好（静默不发声）
  audio.setMuted(Boolean(profile.soundMuted));
  audio.setBgmEnabled(Boolean(profile.bgmOn));

  let inputManager = null;
  let engine = null;

  function persistPrefs() {
    const latest = loadProfile();
    latest.unitScope = appState.unitScope;
    latest.difficulty = appState.difficulty;
    latest.soundMuted = audio.isMuted();
    latest.bgmOn = audio.isBgmOn();
    saveProfile(latest);
  }

  function syncAudioButtons() {
    const isMuted = audio.isMuted();
    const isBgm = audio.isBgmOn();

    [els.btnLobbyMute, els.btnPlayMute].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('is-off', isMuted);
      btn.setAttribute('aria-pressed', String(!isMuted));
      if (btn === els.btnPlayMute) {
        btn.textContent = isMuted ? '🔇' : '🔊';
      } else {
        btn.querySelector('.chip-ico').textContent = isMuted ? '🔇' : '🔊';
      }
    });

    [els.btnLobbyBgm, els.btnPlayBgm].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('is-off', !isBgm);
      btn.setAttribute('aria-pressed', String(isBgm));
    });
  }

  function refreshLobbyStats() {
    const stats = getStats();
    if (els.statToday) els.statToday.textContent = String(stats.todayPracticed || 0);
    if (els.statWrong) els.statWrong.textContent = String(stats.wrongCount || 0);
    if (els.statCoins) els.statCoins.textContent = String(stats.coins || 0);
    if (els.lobbyWrongBadge) {
      const count = stats.wrongCount || 0;
      els.lobbyWrongBadge.textContent = String(count);
      els.lobbyWrongBadge.classList.toggle('hidden', count <= 0);
    }
  }

  function showToast(msg, tone = 'info') {
    if (!els.playToast || !msg) return;
    els.playToast.textContent = String(msg);
    els.playToast.className = `play-toast tone-${tone}`;
    clearTimeout(appState.toastTimer);
    appState.toastTimer = setTimeout(() => {
      els.playToast.classList.add('hidden');
    }, 2400);
  }

  function pulseSpeakButtons() {
    [els.btnSpeakWord, els.btnTouchSpeak].forEach((btn) => {
      if (btn) btn.classList.add('is-speaking');
    });
    clearTimeout(appState.speakPulseTimer);
    appState.speakPulseTimer = setTimeout(() => {
      [els.btnSpeakWord, els.btnTouchSpeak].forEach((btn) => {
        if (btn) btn.classList.remove('is-speaking');
      });
    }, 850);
  }

  function renderSubjectPacks() {
    if (!els.subjectPacks) return;
    els.subjectPacks.innerHTML = '';
    for (const pack of SUBJECT_PACKS) {
      const btn = createEl('button', 'subject-card');
      btn.type = 'button';
      if (pack.ready) {
        btn.classList.add('is-ready');
        if (appState.subjectId === pack.id) btn.classList.add('active');
      } else {
        btn.classList.add('is-locked');
      }
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.subjectId === pack.id));

      const top = createEl('div', 'subject-top');
      const shortGrade = pack.id === 'en-g3' ? '三年级' : pack.grade.replace(/（.*?）/g, '');
      top.appendChild(createEl('span', 'subject-name', `${pack.subject} · ${shortGrade}`));
      top.appendChild(createEl('span', 'subject-badge', pack.badge));
      btn.appendChild(top);
      btn.appendChild(createEl('span', 'subject-grade', pack.label));

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        if (!pack.ready) {
          btn.animate(
            [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }],
            { duration: 220 }
          );
          return;
        }
        appState.subjectId = pack.id;
        renderSubjectPacks();
      });

      els.subjectPacks.appendChild(btn);
    }
  }

  function renderUnitSelector() {
    if (!els.unitSelector) return;
    els.unitSelector.innerHTML = '';
    const units = getUnits();

    const makeChip = (id, label, sub, wordCount) => {
      const btn = createEl('button', 'unit-chip');
      btn.type = 'button';
      btn.dataset.unitId = id;
      btn.classList.toggle('active', appState.unitScope === id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.unitScope === id));
      btn.appendChild(createEl('span', '', label));
      if (sub) btn.appendChild(createEl('span', 'unit-chip-sub', sub));

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        appState.unitScope = id;
        persistPrefs();
        renderUnitSelector();
      });
      return { btn, wordCount };
    };

    const totalCount = units.reduce((acc, u) => acc + (u.words?.length || 0), 0);
    const allChip = makeChip('all', '🌟 全部单元', `${totalCount}词`, totalCount);
    els.unitSelector.appendChild(allChip.btn);

    let activeText = `全部 ${totalCount} 词`;
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      const uCount = u.words?.length || 0;
      const chipLabel = `${u.icon || '📘'} ${u.unitLabel || `Unit ${i + 1}`}`;
      const chipSub = `${u.title || ''} (${uCount})`;
      const { btn } = makeChip(u.id, chipLabel, chipSub, uCount);
      if (appState.unitScope === u.id) {
        activeText = `${u.gradeLabel || ''} ${u.unitLabel} · ${u.title}（${uCount}词）`;
      }
      els.unitSelector.appendChild(btn);
    }

    if (els.unitWordSummary) {
      els.unitWordSummary.textContent = `已选：${activeText}`;
    }
  }

  function renderDifficultySelector() {
    if (!els.difficultySelector) return;
    els.difficultySelector.innerHTML = '';
    for (const diff of Object.values(DIFFICULTIES)) {
      const btn = createEl('button', 'diff-card');
      btn.type = 'button';
      btn.dataset.difficulty = diff.id;
      btn.classList.toggle('active', appState.difficulty === diff.id);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(appState.difficulty === diff.id));

      const head = createEl('div', 'diff-head');
      head.appendChild(createEl('span', 'diff-name', diff.name));
      head.appendChild(createEl('span', 'diff-tag', diff.tag));
      btn.appendChild(head);
      btn.appendChild(
        createEl('span', 'diff-desc', `白 ${diff.daySec}s / 夜 ${diff.nightSec}s · ${diff.rewardMult}x星币`)
      );

      btn.addEventListener('click', () => {
        audio.unlock?.();
        audio.playSfx?.('click');
        appState.difficulty = diff.id;
        persistPrefs();
        renderDifficultySelector();
      });

      els.difficultySelector.appendChild(btn);
    }
  }

  function renderWrongModalList() {
    if (!els.wrongModalList) return;
    const wrongWords = getWrongWords();
    els.wrongModalList.innerHTML = '';

    if (!wrongWords || wrongWords.length === 0) {
      els.wrongModalList.appendChild(
        createEl('div', 'wrong-empty', '🎉 太棒了！目前错词图鉴空空如也，继续保持呀！')
      );
      return;
    }

    for (const item of wrongWords) {
      const word = typeof item === 'string' ? getWordById(item) : item;
      if (!word) continue;

      const card = createEl('div', 'wrong-word-card');
      const main = createEl('div', 'wrong-word-main');
      const enEl = createEl('div', 'wrong-word-en');
      enEl.innerHTML = `${escapeHtml(word.emoji || '📘')} ${renderTrickyWordHtml(word.en, word.tricky)}`;
      const metaEl = createEl(
        'div',
        'wrong-word-meta',
        `${word.zh || ''} ${word.phonetic || ''} · 错${item.wrongCount || 1}次`
      );
      main.appendChild(enEl);
      main.appendChild(metaEl);

      const actions = createEl('div', 'wrong-word-actions');
      const speakBtn = createEl('button', 'wrong-mini-btn', '🔊 读');
      speakBtn.type = 'button';
      speakBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.unlock?.();
        audio.speakWord(word.en);
      });

      const masterBtn = createEl('button', 'wrong-mini-btn is-mastered', '✅ 掌握');
      masterBtn.type = 'button';
      masterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.playSfx?.('success');
        removeWrongWord(word.id);
        renderWrongModalList();
        refreshLobbyStats();
      });

      actions.appendChild(speakBtn);
      actions.appendChild(masterBtn);

      card.appendChild(main);
      card.appendChild(actions);
      card.addEventListener('click', () => {
        audio.unlock?.();
        audio.speakWord(word.en);
      });

      els.wrongModalList.appendChild(card);
    }
  }

  function openWrongModal() {
    renderWrongModalList();
    els.modalWrong?.classList.remove('hidden');
  }

  function closeWrongModal() {
    els.modalWrong?.classList.add('hidden');
  }

  function renderBuildOptionsMarkup() {
    if (!els.buildOptions) return;
    els.buildOptions.innerHTML = '';
    const order = [
      { type: 'wall', key: '1' },
      { type: 'turret', key: '2' },
      { type: 'frost', key: '3' },
    ];
    for (const slot of order) {
      const cfg = BUILDINGS[slot.type];
      const lv1 = cfg.levels[0];
      const btn = createEl('button', 'build-card-btn');
      btn.type = 'button';
      btn.dataset.buildType = slot.type;

      const top = createEl('div', 'build-card-top');
      top.appendChild(createEl('span', '', `${cfg.icon} ${cfg.name}`));
      const kbd = createEl('kbd', 'kbd-cap', slot.key);
      top.appendChild(kbd);
      btn.appendChild(top);

      const cost = createEl('div', 'build-cost-row');
      const woodCostSpan = createEl('span', 'cost-chip');
      woodCostSpan.innerHTML = `${WOOD_ICO_HTML}${lv1.wood}`;
      cost.appendChild(woodCostSpan);
      if (lv1.crystal > 0) cost.appendChild(createEl('span', 'cost-chip', `💎${lv1.crystal}`));
      btn.appendChild(cost);

      btn.addEventListener('click', () => {
        audio.unlock?.();
        engine?.buildAtActivePad?.(slot.type);
      });

      els.buildOptions.appendChild(btn);
    }
  }

  function updateBuildBar(padInfo) {
    appState.activePad = padInfo || null;
    if (!els.buildBar) return;

    const near = Boolean(padInfo);
    els.buildBar.classList.toggle('hidden', !near);
    if (els.btnTouchBuild) {
      els.btnTouchBuild.classList.toggle('is-ready', near);
      if (els.touchBuildLbl) {
        els.touchBuildLbl.textContent = near && padInfo.building ? '升级' : '建造';
      }
    }
    if (!near) return;

    if (els.buildPadName) {
      els.buildPadName.textContent =
        padInfo.pad?.label || padInfo.label || padInfo.pad?.id || padInfo.id || '海岛基座';
    }

    const wood = Number(appState.hudState.wood) || 0;
    const crystal = Number(appState.hudState.crystal) || 0;
    const bld = padInfo.building || null;

    if (!bld) {
      if (els.buildPadStatus) els.buildPadStatus.textContent = '空基座 · 选择建筑';
      els.buildOptions?.classList.remove('hidden');
      els.buildExisting?.classList.add('hidden');

      const buttons = els.buildOptions?.querySelectorAll('.build-card-btn') || [];
      buttons.forEach((btn) => {
        const type = btn.dataset.buildType;
        const lv1 = BUILDINGS[type]?.levels?.[0];
        if (!lv1) return;
        const canAfford = wood >= lv1.wood && crystal >= lv1.crystal;
        btn.classList.toggle('is-affordable', canAfford);
        btn.classList.toggle('is-short', !canAfford);
      });
    } else {
      const cfg = BUILDINGS[bld.type] || {};
      const lv = Number(bld.level ?? bld.lv ?? 1);
      const maxLv = cfg.levels?.length || 3;
      const hp = Math.max(0, Math.round(Number(bld.hp) || 0));
      const maxHp = Math.max(1, Math.round(Number(bld.maxHp) || 1));

      if (els.buildPadStatus) els.buildPadStatus.textContent = `已驻守 Lv.${lv}`;
      els.buildOptions?.classList.add('hidden');
      els.buildExisting?.classList.remove('hidden');

      if (els.existingName) {
        els.existingName.textContent = `${cfg.icon || '🏰'} ${cfg.name || bld.type} Lv.${lv}`;
      }
      if (els.existingHpBar) {
        els.existingHpBar.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
      }
      if (els.existingHpTxt) {
        els.existingHpTxt.textContent = `${hp}/${maxHp}`;
      }

      const nextCfg = cfg.levels?.[lv];
      if (els.btnPadUpgrade && els.upgradeBtnLabel) {
        if (!nextCfg || lv >= maxLv) {
          els.upgradeBtnLabel.textContent = '已满级';
          els.btnPadUpgrade.disabled = true;
        } else {
          const canUp = wood >= nextCfg.wood && crystal >= nextCfg.crystal;
          els.upgradeBtnLabel.innerHTML = `升级 ${WOOD_ICO_HTML}${nextCfg.wood}${nextCfg.crystal ? ` 💎${nextCfg.crystal}` : ''}`;
          els.btnPadUpgrade.disabled = !canUp;
        }
      }

      if (els.btnPadRepair && els.repairBtnLabel) {
        const damaged = hp < maxHp;
        els.btnPadRepair.disabled = !damaged;
        els.repairBtnLabel.textContent = damaged ? '修复' : '满血';
      }
    }
  }

  function syncTouchControlsVisibility() {
    if (!els.touchControls) return;
    const shouldShow =
      appState.touchManualOverride !== null ? appState.touchManualOverride : isTouchPreferred();
    els.touchControls.classList.toggle('hidden', !shouldShow);
    if (els.btnToggleTouch) {
      els.btnToggleTouch.classList.toggle('is-off', !shouldShow);
    }
  }

  function syncJoystickThumb() {
    const zone = document.getElementById('touch-joystick-zone');
    if (!els.joystickThumb || !inputManager?.getJoystickVisual) return;
    const vis = inputManager.getJoystickVisual();
    if (!vis || !vis.active) {
      zone?.classList.remove('is-dragging');
      els.joystickThumb.style.transform = 'translate(0px, 0px)';
      return;
    }
    zone?.classList.add('is-dragging');
    const dx = (vis.kx || 0) - (vis.ox || 0);
    const dy = (vis.ky || 0) - (vis.oy || 0);
    const scale = 28 / Math.max(1, vis.radius || 54);
    els.joystickThumb.style.transform = `translate(${(dx * scale).toFixed(1)}px, ${(dy * scale).toFixed(1)}px)`;
  }

  function handleStateSync(hudState) {
    if (!hudState) return;
    appState.hudState = { ...appState.hudState, ...hudState };

    const day = Number(hudState.day || 1);
    const totalDays = Number(hudState.totalDays || WORLD_CONFIG.totalDays || 3);
    const rawPhase = hudState.phase || 'day';
    const phase =
      rawPhase === 'night'
        ? 'night'
        : rawPhase === 'victory'
          ? 'victory'
          : rawPhase === 'defeat'
            ? 'defeat'
            : 'day';
    const timeLeft = Math.max(0, Math.ceil(Number(hudState.timeLeft ?? hudState.phaseTimer ?? 0)));

    // 统计夜晚击杀数（当同夜敌怪数量减少时累计）
    const enemyCountNow = Math.max(
      0,
      Math.floor(Number(hudState.enemiesRemaining ?? hudState.enemiesLeft ?? hudState.enemyCount ?? 0))
    );
    if (phase === 'night' && appState.prevPhase === 'night' && enemyCountNow < appState.prevEnemyCount) {
      appState.sessionKills += appState.prevEnemyCount - enemyCountNow;
    }
    appState.prevPhase = phase;
    appState.prevEnemyCount = enemyCountNow;

    if (els.hudDayBadge) els.hudDayBadge.textContent = `第 ${day}/${totalDays} 天`;
    if (els.hudPhaseBadge) {
      els.hudPhaseBadge.textContent =
        phase === 'night' ? '🌙 夜晚' : phase === 'victory' ? '🏆 胜利' : phase === 'defeat' ? '🛡️ 整备' : '☀️ 白天';
      els.hudPhaseBadge.classList.toggle('is-day', phase === 'day');
      els.hudPhaseBadge.classList.toggle('is-night', phase === 'night');
    }
    if (els.hudTimer) els.hudTimer.textContent = `${timeLeft}s`;
    if (els.btnSkipDay) els.btnSkipDay.classList.toggle('hidden', phase !== 'day');

    const baseHp = Math.max(0, Math.round(Number(hudState.baseHp ?? WORLD_CONFIG.baseMaxHp)));
    const baseMaxHp = Math.max(1, Math.round(Number(hudState.baseMaxHp ?? WORLD_CONFIG.baseMaxHp)));
    if (els.hudBaseBar) els.hudBaseBar.style.width = `${Math.min(100, (baseHp / baseMaxHp) * 100)}%`;
    if (els.hudBaseTxt) els.hudBaseTxt.textContent = `${baseHp}`;

    const heroHp = Math.max(0, Math.round(Number(hudState.heroHp ?? WORLD_CONFIG.heroMaxHp)));
    const heroMaxHp = Math.max(1, Math.round(Number(hudState.heroMaxHp ?? WORLD_CONFIG.heroMaxHp)));
    if (els.hudHeroBar) els.hudHeroBar.style.width = `${Math.min(100, (heroHp / heroMaxHp) * 100)}%`;
    if (els.hudHeroTxt) {
      els.hudHeroTxt.textContent = hudState.heroDead ? '复活中' : `${heroHp}`;
    }

    if (els.hudWood) els.hudWood.textContent = String(Math.floor(Number(hudState.wood ?? 0)));
    if (els.hudCrystal) els.hudCrystal.textContent = String(Math.floor(Number(hudState.crystal ?? 0)));

    const combo = Math.max(0, Math.floor(Number(hudState.combo ?? 0)));
    if (els.hudComboPill && els.hudCombo) {
      els.hudComboPill.classList.toggle('hidden', combo <= 0);
      els.hudCombo.textContent = String(combo);
    }
    if (els.bountyComboTag) {
      els.bountyComboTag.classList.toggle('hidden', combo <= 0);
      els.bountyComboTag.textContent = `🔥 ${combo}连击`;
    }

    // 白天 / 夜晚中心面板切换
    if (els.hudBountyPanel && els.hudNightPanel) {
      els.hudBountyPanel.classList.toggle('hidden', phase !== 'day');
      els.hudNightPanel.classList.toggle('hidden', phase !== 'night');
    }

    if (phase === 'night') {
      const enemiesLeft = Math.max(
        0,
        Math.floor(Number(hudState.enemiesRemaining ?? hudState.enemiesLeft ?? hudState.enemyCount ?? 0))
      );
      if (els.hudEnemiesLeft) els.hudEnemiesLeft.textContent = String(enemiesLeft);

      const bossObj = hudState.boss && typeof hudState.boss === 'object' ? hudState.boss : null;
      const bossHp = Number(bossObj ? bossObj.hp : hudState.bossHp ?? 0);
      const bossMaxHp = Math.max(1, Number(bossObj ? bossObj.maxHp : hudState.bossMaxHp ?? 760));
      const bossActive = Boolean(bossObj?.active ?? hudState.bossActive ?? (bossObj && bossHp > 0) ?? (day >= 3 && bossHp > 0));

      if (els.bossHpWrap) {
        els.bossHpWrap.classList.toggle('hidden', !bossActive);
        if (bossActive) {
          if (els.bossHpBar) {
            els.bossHpBar.style.width = `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%`;
          }
          if (els.bossHpTxt) {
            els.bossHpTxt.textContent = `${Math.max(0, Math.round(bossHp))} / ${Math.round(bossMaxHp)}`;
          }
        }
      }
    }

    if (els.touchRollPct) {
      const pct = Math.max(
        0,
        Math.min(
          100,
          Math.round(
            Number(
              hudState.rollChargePct ??
                hudState.ultPercent ??
                hudState.ultCharge ??
                (hudState.rollReady === false ? 0 : 100)
            )
          )
        )
      );
      els.touchRollPct.textContent = `${pct}%`;
    }

    // 监测音频 speakCount 变化以同步按钮 .is-speaking 脉冲
    const currentSpeakCount = audio.getDebugState().speakCount || 0;
    if (currentSpeakCount > appState.lastSpeakCount) {
      appState.lastSpeakCount = currentSpeakCount;
      pulseSpeakButtons();
    }

    if (appState.activePad) {
      updateBuildBar(appState.activePad);
    }
    syncJoystickThumb();
  }

  function handleBountyChange(word) {
    appState.currentBountyWord = word || null;
    if (!word) return;
    if (els.bountyZh) els.bountyZh.textContent = word.zh || word.en || '';
    if (els.bountyEmoji) els.bountyEmoji.textContent = word.emoji || '✨';
    if (els.bountyPhonetic) els.bountyPhonetic.textContent = word.phonetic || '';
    if (els.wrongFeedbackBanner) els.wrongFeedbackBanner.classList.add('hidden');
  }

  function handleWrongFeedback({ targetWord, expectedWord } = {}) {
    const expected = expectedWord || appState.currentBountyWord;
    if (expected?.id && !appState.sessionWrongIds.includes(expected.id)) {
      appState.sessionWrongIds.push(expected.id);
    }
    if (!els.wrongFeedbackBanner || !els.wrongFeedbackText) return;
    if (!expected) return;

    const targetHtml = targetWord
      ? `点到 <b>${escapeHtml(targetWord.en)}</b>（${escapeHtml(targetWord.zh)}），`
      : '';
    const trickyWordHtml = renderTrickyWordHtml(expected.en, expected.tricky);
    els.wrongFeedbackText.innerHTML = `${targetHtml}我们要找的是 ${trickyWordHtml}（${escapeHtml(expected.zh)}）`;
    els.wrongFeedbackBanner.classList.remove('hidden');

    clearTimeout(appState.wrongFeedbackTimer);
    appState.wrongFeedbackTimer = setTimeout(() => {
      els.wrongFeedbackBanner.classList.add('hidden');
    }, 4500);
  }

  function handleGameOver(result = {}) {
    const victory = Boolean(result.victory);
    const wordsCount = Number(result.wordsLearnedCount ?? result.wordsCollected ?? result.words ?? 0);
    const killsCount = Number(result.kills ?? appState.sessionKills ?? 0);
    const baseHpRatio = Math.max(0, Number(result.baseHp ?? 0)) / Math.max(1, WORLD_CONFIG.baseMaxHp);
    const computedStars = victory
      ? result.stars || (baseHpRatio >= 0.75 ? 3 : baseHpRatio >= 0.4 ? 2 : 1)
      : 0;

    const summary = recordRunSummary({
      victory,
      dayReached: result.day ?? appState.hudState.day ?? 1,
      kills: killsCount,
      wordsCollected: wordsCount,
      wrongWordIds: appState.sessionWrongIds,
      stars: computedStars,
    });

    refreshLobbyStats();
    const stars = victory ? Math.max(1, Math.min(3, Number(summary.stars) || 3)) : 0;

    if (els.resultStars) {
      els.resultStars.textContent = victory ? '⭐'.repeat(stars) : '🛡️';
    }
    if (els.modalResultTitle) {
      els.modalResultTitle.textContent = victory ? '🎉 海岛守卫成功！' : '🛡️ 战术整备撤退';
    }
    if (els.resultSubtitle) {
      els.resultSubtitle.textContent = victory
        ? '小鱼和防线稳稳守住了整座海岛与单词宝藏！'
        : '本轮收获的经验与星币已全数保留，复习错词后再战！';
    }

    if (els.resKills) els.resKills.textContent = String(killsCount);
    if (els.resWords) els.resWords.textContent = String(wordsCount);
    if (els.resCombo) els.resCombo.textContent = String(result.maxCombo ?? result.combo ?? 0);
    if (els.resCoins) els.resCoins.textContent = `+${summary.earnedCoins ?? result.earnedCoins ?? 0}`;

    // 渲染本局 FSRS 错词清单（优先本局错词，补充近期错词本）
    if (els.resultWrongList) {
      els.resultWrongList.innerHTML = '';
      const rawIds =
        Array.isArray(result.wrongWords) && result.wrongWords.length > 0
          ? result.wrongWords
          : appState.sessionWrongIds.length > 0
            ? appState.sessionWrongIds
            : getWrongWords().slice(0, 6);
      const seen = new Set();
      const cards = [];
      for (const entry of rawIds) {
        const word = typeof entry === 'string' ? getWordById(entry) : entry;
        if (!word || seen.has(word.id)) continue;
        seen.add(word.id);
        cards.push(word);
      }

      if (cards.length === 0) {
        els.resultWrongList.appendChild(
          createEl('div', 'wrong-empty', '🌟 本局零错词，全词一次命中！太厉害啦！')
        );
      } else {
        for (const word of cards) {
          const card = createEl('div', 'wrong-word-card');
          const main = createEl('div', 'wrong-word-main');
          const enEl = createEl('div', 'wrong-word-en');
          enEl.innerHTML = `${escapeHtml(word.emoji || '📘')} ${renderTrickyWordHtml(word.en, word.tricky)}`;
          main.appendChild(enEl);
          main.appendChild(createEl('div', 'wrong-word-meta', `${word.zh || ''} ${word.phonetic || ''}`));

          const speakBtn = createEl('button', 'wrong-mini-btn', '🔊 跟读');
          speakBtn.type = 'button';
          speakBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            audio.unlock?.();
            audio.speakWord(word.en);
          });

          card.appendChild(main);
          card.appendChild(speakBtn);
          card.addEventListener('click', () => {
            audio.unlock?.();
            audio.speakWord(word.en);
          });
          els.resultWrongList.appendChild(card);
        }
      }
    }

    els.modalResult?.classList.remove('hidden');
  }

  function ensureEngineReady() {
    if (!inputManager) {
      inputManager = createInputManager(els.canvas, {
        fire: els.btnTouchAttack,
        roll: els.btnTouchRoll,
        build: els.btnTouchBuild,
        speak: els.btnTouchSpeak,
      });
    }
    if (!engine) {
      engine = createGameEngine({
        canvas: els.canvas,
        memory: memoryBridge,
        audio,
        input: inputManager,
        callbacks: {
          onStateChange: handleStateSync,
          onStateSync: handleStateSync,
          onBountyChange: handleBountyChange,
          onPadNear: updateBuildBar,
          onWrongFeedback: handleWrongFeedback,
          onPhaseBanner: (b) => b?.title && showToast(b.title, 'info'),
          onToast: showToast,
          onGameOver: handleGameOver,
        },
      });
    }
  }

  function startEyeCareClock() {
    clearInterval(appState.eyeCareInterval);
    appState.eyeCareSeconds = 0;
    appState.eyeCareWarned = false;
    els.eyecareBanner?.classList.add('hidden');
    if (els.playEyecareTimer) els.playEyecareTimer.textContent = '00:00';

    appState.eyeCareInterval = setInterval(() => {
      if (!appState.inPlay) return;
      appState.eyeCareSeconds += 1;
      if (els.playEyecareTimer) {
        els.playEyecareTimer.textContent = formatSecClock(appState.eyeCareSeconds);
      }
      if (appState.eyeCareSeconds >= 900 && !appState.eyeCareWarned) {
        appState.eyeCareWarned = true;
        els.eyecareBanner?.classList.remove('hidden');
      }
    }, 1000);
  }

  function enterPlayScreen() {
    audio.unlock?.();
    audio.preloadSfx?.();
    closeWrongModal();
    els.modalResult?.classList.add('hidden');

    appState.inPlay = true;
    appState.activePad = null;
    appState.currentBountyWord = null;
    appState.sessionWrongIds = [];
    appState.sessionKills = 0;
    appState.prevEnemyCount = 0;
    appState.prevPhase = 'day';
    els.screenLobby?.classList.remove('active');
    els.screenPlay?.classList.add('active');

    syncTouchControlsVisibility();
    syncAudioButtons();
    updateBuildBar(null);
    ensureEngineReady();

    requestAnimationFrame(() => {
      engine?.resize?.();
      engine?.start?.({
        subjectId: appState.subjectId,
        unitScope: appState.unitScope,
        difficulty: appState.difficulty,
      });
    });

    startEyeCareClock();
  }

  function returnToLobby() {
    appState.inPlay = false;
    clearInterval(appState.eyeCareInterval);
    engine?.stop?.();
    els.modalResult?.classList.add('hidden');
    els.screenPlay?.classList.remove('active');
    els.screenLobby?.classList.add('active');
    refreshLobbyStats();
    syncAudioButtons();
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    [els.btnLobbyMute, els.btnPlayMute].forEach((btn) => {
      btn?.addEventListener('click', () => {
        audio.unlock?.();
        audio.toggleMute();
        persistPrefs();
        syncAudioButtons();
      });
    });

    [els.btnLobbyBgm, els.btnPlayBgm].forEach((btn) => {
      btn?.addEventListener('click', () => {
        audio.unlock?.();
        audio.toggleBgm();
        persistPrefs();
        syncAudioButtons();
      });
    });

    els.btnOpenWrong?.addEventListener('click', () => {
      audio.unlock?.();
      audio.playSfx?.('click');
      openWrongModal();
    });

    els.btnCloseWrong?.addEventListener('click', closeWrongModal);
    els.btnCloseWrongFoot?.addEventListener('click', closeWrongModal);
    els.modalWrong?.addEventListener('click', (e) => {
      if (e.target === els.modalWrong) closeWrongModal();
    });

    els.btnClearWrong?.addEventListener('click', () => {
      clearWrongWords();
      audio.playSfx?.('click');
      renderWrongModalList();
      refreshLobbyStats();
    });

    els.btnStartGame?.addEventListener('click', enterPlayScreen);
    els.btnBackLobby?.addEventListener('click', returnToLobby);

    els.btnSkipDay?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.skipDayToNight?.();
    });

    els.btnSpeakWord?.addEventListener('click', () => {
      audio.unlock?.();
      if (engine?.speakCurrentWord) {
        engine.speakCurrentWord();
      } else if (appState.currentBountyWord) {
        audio.speakWord(appState.currentBountyWord.en);
      }
      pulseSpeakButtons();
    });

    els.btnPadUpgrade?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.upgradeActivePad?.();
    });

    els.btnPadRepair?.addEventListener('click', () => {
      audio.unlock?.();
      engine?.repairActivePad?.();
    });

    els.btnToggleTouch?.addEventListener('click', () => {
      const currentlyShown = !els.touchControls?.classList.contains('hidden');
      appState.touchManualOverride = !currentlyShown;
      syncTouchControlsVisibility();
    });

    els.btnDismissEyecare?.addEventListener('click', () => {
      els.eyecareBanner?.classList.add('hidden');
    });

    els.btnResultLobby?.addEventListener('click', returnToLobby);
    els.btnResultRetry?.addEventListener('click', enterPlayScreen);

    // 补充键盘 F 键修复建筑 & Esc 关弹窗
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.modalWrong?.classList.contains('hidden')) {
          closeWrongModal();
        }
        return;
      }
      if (!appState.inPlay) return;
      if (e.code === 'KeyF' || (e.key && e.key.toLowerCase() === 'f')) {
        engine?.repairActivePad?.();
      }
    });

    window.addEventListener('resize', () => {
      if (appState.inPlay) {
        syncTouchControlsVisibility();
        engine?.resize?.();
      }
    });

    // 拖动左半屏动态摇杆时立即隐藏静态提示圈，松开恢复
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((evtName) => {
      els.canvas?.addEventListener(evtName, () => {
        if (appState.inPlay) syncJoystickThumb();
      });
    });
  }

  // ==================== 全局调试钩子 window.__xiaoyuDebug ====================
  window.__xiaoyuDebug = {
    getSnapshot() {
      return engine?.getDebugSnapshot?.() || null;
    },
    getWordAudioMapSize() {
      return Object.keys(WORD_AUDIO_MAP || {}).length;
    },
    getBountyWord() {
      return appState.currentBountyWord || engine?.getDebugSnapshot?.()?.bountyWord || null;
    },
    getAudioState() {
      return audio.getDebugState();
    },
    getMemoryStats() {
      return getStats();
    },
    forcePhase(day, phase) {
      return engine?.debugForcePhase?.(day, phase);
    },
    teleport(x, y) {
      return engine?.debugTeleport?.(x, y);
    },
    hitTarget(kind) {
      return engine?.debugHitTarget?.(kind);
    },
    buildAt(type) {
      return engine?.buildAtActivePad?.(type);
    },
    setVirtualInput(patch) {
      return inputManager?.setVirtualState?.(patch);
    },
    openWrongModal() {
      openWrongModal();
    },
  };

  // 首屏初始化
  renderSubjectPacks();
  renderUnitSelector();
  renderDifficultySelector();
  renderBuildOptionsMarkup();
  refreshLobbyStats();
  syncAudioButtons();
  bindEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApp, { once: true });
} else {
  bootApp();
}
