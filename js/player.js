/**
 * player.js
 * Side-view Underwater Explorer controller: walks along horizontal ship decks
 * and climbs diagonal staircases between upper, middle, and lower floors.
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
      this.climbSpeed = 210;
      this.facing = 1;
      this.onStair = null;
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

      const stair = this.onStair || GG.Collision.findStairNear(this.x, this.y, level.stairs);
      const canEnterStair =
        stair &&
        my !== 0 &&
        !((my < 0 && Math.abs(this.y - Math.min(stair.y1, stair.y2)) <= 2) ||
          (my > 0 && Math.abs(this.y - Math.max(stair.y1, stair.y2)) <= 2));

      if ((this.onStair || canEnterStair) && my !== 0) {
        this.onStair = stair;
        const topY = Math.min(stair.y1, stair.y2);
        const botY = Math.max(stair.y1, stair.y2);
        this.y = Math.max(topY, Math.min(botY, this.y + my * this.climbSpeed * dt));
        const t = (this.y - stair.y1) / (stair.y2 - stair.y1 || 1);
        this.x = stair.x1 + (stair.x2 - stair.x1) * t;

        if (Math.abs(this.y - topY) <= 2 && my < 0) {
          this.y = topY;
          this.onStair = null;
        } else if (Math.abs(this.y - botY) <= 2 && my > 0) {
          this.y = botY;
          this.onStair = null;
        }
      } else if (this.onStair && mx !== 0) {
        const deck = GG.Collision.findDeckAt(this.x, this.y, level.decks, 24);
        if (deck) {
          this.y = deck.y;
          this.onStair = null;
        }
      }

      if (!this.onStair) {
        const deck = GG.Collision.findDeckAt(this.x, this.y, level.decks, 16);
        let nextX = this.x + mx * this.speed * dt;
        if (deck) {
          nextX = Math.max(deck.x1 + 16, Math.min(deck.x2 - 16, nextX));
          this.y = deck.y;
        }
        const resolved = GG.Collision.resolvePlayerRect(
          nextX,
          this.y,
          this.width,
          this.height,
          level.obstacles,
          { minX: 48, maxX: 1232, minY: 130, maxY: 665 }
        );
        this.x = resolved.x;
        this.y = resolved.y;
      }

      if (mx !== 0) this.facing = mx > 0 ? 1 : -1;
      if ((mx !== 0 || (this.onStair && my !== 0)) && audio) audio.playStep();

      if (this.actionTimer <= 0) {
        this.animState = mx !== 0 || (this.onStair && my !== 0) ? 'walk' : 'idle';
      }
    }
  }

  GG.ExplorerPlayer = ExplorerPlayer;
})(window);
