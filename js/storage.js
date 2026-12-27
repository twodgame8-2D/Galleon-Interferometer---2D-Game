/**
 * storage.js
 * LocalStorage persistence for unlocked levels, completed chambers, best times, and audio/hint settings.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});
  const STORAGE_KEY = 'galleon_interferometer_easy_v1';

  class StorageManager {
    constructor() {
      this.data = this._load();
    }

    _defaults() {
      return {
        introSeen: false,
        unlockedLevels: [1],
        completedLevels: [],
        bestTimes: {},
        settings: {
          volume: 0.7,
          sfxVolume: 0.7,
          musicVolume: 0.5,
          muted: false,
          ambience: true,
          hints: true,
        },
      };
    }

    _load() {
      const def = this._defaults();
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        return {
          ...def,
          ...parsed,
          settings: { ...def.settings, ...(parsed.settings || {}) },
        };
      } catch (_err) {
        return def;
      }
    }

    save() {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (_err) {
        // Ignore storage quota / private mode errors
      }
    }

    isLevelUnlocked(id) {
      return this.data.unlockedLevels.includes(id);
    }

    isLevelCompleted(id) {
      return this.data.completedLevels.includes(id);
    }

    getHighestUnlocked() {
      return Math.max(1, ...this.data.unlockedLevels);
    }

    hasProgress() {
      return this.data.completedLevels.length > 0 || this.getHighestUnlocked() > 1;
    }

    markIntroSeen() {
      this.data.introSeen = true;
      this.save();
    }

    recordCompletion(levelId, clearTimeSec) {
      if (!this.data.completedLevels.includes(levelId)) {
        this.data.completedLevels.push(levelId);
      }
      const nextId = levelId + 1;
      if (nextId <= 5 && !this.data.unlockedLevels.includes(nextId)) {
        this.data.unlockedLevels.push(nextId);
      }
      const prev = this.data.bestTimes[levelId];
      if (prev === undefined || clearTimeSec < prev) {
        this.data.bestTimes[levelId] = Number(clearTimeSec.toFixed(1));
      }
      this.save();
      return {
        timeSec: Number(clearTimeSec.toFixed(1)),
        bestTime: this.data.bestTimes[levelId],
      };
    }

    updateSettings(patch) {
      this.data.settings = { ...this.data.settings, ...patch };
      this.save();
    }

    resetProgress() {
      const settings = { ...this.data.settings };
      this.data = this._defaults();
      this.data.settings = settings;
      this.save();
    }
  }

  GG.StorageManager = StorageManager;
})(window);
