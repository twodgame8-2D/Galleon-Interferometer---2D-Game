/**
 * mechanics.js
 * Wave-splitter rigging-track movement (mouse drag + keyboard shift) and proximity lookup.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  class MechanicsController {
    shiftSplitter(sp, audio) {
      if (sp.aligned) {
        // Toggle slightly off-target so player can adjust, or snap back to target
        const alt = sp.track.min === sp.targetPos ? sp.track.max : sp.track.min;
        this.setSplitterPos(sp, alt);
      } else {
        this.setSplitterPos(sp, sp.targetPos);
      }
      if (audio) audio.playSplitterMove();
      return sp.aligned;
    }

    setSplitterPos(sp, rawPos) {
      const clamped = Math.max(sp.track.min, Math.min(sp.track.max, rawPos));
      const snapDist = Math.abs(clamped - sp.targetPos);
      const finalPos = snapDist <= (sp.snapRadius || 22) ? sp.targetPos : clamped;
      if (sp.track.axis === 'y') {
        sp.y = finalPos;
      } else {
        sp.x = finalPos;
      }
      sp.aligned = Math.abs((sp.track.axis === 'y' ? sp.y : sp.x) - sp.targetPos) <= 2;
      return sp.aligned;
    }

    dragSplitter(sp, pointerX, pointerY) {
      const raw = sp.track.axis === 'y' ? pointerY : pointerX;
      return this.setSplitterPos(sp, raw);
    }

    findNearestSwitch(level, player, maxDist = 90) {
      const pc = player.getCenter();
      let best = null;
      let bestD = maxDist;
      for (const sw of level.switches) {
        const d = Math.hypot(pc.x - sw.x, pc.y - sw.y);
        if (d <= bestD) {
          bestD = d;
          best = sw;
        }
      }
      return best;
    }

    findNearestInteractable(level, player, allBalanced, maxDist = 95) {
      const pc = player.getCenter();
      let best = null;
      let bestD = maxDist;

      const consider = (kind, obj, prompt) => {
        const d = Math.hypot(pc.x - obj.x, pc.y - obj.y);
        if (d <= bestD) {
          bestD = d;
          best = { kind, id: obj.id || kind, obj, prompt };
        }
      };

      for (const sp of level.splitters) {
        consider(
          'splitter',
          sp,
          sp.aligned
            ? `${sp.id} Aligned ✓ (Drag or [E] to adjust)`
            : `[E] or Drag ${sp.id} along track to target`
        );
      }
      for (const sw of level.switches) {
        const mir = level.mirrors.find((m) => m.id === sw.targetMirrorId);
        const deg = mir ? `${mir.angleDeg}°` : '';
        consider('switch', sw, `[Space] / [E] Toggle ${sw.id} → Rotate ${sw.targetMirrorId} +45° (${deg})`);
      }
      if (level.exit) {
        consider(
          'exit',
          level.exit,
          allBalanced
            ? '[E] Enter Restored Exit Hatch!'
            : 'Exit Locked — Balance all wave channels first'
        );
      }
      return best;
    }
  }

  GG.MechanicsController = MechanicsController;
})(window);
