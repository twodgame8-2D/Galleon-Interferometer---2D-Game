/**
 * collision.js
 * Side-view 2D deck, staircase, AABB, and solid-obstacle collision helpers.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function pointInCircle(px, py, cx, cy, r) {
    return Math.hypot(px - cx, py - cy) <= r;
  }

  function findDeckAt(x, y, decks, tolerance = 14) {
    if (!decks) return null;
    let best = null;
    let bestDist = tolerance + 1;
    for (const d of decks) {
      if (x >= d.x1 - 8 && x <= d.x2 + 8) {
        const dist = Math.abs(y - d.y);
        if (dist <= tolerance && dist < bestDist) {
          best = d;
          bestDist = dist;
        }
      }
    }
    return best;
  }

  function findStairNear(x, y, stairs) {
    if (!stairs) return null;
    for (const s of stairs) {
      const minY = Math.min(s.y1, s.y2) - 14;
      const maxY = Math.max(s.y1, s.y2) + 14;
      if (y < minY || y > maxY) continue;
      const t = Math.max(0, Math.min(1, (y - s.y1) / (s.y2 - s.y1 || 1)));
      const expectedX = s.x1 + (s.x2 - s.x1) * t;
      if (Math.abs(x - expectedX) <= 36) {
        return s;
      }
    }
    return null;
  }

  function resolvePlayerRect(nextX, nextY, w, h, obstacles, bounds) {
    let x = Math.max(bounds.minX, Math.min(bounds.maxX, nextX));
    let y = Math.max(bounds.minY, Math.min(bounds.maxY, nextY));
    if (!obstacles || obstacles.length === 0) return { x, y };

    const halfW = w * 0.5;
    for (const obs of obstacles) {
      const pRect = { x: x - halfW, y: y - h, w, h };
      if (rectsOverlap(pRect, obs)) {
        const pushLeft = obs.x - halfW;
        const pushRight = obs.x + obs.w + halfW;
        x = Math.abs(x - pushLeft) <= Math.abs(pushRight - x) ? pushLeft : pushRight;
      }
    }
    return { x, y };
  }

  GG.Collision = {
    rectsOverlap,
    pointInCircle,
    findDeckAt,
    findStairNear,
    resolvePlayerRect,
  };
})(window);
