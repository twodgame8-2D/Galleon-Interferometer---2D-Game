/**
 * audio.js
 * Procedural Web Audio API sound effects & gentle underwater ambience with volume/mute controls.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  class AudioEngine {
    constructor(storage) {
      this.ctx = null;
      this.masterGain = null;
      this.ambienceOsc = null;
      this.ambienceGain = null;
      this.volume = 0.7;
      this.musicVolume = 0.5;
      this.muted = false;
      this.ambienceEnabled = true;
      this.lastStepAt = 0;

      if (storage && storage.data && storage.data.settings) {
        const s = storage.data.settings;
        this.volume = typeof s.sfxVolume === 'number' ? s.sfxVolume : (typeof s.volume === 'number' ? s.volume : 0.7);
        this.musicVolume = typeof s.musicVolume === 'number' ? s.musicVolume : 0.5;
        this.muted = Boolean(s.muted);
        this.ambienceEnabled = s.ambience !== false;
      }
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      if (this.ambienceEnabled) this.startAmbience();
      return this.ctx;
    }

    startAmbience() {
      if (!this.ctx || !this.masterGain || this.ambienceOsc) return;
      this.ambienceOsc = this.ctx.createOscillator();
      this.ambienceGain = this.ctx.createGain();
      this.ambienceOsc.type = 'sine';
      this.ambienceOsc.frequency.value = 62;
      this.ambienceGain.gain.value = 0.04 * this.musicVolume;
      this.ambienceOsc.connect(this.ambienceGain);
      this.ambienceGain.connect(this.masterGain);
      this.ambienceOsc.start();
    }

    stopAmbience() {
      if (this.ambienceOsc) {
        try { this.ambienceOsc.stop(); } catch (_e) {}
        this.ambienceOsc.disconnect();
        this.ambienceOsc = null;
      }
      if (this.ambienceGain) {
        this.ambienceGain.disconnect();
        this.ambienceGain = null;
      }
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
      }
    }

    setMusicVolume(v) {
      this.musicVolume = Math.max(0, Math.min(1, Number(v) || 0));
      if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.setTargetAtTime(0.04 * this.musicVolume, this.ctx.currentTime, 0.02);
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
      }
    }

    setAmbience(enabled) {
      this.ambienceEnabled = Boolean(enabled);
      if (this.ambienceEnabled) {
        this.ensureContext();
        this.startAmbience();
      } else {
        this.stopAmbience();
      }
    }

    _tone(freq, endFreq, dur, type = 'sine', gain = 0.14, delay = 0) {
      if (this.muted || this.volume <= 0.001) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    playUiClick() { this._tone(520, 740, 0.07, 'triangle', 0.11); }
    playStep() {
      const now = Date.now();
      if (now - this.lastStepAt < 290) return;
      this.lastStepAt = now;
      this._tone(140, 70, 0.08, 'sine', 0.08);
    }
    playSplitterMove() { this._tone(340, 620, 0.13, 'triangle', 0.13); }
    playSwitchRotate() {
      this._tone(240, 150, 0.09, 'square', 0.09);
      this._tone(420, 560, 0.12, 'triangle', 0.12, 0.03);
    }
    playChannelBalanced() {
      [440, 554, 659].forEach((f, i) => this._tone(f, null, 0.22, 'sine', 0.13, i * 0.06));
    }
    playWarning() { this._tone(520, 400, 0.15, 'sawtooth', 0.09); }
    playLevelComplete() {
      [392, 493.88, 587.33, 783.99].forEach((f, i) => this._tone(f, null, 0.3, 'triangle', 0.14, i * 0.08));
    }
    playGameOver() {
      [250, 180, 120].forEach((f, i) => this._tone(f, null, 0.24, 'sawtooth', 0.11, i * 0.09));
    }
    cleanup() {
      this.stopAmbience();
      if (this.ctx && typeof this.ctx.close === 'function') {
        this.ctx.close().catch(() => {});
        this.ctx = null;
      }
    }
  }

  GG.AudioEngine = AudioEngine;
})(window);
