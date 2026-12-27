/**
 * obstacles.js
 * Predictable, forgiving Cannon Ballast rail hazards with visual warnings and safe zones.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  class CannonBallast {
    constructor(def) {
      this.id = def.id;
      this.minX = def.minX;
      this.maxX = def.maxX;
      this.y = def.y;
      this.x = def.startX ?? def.minX;
      this.dir = def.startDir ?? 1;
      this.patrolSpeed = def.patrolSpeed ?? 55;
      this.surgeSpeed = def.surgeSpeed ?? 175;
      this.patrolDuration = def.patrolDuration ?? 5.0;
      this.warningDuration = def.warningDuration ?? 2.2;
      this.cooldownDuration = def.cooldownDuration ?? 1.5;
      this.state = 'patrol'; // 'patrol' | 'warning' | 'surge' | 'cooldown'
      this.timer = 0;
    }

    update(dt, audio, player) {
      this.timer += dt;
      if (this.state === 'patrol') {
        this.x += this.dir * this.patrolSpeed * dt;
        if (this.x >= this.maxX) {
          this.x = this.maxX;
          this.dir = -1;
        } else if (this.x <= this.minX) {
          this.x = this.minX;
          this.dir = 1;
        }
        if (this.timer >= this.patrolDuration) {
          this.state = 'warning';
          this.timer = 0;
          this.dir = Math.abs(this.x - this.minX) < Math.abs(this.x - this.maxX) ? 1 : -1;
          if (audio) audio.playWarning();
          if (player && Math.hypot(player.x - this.x, player.y - this.y) < 160) {
            player.triggerAnim('startled', 0.35);
          }
        }
      } else if (this.state === 'warning') {
        if (this.timer >= this.warningDuration) {
          this.state = 'surge';
          this.timer = 0;
        }
      } else if (this.state === 'surge') {
        this.x += this.dir * this.surgeSpeed * dt;
        if ((this.dir > 0 && this.x >= this.maxX) || (this.dir < 0 && this.x <= this.minX)) {
          this.x = Math.max(this.minX, Math.min(this.maxX, this.x));
          this.state = 'cooldown';
          this.timer = 0;
        }
      } else if (this.state === 'cooldown') {
        if (this.timer >= this.cooldownDuration) {
          this.state = 'patrol';
          this.timer = 0;
          this.dir *= -1;
        }
      }
    }

    getRect() {
      return { x: this.x - 24, y: this.y - 16, w: 48, h: 36 };
    }

    checkHit(player, level) {
      if (this.state !== 'surge') return false;
      const pRect = player.getRect();
      // Safe zones protect the explorer completely
      if (level.safeZones && level.safeZones.some((sz) => GG.Collision.rectsOverlap(pRect, sz))) {
        return false;
      }
      return GG.Collision.rectsOverlap(pRect, this.getRect());
    }
  }

  GG.CannonBallast = CannonBallast;
})(window);
