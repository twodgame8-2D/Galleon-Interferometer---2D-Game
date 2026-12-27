/**
 * player.js
 * Underwater Explorer controller with smooth WASD/Arrow movement and 6 animation states:
 * idle, walk, interact, solve, startled, victory.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  class ExplorerPlayer {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.width = 32;
      this.height = 56;
      this.speed = 260;
      this.facing = 1;
      this.animState = 'idle';
      this.actionTimer = 0;
      this.outcome = null;
    }

    triggerAnim(name, duration = 0.35) {
      if (this.outcome) return;
      this.animState = name;
      this.actionTimer = duration;
    }

    setOutcome(outcome) {
      this.outcome = outcome;
      this.animState = outcome;
    }

    getRect() {
      return {
        x: this.x - this.width * 0.5,
        y: this.y - this.height,
        w: this.width,
        h: this.height,
      };
    }

    getCenter() {
      return { x: this.x, y: this.y - this.height * 0.5 };
    }

    update(dt, keysDown, level, audio) {
      if (this.outcome) {
        this.animState = this.outcome;
        return;
      }
      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - dt);
      }

      let mx = 0;
      let my = 0;
      if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) mx -= 1;
      if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) mx += 1;
      if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) my -= 1;
      if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) my += 1;

      if (mx !== 0 && my !== 0) {
        const inv = 1 / Math.SQRT2;
        mx *= inv;
        my *= inv;
      }

      const nextX = this.x + mx * this.speed * dt;
      const nextY = this.y + my * this.speed * dt;
      const walked = GG.Collision.resolveWalkableMovement(
        this.x,
        this.y,
        nextX,
        nextY,
        level.walkableAreas
      );
      const resolved = GG.Collision.resolvePlayerRect(
        walked.x,
        walked.y,
        this.width,
        this.height,
        level.obstacles,
        { minX: 48, maxX: 1232, minY: 130, maxY: 665 }
      );
      this.x = resolved.x;
      this.y = resolved.y;

      if (mx !== 0) this.facing = mx > 0 ? 1 : -1;
      if ((mx !== 0 || my !== 0) && audio) audio.playStep();

      if (this.actionTimer <= 0) {
        this.animState = mx !== 0 || my !== 0 ? 'walk' : 'idle';
      }
    }
  }

  GG.ExplorerPlayer = ExplorerPlayer;
})(window);
