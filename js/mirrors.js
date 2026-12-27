/**
 * mirrors.js
 * Mirror panel rotation system: each switch toggle rotates its connected mirror by exactly 45 degrees.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  class MirrorSystem {
    rotateMirror(mirror, audio) {
      mirror.angleDeg = (mirror.angleDeg + 45) % 360;
      if (audio) audio.playSwitchRotate();
      return mirror.angleDeg;
    }

    toggleSwitch(sw, level, audio) {
      sw.toggleCount = (sw.toggleCount || 0) + 1;
      const mirror = level.mirrors.find((m) => m.id === sw.targetMirrorId);
      if (mirror) {
        return this.rotateMirror(mirror, audio);
      }
      return null;
    }

    updateVisuals(level, dt) {
      for (const mir of level.mirrors) {
        let diff = mir.angleDeg - mir.visualAngleDeg;
        if (diff < -180) diff += 360;
        if (diff > 180) diff -= 360;
        mir.visualAngleDeg += diff * Math.min(1, dt * 14);
      }
    }

    isAligned(mirror) {
      if (mirror.targetAngleDeg === undefined || mirror.targetAngleDeg === null) return true;
      return mirror.angleDeg % 180 === mirror.targetAngleDeg % 180;
    }
  }

  GG.MirrorSystem = MirrorSystem;
})(window);
