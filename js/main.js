/**
 * main.js
 * Application entry point, game-state machine, keyboard/mouse drag controls, and requestAnimationFrame loop.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  const INTRO_SCENES = [
    { end: 5, tag: 'SCENE I · THE SUNKEN GALLEON', sub: 'Deep beneath the ocean lies an ancient galleon carrying the experimental Interferometer.', title: false },
    { end: 10, tag: 'SCENE II · DESTRUCTIVE RIPPLES', sub: 'Its rigging-ballast channels have grown unstable, sending destructive ripples through five chambers.', title: false },
    { end: 15, tag: 'SCENE III · THE EXPLORER', sub: 'As a young underwater explorer, align splitters, rotate 45° mirrors, and restore the galleon.', title: true },
  ];

  class GalleonApp {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.storage = new GG.StorageManager();
      this.audio = new GG.AudioEngine(this.storage);
      this.levels = new GG.LevelRegistry();
      this.waves = new GG.WaveSystem();
      this.mirrors = new GG.MirrorSystem();
      this.mechanics = new GG.MechanicsController();
      this.renderer = new GG.GameRenderer(this.canvas);

      this.state = 'MAIN_MENU';
      this.currentLevel = null;
      this.player = null;
      this.waveSol = null;
      this.timeRemaining = 180;
      this.elapsed = 0;
      this.introTime = 0;
      this.globalTime = 0;
      this.keysDown = new Set();
      this.draggingSplitter = null;

      this.ui = new GG.UIManager(this.storage, this.levels, this.audio, {
        onSkipIntro: () => this._finishIntro(),
        onReplayIntro: () => this._startIntro(),
        onStartLevel: (id) => this._startLevel(id),
        onRestart: () => this.currentLevel && this._startLevel(this.currentLevel.id),
        onNextLevel: () => this.currentLevel && this._startLevel(Math.min(5, this.currentLevel.id + 1)),
        onPause: () => this._pause(),
        onResume: () => this._resume(),
        onMenu: () => this._toMenu(),
      });

      this._bindInput();
      global.GalleonApp = this;
    }

    _toCanvasCoords(e) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * 1280,
        y: ((e.clientY - r.top) / r.height) * 720,
      };
    }

    _bindInput() {
      global.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if (this.keysDown.has(e.code)) return;
        this.keysDown.add(e.code);

        if (this.state === 'STORY_INTRO' && (e.code === 'Escape' || e.code === 'Space')) {
          this._finishIntro();
        } else if (this.state === 'PLAYING') {
          if (e.code === 'Escape') this._pause();
          else if (e.code === 'KeyR') this._startLevel(this.currentLevel.id);
          else if (e.code === 'Space') this._useNearbySwitch();
          else if (e.code === 'KeyE') this._interactNearby();
        } else if (this.state === 'PAUSED' && e.code === 'Escape') {
          this._resume();
        }
      });

      global.addEventListener('keyup', (e) => {
        this.keysDown.delete(e.code);
      });

      this.canvas.addEventListener('mousedown', (e) => {
        if (this.state !== 'PLAYING' || !this.currentLevel) return;
        const pt = this._toCanvasCoords(e);
        const sp = this.currentLevel.splitters.find((s) => Math.hypot(pt.x - s.x, pt.y - s.y) <= 30);
        if (sp) {
          this.draggingSplitter = sp;
          return;
        }
        const sw = this.currentLevel.switches.find((s) => Math.hypot(pt.x - s.x, pt.y - s.y) <= 32);
        if (sw) {
          this.mirrors.toggleSwitch(sw, this.currentLevel, this.audio);
          this.player.triggerAnim('interact', 0.3);
          this.waveSol = this.waves.solve(this.currentLevel);
        }
      });

      global.addEventListener('mousemove', (e) => {
        if (!this.draggingSplitter || this.state !== 'PLAYING') return;
        const pt = this._toCanvasCoords(e);
        this.mechanics.dragSplitter(this.draggingSplitter, pt.x, pt.y);
        this.waveSol = this.waves.solve(this.currentLevel);
      });

      global.addEventListener('mouseup', () => {
        if (this.draggingSplitter && this.audio) this.audio.playSplitterMove();
        this.draggingSplitter = null;
      });
    }

    _useNearbySwitch() {
      const sw = this.mechanics.findNearestSwitch(this.currentLevel, this.player);
      if (sw) {
        this.mirrors.toggleSwitch(sw, this.currentLevel, this.audio);
        this.player.triggerAnim('solve', 0.3);
        this.waveSol = this.waves.solve(this.currentLevel);
      }
    }

    _interactNearby() {
      const near = this.mechanics.findNearestInteractable(
        this.currentLevel,
        this.player,
        this.waveSol && this.waveSol.allBalanced
      );
      if (!near) return;
      if (near.kind === 'splitter') {
        this.mechanics.shiftSplitter(near.obj, this.audio);
        this.player.triggerAnim('interact', 0.3);
        this.waveSol = this.waves.solve(this.currentLevel);
      } else if (near.kind === 'switch') {
        this.mirrors.toggleSwitch(near.obj, this.currentLevel, this.audio);
        this.player.triggerAnim('solve', 0.3);
        this.waveSol = this.waves.solve(this.currentLevel);
      } else if (near.kind === 'exit' && this.waveSol && this.waveSol.allBalanced) {
        this._completeLevel();
      }
    }

    boot() {
      if (this.storage.data.introSeen) this._toMenu();
      else this._startIntro();

      let last = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
        last = now;
        this.globalTime += dt;
        this._update(dt);
        this._render();
        global.requestAnimationFrame(loop);
      };
      global.requestAnimationFrame(loop);
    }

    _startIntro() {
      this.state = 'STORY_INTRO';
      this.introTime = 0;
      this.ui.showState('STORY_INTRO');
    }

    _finishIntro() {
      this.storage.markIntroSeen();
      this._toMenu();
    }

    _toMenu() {
      this.keysDown.clear();
      this.state = 'MAIN_MENU';
      this.ui.refreshMainMenu();
      this.ui.showState('MAIN_MENU');
    }

    _startLevel(id) {
      this.keysDown.clear();
      this.currentLevel = this.levels.createLevel(id);
      this.player = new GG.ExplorerPlayer(this.currentLevel.spawn.x, this.currentLevel.spawn.y);
      this.waveSol = this.waves.solve(this.currentLevel);
      this.timeRemaining = this.currentLevel.timeLimit;
      this.elapsed = 0;
      this.state = 'PLAYING';
      this.ui.showState('PLAYING');
    }

    _pause() {
      this.keysDown.clear();
      this.state = 'PAUSED';
      const lbl = document.getElementById('pause-level-label');
      if (lbl && this.currentLevel) lbl.textContent = `Level ${this.currentLevel.id} – ${this.currentLevel.name}`;
      this.ui.showState('PAUSED');
    }

    _resume() {
      this.keysDown.clear();
      this.state = 'PLAYING';
      this.ui.showState('PLAYING');
    }

    _completeLevel() {
      this.keysDown.clear();
      this.player.setOutcome('victory');
      if (this.audio) this.audio.playLevelComplete();
      const rec = this.storage.recordCompletion(this.currentLevel.id, this.elapsed);
      if (this.currentLevel.id === 5) {
        this.state = 'FINAL_VICTORY';
        this.ui.showFinalVictory(rec);
      } else {
        this.state = 'LEVEL_COMPLETE';
        this.ui.showLevelComplete(this.currentLevel, rec);
      }
    }

    _gameOver(reason) {
      this.keysDown.clear();
      this.state = 'GAME_OVER';
      if (this.audio) this.audio.playGameOver();
      this.ui.showGameOver(reason);
    }

    _update(dt) {
      if (this.state === 'STORY_INTRO') {
        this.introTime += dt;
        const sc = INTRO_SCENES.find((s) => this.introTime < s.end) || INTRO_SCENES[INTRO_SCENES.length - 1];
        this.ui.updateIntro(sc.tag, sc.sub, Math.min(100, (this.introTime / 15) * 100), sc.title);
        if (this.introTime >= 15) this._finishIntro();
        return;
      }
      if (this.state !== 'PLAYING' || !this.currentLevel) return;

      this.elapsed += dt;
      this.timeRemaining -= dt;
      if (this.timeRemaining <= 0) {
        this._gameOver('Time ran out before the chamber could be balanced.');
        return;
      }

      this.player.update(dt, this.keysDown, this.currentLevel, this.audio);
      this.mirrors.updateVisuals(this.currentLevel, dt);
      for (const b of this.currentLevel.ballasts) {
        b.update(dt, this.audio, this.player);
        if (b.checkHit(this.player, this.currentLevel)) {
          this._gameOver('Struck by a surging Cannon Ballast! Wait in Safe Zones when it flashes amber.');
          return;
        }
      }

      this.waveSol = this.waves.solve(this.currentLevel);
      if (this.currentLevel.exit) {
        const ex = this.currentLevel.exit;
        const atExit = Math.abs(this.player.x - ex.x) <= 30 && Math.abs((this.player.y - 28) - ex.y) <= 46;
        if (atExit && this.waveSol.allBalanced) {
          this._completeLevel();
          return;
        }
      }
      const near = this.mechanics.findNearestInteractable(
        this.currentLevel,
        this.player,
        this.waveSol.allBalanced
      );
      this.ui.updateHud(this.currentLevel, this.waveSol, this.timeRemaining, near);
    }

    _render() {
      if (this.state === 'STORY_INTRO') {
        this.renderer.renderIntro(this.introTime, this.globalTime);
      } else if (this.currentLevel && ['PLAYING', 'PAUSED', 'LEVEL_COMPLETE', 'GAME_OVER', 'FINAL_VICTORY'].includes(this.state)) {
        const near = this.mechanics.findNearestInteractable(
          this.currentLevel,
          this.player,
          this.waveSol && this.waveSol.allBalanced
        );
        this.renderer.renderGameplay(this.currentLevel, this.player, this.waveSol, near, this.globalTime);
      } else {
        this.renderer.renderMenuBackdrop(this.globalTime);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    new GalleonApp().boot();
  });

  GG.GalleonApp = GalleonApp;
})(window);
