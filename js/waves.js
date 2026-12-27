/**
 * waves.js
 * Deterministic ray-routed underwater wave propagation and phasor interference solver.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  function rayCircleDist(ox, oy, dx, dy, cx, cy, r, minT = 14) {
    const vx = cx - ox;
    const vy = cy - oy;
    const proj = vx * dx + vy * dy;
    if (proj <= minT) return null;
    const perpSq = vx * vx + vy * vy - proj * proj;
    if (perpSq > r * r) return null;
    return proj;
  }

  function rayWallDist(ox, oy, dx, dy, width, height) {
    let tMin = 2000;
    if (dx > 0.001) tMin = Math.min(tMin, (width - 24 - ox) / dx);
    if (dx < -0.001) tMin = Math.min(tMin, (24 - ox) / dx);
    if (dy > 0.001) tMin = Math.min(tMin, (height - 44 - oy) / dy);
    if (dy < -0.001) tMin = Math.min(tMin, (52 - oy) / dy);
    return Math.max(10, tMin);
  }

  class WaveSystem {
    solve(level) {
      const segments = [];
      const channelArrivals = {};
      level.channels.forEach((ch) => {
        channelArrivals[ch.id] = [];
      });

      const queue = [];
      level.emitters.forEach((em) => {
        const rad = degToRad(em.dirDeg);
        queue.push({
          x: em.x + Math.cos(rad) * 16,
          y: em.y + Math.sin(rad) * 16,
          dx: Math.cos(rad),
          dy: Math.sin(rad),
          amp: em.amp ?? 1.0,
          phaseDeg: em.phaseDeg ?? 0,
          depth: 0,
          ignoreId: em.id,
        });
      });

      while (queue.length > 0) {
        const ray = queue.shift();
        if (ray.depth > 10 || ray.amp < 0.05) continue;

        let bestHit = null;
        let bestDist = rayWallDist(ray.x, ray.y, ray.dx, ray.dy, 1280, 720);

        for (const sp of level.splitters) {
          if (sp.id === ray.ignoreId) continue;
          const dist = rayCircleDist(ray.x, ray.y, ray.dx, ray.dy, sp.x, sp.y, 26);
          if (dist !== null && dist < bestDist) {
            bestDist = dist;
            bestHit = { kind: 'splitter', obj: sp };
          }
        }

        for (const mir of level.mirrors) {
          if (mir.id === ray.ignoreId) continue;
          const dist = rayCircleDist(ray.x, ray.y, ray.dx, ray.dy, mir.x, mir.y, 24);
          if (dist !== null && dist < bestDist) {
            const alpha = degToRad(mir.angleDeg);
            const nx = -Math.sin(alpha);
            const ny = Math.cos(alpha);
            const dot = ray.dx * nx + ray.dy * ny;
            if (Math.abs(dot) >= 0.14) {
              bestDist = dist;
              bestHit = { kind: 'mirror', obj: mir, nx, ny, dot };
            }
          }
        }

        for (const ch of level.channels) {
          if (ch.id === ray.ignoreId) continue;
          const dist = rayCircleDist(ray.x, ray.y, ray.dx, ray.dy, ch.x, ch.y, 28);
          if (dist !== null && dist < bestDist) {
            bestDist = dist;
            bestHit = { kind: 'channel', obj: ch };
          }
        }

        const endX = bestHit ? bestHit.obj.x : ray.x + ray.dx * bestDist;
        const endY = bestHit ? bestHit.obj.y : ray.y + ray.dy * bestDist;

        segments.push({
          x1: ray.x,
          y1: ray.y,
          x2: endX,
          y2: endY,
          amp: ray.amp,
          phaseDeg: ((ray.phaseDeg % 360) + 360) % 360,
          hitKind: bestHit ? bestHit.kind : 'wall',
        });

        if (!bestHit) continue;

        if (bestHit.kind === 'splitter') {
          const sp = bestHit.obj;
          const aligned = sp.aligned;
          const outs = aligned ? sp.alignedOutputs : sp.unalignedOutputs;
          outs.forEach((out) => {
            const rad = degToRad(out.dirDeg);
            queue.push({
              x: sp.x,
              y: sp.y,
              dx: Math.cos(rad),
              dy: Math.sin(rad),
              amp: ray.amp * out.ampScale,
              phaseDeg: (ray.phaseDeg + out.phaseOffset) % 360,
              depth: ray.depth + 1,
              ignoreId: sp.id,
            });
          });
        } else if (bestHit.kind === 'mirror') {
          const { obj: mir, nx, ny, dot } = bestHit;
          const rx = ray.dx - 2 * dot * nx;
          const ry = ray.dy - 2 * dot * ny;
          const len = Math.hypot(rx, ry) || 1;
          queue.push({
            x: mir.x,
            y: mir.y,
            dx: rx / len,
            dy: ry / len,
            amp: ray.amp,
            phaseDeg: ray.phaseDeg,
            depth: ray.depth + 1,
            ignoreId: mir.id,
          });
        } else if (bestHit.kind === 'channel') {
          channelArrivals[bestHit.obj.id].push({
            amp: ray.amp,
            phaseDeg: ((ray.phaseDeg % 360) + 360) % 360,
          });
        }
      }

      const channelResults = {};
      let balancedCount = 0;
      level.channels.forEach((ch) => {
        const arrivals = channelArrivals[ch.id];
        let re = 0;
        let im = 0;
        arrivals.forEach((a) => {
          const rad = degToRad(a.phaseDeg);
          re += a.amp * Math.cos(rad);
          im += a.amp * Math.sin(rad);
        });
        const residual = Math.hypot(re, im);
        const balanced = arrivals.length >= 2 && residual <= 0.1;
        if (balanced) balancedCount += 1;
        channelResults[ch.id] = {
          arrivals,
          residual,
          balanced,
        };
      });

      return {
        segments,
        channelResults,
        balancedCount,
        totalChannels: level.channels.length,
        allBalanced: level.channels.length > 0 && balancedCount === level.channels.length,
      };
    }
  }

  GG.WaveSystem = WaveSystem;
})(window);
