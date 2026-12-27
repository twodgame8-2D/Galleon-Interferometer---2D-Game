/**
 * collision.js
 * Deterministic 2D AABB overlap, circle proximity, and solid deck obstacle resolution.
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
        const pushUp = obs.y;
        const pushDown = obs.y + obs.h + h;
        const dxL = Math.abs(x - pushLeft);
        const dxR = Math.abs(pushRight - x);
        const dyU = Math.abs(y - pushUp);
        const dyD = Math.abs(pushDown - y);
        const minD = Math.min(dxL, dxR, dyU, dyD);
        if (minD === dxL) x = pushLeft;
        else if (dxR === minD) x = pushRight;
        else if (dyU === minD) y = pushUp;
        else y = pushDown;
      }
    }
    return { x, y };
  }

  function pointInWalkable(x, y, walkableAreas) {
    if (!walkableAreas || walkableAreas.length === 0) return true;
    return walkableAreas.some((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h);
  }

  function resolveWalkableMovement(curX, curY, nextX, nextY, walkableAreas) {
    if (!walkableAreas || walkableAreas.length === 0) return { x: nextX, y: nextY };
    if (pointInWalkable(nextX, nextY, walkableAreas)) return { x: nextX, y: nextY };
    if (pointInWalkable(nextX, curY, walkableAreas)) return { x: nextX, y: curY };
    if (pointInWalkable(curX, nextY, walkableAreas)) return { x: curX, y: nextY };
    return { x: curX, y: curY };
  }

  GG.Collision = {
    rectsOverlap,
    pointInCircle,
    resolvePlayerRect,
    pointInWalkable,
    resolveWalkableMovement,
  };
})(window);
