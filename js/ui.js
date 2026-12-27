/**
 * ui.js
 * Manages all 8 game-state overlays, Level Selection cards, HUD telemetry, and settings bindings.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  const SCREENS = {
    STORY_INTRO: 'story-intro-screen',
    MAIN_MENU: 'main-menu-screen',
    LEVEL_SELECTION: 'level-select-screen',
    CONTROLS: 'controls-screen',
    SETTINGS: 'settings-screen',
    CREDITS: 'credits-screen',
    PLAYING: 'gameplay-hud',
    PAUSED: 'pause-screen',
    LEVEL_COMPLETE: 'level-complete-screen',
    GAME_OVER: 'game-over-screen',
    FINAL_VICTORY: 'final-victory-screen',
  };

  class UIManager {
    constructor(storage, levels, audio, cb) {
      this.storage = storage;
      this.levels = levels;
      this.audio = audio;
      this.cb = cb || {};
      this.returnScreen = 'MAIN_MENU';
      this._bindButtons();
      this.syncSettings();
      this.refreshMainMenu();
    }

    _onClick(id, fn) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', () => {
        if (this.audio) {
          this.audio.ensureContext();
          this.audio.playUiClick();
        }
        fn();
      });
    }

    _bindButtons() {
      this._onClick('btn-skip-intro', () => this.cb.onSkipIntro && this.cb.onSkipIntro());
      this._onClick('btn-play-game', () => this.cb.onStartLevel && this.cb.onStartLevel(1));
      this._onClick('btn-continue-game', () => this.cb.onStartLevel && this.cb.onStartLevel(this.storage.getHighestUnlocked()));
      this._onClick('btn-level-select', () => {
        this.renderLevelSelect();
        this.showState('LEVEL_SELECTION');
      });
      this._onClick('btn-controls-menu', () => {
        this.returnScreen = 'MAIN_MENU';
        this.showState('CONTROLS');
      });
      this._onClick('btn-settings-menu', () => {
        this.returnScreen = 'MAIN_MENU';
        this.syncSettings();
        this.showState('SETTINGS');
      });
      this._onClick('btn-credits-menu', () => this.showState('CREDITS'));
      this._onClick('btn-credits-back', () => this.showState('MAIN_MENU'));
      this._onClick('btn-replay-intro', () => this.cb.onReplayIntro && this.cb.onReplayIntro());
      this._onClick('btn-level-back', () => this.showState('MAIN_MENU'));
      this._onClick('btn-controls-back', () => this.showState(this.returnScreen));
      this._onClick('btn-settings-back', () => this.showState(this.returnScreen));

      this._onClick('btn-hud-restart', () => this.cb.onRestart && this.cb.onRestart());
      this._onClick('btn-hud-pause', () => this.cb.onPause && this.cb.onPause());
      this._onClick('btn-hud-hint', () => {
        const next = this.storage.data.settings.hints === false;
        this.storage.updateSettings({ hints: next });
        this.syncSettings();
      });
      this._onClick('btn-pause-resume', () => this.cb.onResume && this.cb.onResume());
      this._onClick('btn-pause-restart', () => this.cb.onRestart && this.cb.onRestart());
      this._onClick('btn-pause-settings', () => {
        this.returnScreen = 'PAUSED';
        this.syncSettings();
        this.showState('SETTINGS');
      });
      this._onClick('btn-pause-menu', () => this.cb.onMenu && this.cb.onMenu());

      this._onClick('btn-next-level', () => this.cb.onNextLevel && this.cb.onNextLevel());
      this._onClick('btn-replay-level', () => this.cb.onRestart && this.cb.onRestart());
      this._onClick('btn-complete-menu', () => this.cb.onMenu && this.cb.onMenu());

      this._onClick('btn-gameover-restart', () => this.cb.onRestart && this.cb.onRestart());
      this._onClick('btn-gameover-menu', () => this.cb.onMenu && this.cb.onMenu());

      this._onClick('btn-final-levels', () => {
        this.renderLevelSelect();
        this.showState('LEVEL_SELECTION');
      });
      this._onClick('btn-final-menu', () => this.cb.onMenu && this.cb.onMenu());

      this._onClick('btn-reset-save', () => {
        this.storage.resetProgress();
        this.refreshMainMenu();
        this.renderLevelSelect();
      });

      const vol = document.getElementById('setting-volume');
      const volLbl = document.getElementById('setting-volume-label');
      if (vol) {
        vol.addEventListener('input', (e) => {
          const val = Number(e.target.value) / 100;
          if (this.audio) this.audio.setVolume(val);
          this.storage.updateSettings({ sfxVolume: val, volume: val });
          if (volLbl) volLbl.textContent = `${e.target.value}%`;
        });
      }
      const mVol = document.getElementById('setting-music-volume');
      const mVolLbl = document.getElementById('setting-music-volume-label');
      if (mVol) {
        mVol.addEventListener('input', (e) => {
          const val = Number(e.target.value) / 100;
          if (this.audio) this.audio.setMusicVolume(val);
          this.storage.updateSettings({ musicVolume: val });
          if (mVolLbl) mVolLbl.textContent = `${e.target.value}%`;
        });
      }
      const mute = document.getElementById('setting-mute');
      if (mute) {
        mute.addEventListener('change', (e) => {
          if (this.audio) this.audio.setMuted(e.target.checked);
          this.storage.updateSettings({ muted: e.target.checked });
        });
      }
      const amb = document.getElementById('setting-music');
      if (amb) {
        amb.addEventListener('change', (e) => {
          if (this.audio) this.audio.setAmbience(e.target.checked);
          this.storage.updateSettings({ ambience: e.target.checked });
        });
      }
      const hints = document.getElementById('setting-hints');
      if (hints) {
        hints.addEventListener('change', (e) => {
          this.storage.updateSettings({ hints: e.target.checked });
        });
      }
    }

    showState(stateKey) {
      const targetId = SCREENS[stateKey];
      Object.values(SCREENS).forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (id === targetId) el.classList.remove('hidden');
        else el.classList.add('hidden');
      });
    }

    syncSettings() {
      const s = this.storage.data.settings;
      const pct = Math.round((s.sfxVolume ?? s.volume ?? 0.7) * 100);
      const mpct = Math.round((s.musicVolume ?? 0.5) * 100);
      const vol = document.getElementById('setting-volume');
      const volLbl = document.getElementById('setting-volume-label');
      const mVol = document.getElementById('setting-music-volume');
      const mVolLbl = document.getElementById('setting-music-volume-label');
      const mute = document.getElementById('setting-mute');
      const hints = document.getElementById('setting-hints');
      if (vol) vol.value = String(pct);
      if (volLbl) volLbl.textContent = `${pct}%`;
      if (mVol) mVol.value = String(mpct);
      if (mVolLbl) mVolLbl.textContent = `${mpct}%`;
      if (mute) mute.checked = Boolean(s.muted);
      if (hints) hints.checked = s.hints !== false;
    }

    refreshMainMenu() {
      const cont = document.getElementById('btn-continue-game');
      const sum = document.getElementById('menu-save-summary');
      if (cont) cont.disabled = !this.storage.hasProgress();
      if (sum) {
        const done = this.storage.data.completedLevels.length;
        sum.textContent = `Progress: ${done} / 5 Chambers Restored`;
      }
    }

    renderLevelSelect() {
      const grid = document.getElementById('level-cards-grid');
      if (!grid) return;
      grid.innerHTML = '';
      this.levels.getCatalog().forEach((meta) => {
        const unlocked = this.storage.isLevelUnlocked(meta.id);
        const completed = this.storage.isLevelCompleted(meta.id);
        const best = this.storage.data.bestTimes[meta.id];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `level-card level-card-${meta.id} ${unlocked ? 'unlocked' : 'locked'}`;
        card.disabled = !unlocked;
        const previews = {
          1: '━━ S1 ━━ M1 ━━ CH1',
          2: '━━ S1 ━━ S2 ━━ CH1 & CH2',
          3: '━━ S1 ↗ M1 ↘ M2 ━━ CH1',
          4: '━━ S1 ↘ S2 ━━ S3 ━━ CH1 & CH2',
          5: '━━ S1 ↘ S2 ↘ S3 ━━ CH1–CH3',
        };
        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">LEVEL ${meta.id}</span>
            <span class="easy-badge">EASY</span>
          </div>
          <div class="level-preview-bar">${previews[meta.id] || ''}</div>
          <h4>${meta.name.toUpperCase()}</h4>
          <p>${meta.subtitle}</p>
          <div class="level-card-foot">
            <span>${completed ? `Cleared · ${best !== undefined ? `${best}s` : ''}` : unlocked ? 'Unlocked' : `Clear Level ${meta.id - 1}`}</span>
            <strong>${unlocked ? (completed ? '✓ REPLAY' : '▶ PLAY') : '🔒 LOCKED'}</strong>
          </div>
        `;
        if (unlocked) {
          card.addEventListener('click', () => {
            if (this.audio) {
              this.audio.ensureContext();
              this.audio.playUiClick();
            }
            if (this.cb.onStartLevel) this.cb.onStartLevel(meta.id);
          });
        }
        grid.appendChild(card);
      });
    }

    updateIntro(sceneTag, subtitle, progressPct, showTitle) {
      const elTag = document.getElementById('intro-scene-badge');
      const elSub = document.getElementById('intro-subtitle-text');
      const elFill = document.getElementById('intro-progress-fill');
      const elTitle = document.getElementById('intro-title-card');
      if (elTag) elTag.textContent = sceneTag;
      if (elSub) elSub.textContent = subtitle;
      if (elFill) elFill.style.width = `${progressPct}%`;
      if (elTitle) elTitle.classList.toggle('hidden', !showTitle);
    }

    updateHud(level, waveSol, timeRemaining, nearTarget) {
      const elTitle = document.getElementById('hud-level-title');
      const elObj = document.getElementById('hud-objective');
      const elProg = document.getElementById('hud-progress-text');
      const elFill = document.getElementById('hud-progress-fill');
      const elStatus = document.getElementById('hud-channel-status');
      const elMir = document.getElementById('hud-mirror-info');
      const elTimer = document.getElementById('hud-timer');
      const elBal = document.getElementById('hud-ballast-warning');
      const elHint = document.getElementById('hud-hint-panel');
      const elHintText = document.getElementById('hud-hint-text');
      const elPrompt = document.getElementById('hud-interact-prompt');

      if (elTitle) elTitle.textContent = `LEVEL ${level.id} · ${level.name.toUpperCase()}`;
      if (elObj) elObj.textContent = level.objective || '';
      if (elProg) elProg.textContent = `${waveSol.balancedCount} / ${waveSol.totalChannels}`;
      if (elFill) elFill.style.width = `${(waveSol.balancedCount / Math.max(1, waveSol.totalChannels)) * 100}%`;
      if (elStatus) {
        elStatus.textContent = waveSol.allBalanced
          ? 'All Channels Balanced! Enter the Exit Hatch.'
          : `${waveSol.totalChannels - waveSol.balancedCount} channel(s) still need alignment.`;
      }
      if (elMir) {
        elMir.textContent = level.mirrors.map((m) => `${m.id}:${m.angleDeg}°`).join(' ');
      }
      if (elTimer) elTimer.textContent = `⏱ ${Math.max(0, Math.ceil(timeRemaining))}s`;
      if (elBal) {
        const warn = level.ballasts.some((b) => b.state === 'warning');
        const surge = level.ballasts.some((b) => b.state === 'surge');
        elBal.classList.remove('warn', 'danger');
        if (surge) {
          elBal.textContent = 'Ballast: SURGING!';
          elBal.classList.add('danger');
        } else if (warn) {
          elBal.textContent = 'Ballast: Warning!';
          elBal.classList.add('warn');
        } else {
          elBal.textContent = level.ballasts.length ? 'Ballast: Safe' : 'No Ballast';
        }
      }
      if (elHint && elHintText) {
        const showHints = this.storage.data.settings.hints !== false;
        if (showHints && level.hint) {
          elHint.classList.remove('hidden');
          elHintText.textContent = level.hint;
        } else {
          elHint.classList.add('hidden');
        }
      }
      if (elPrompt) {
        if (nearTarget && nearTarget.prompt) {
          elPrompt.classList.remove('hidden');
          elPrompt.textContent = nearTarget.prompt;
        } else {
          elPrompt.classList.add('hidden');
        }
      }
    }

    showLevelComplete(level, record) {
      const t = document.getElementById('complete-title');
      const m = document.getElementById('complete-message');
      const s = document.getElementById('complete-stats');
      if (t) t.textContent = `Level ${level.id}: ${level.name} Complete!`;
      if (m) m.textContent = 'Destructive ripples cancelled cleanly.';
      if (s) s.innerHTML = `<div class="stat-pill">Clear Time: <strong>${record.timeSec}s</strong></div><div class="stat-pill">Best: <strong>${record.bestTime}s</strong></div>`;
      this.showState('LEVEL_COMPLETE');
    }

    showFinalVictory(record) {
      const s = document.getElementById('final-stats');
      if (s) s.innerHTML = `<div class="stat-pill">Final Chamber Time: <strong>${record.timeSec}s</strong></div>`;
      this.showState('FINAL_VICTORY');
    }

    showGameOver(reason) {
      const r = document.getElementById('gameover-reason');
      if (r) r.textContent = reason;
      this.showState('GAME_OVER');
    }
  }

  GG.UIManager = UIManager;
})(window);
