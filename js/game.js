/**
 * game.js
 * Canvas 2D renderer for the underwater galleon, glowing wave channels, explorer character,
 * and 4-scene cinematic story introduction.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  class GameRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.bubbles = Array.from({ length: 34 }, (_, i) => ({
        x: (i * 97) % 1280,
        y: (i * 59) % 720,
        r: 2 + (i % 4),
        spd: 18 + (i % 5) * 6,
      }));
    }

    renderIntro(t, time) {
      const ctx = this.ctx;
      const grad = ctx.createLinearGradient(0, 0, 0, 720);
      grad.addColorStop(0, '#0C354A');
      grad.addColorStop(1, '#04101B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      this._drawBubbles(ctx, time);

      // Galleon silhouette & glowing interferometer core
      ctx.save();
      ctx.translate(640, 340 + Math.sin(t * 1.4) * 8);
      ctx.fillStyle = '#2B1C14';
      ctx.beginPath();
      ctx.moveTo(-200, -20);
      ctx.lineTo(200, -25);
      ctx.lineTo(150, 60);
      ctx.lineTo(-150, 60);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#B58A4A';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.strokeStyle = '#68E4E0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -10, 42 + Math.sin(t * 4) * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    renderMenuBackdrop(time) {
      const ctx = this.ctx;
      const grad = ctx.createLinearGradient(0, 0, 0, 720);
      grad.addColorStop(0, '#0B3346');
      grad.addColorStop(1, '#04101B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);
      this._drawBubbles(ctx, time);
    }

    renderGameplay(level, player, waveSol, nearTarget, time) {
      const ctx = this.ctx;
      const grad = ctx.createLinearGradient(0, 0, 0, 720);
      grad.addColorStop(0, level.theme === 'treasure' ? '#0F3C4E' : '#092B3C');
      grad.addColorStop(1, '#04101B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      // Underwater light rays & hull ribs
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const x = 120 + i * 240;
        ctx.fillStyle = 'rgba(104, 228, 224, 0.05)';
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 90, 0);
        ctx.lineTo(x + 200, 720);
        ctx.lineTo(x + 80, 720);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#1B2830';
      for (let rx = 80; rx < 1280; rx += 220) {
        ctx.fillRect(rx, 0, 22, 720);
      }
      ctx.fillStyle = '#2A1C14';
      ctx.fillRect(0, 665, 1280, 55);
      ctx.fillStyle = '#B58A4A';
      ctx.fillRect(0, 665, 1280, 4);
      ctx.restore();

      this._drawBubbles(ctx, time);

      // Vertical ship support pillars
      (level.pillars || []).forEach((p) => {
        ctx.fillStyle = '#2A1B12';
        ctx.fillRect(p.x - 10, p.y1, 20, p.y2 - p.y1);
        ctx.strokeStyle = '#87583F';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x - 10, p.y1, 20, p.y2 - p.y1);
      });

      // Side-view horizontal wooden ship decks & railings
      (level.decks || []).forEach((d) => {
        ctx.save();
        ctx.fillStyle = '#4A2F1E';
        ctx.fillRect(d.x1, d.y, d.x2 - d.x1, 16);
        ctx.fillStyle = '#B58A4A';
        ctx.fillRect(d.x1, d.y, d.x2 - d.x1, 3);
        ctx.strokeStyle = '#24150D';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(d.x1, d.y, d.x2 - d.x1, 16);

        if (d.railing) {
          ctx.strokeStyle = 'rgba(181, 138, 74, 0.65)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(d.x1 + 6, d.y - 26);
          ctx.lineTo(d.x2 - 6, d.y - 26);
          for (let rx = d.x1 + 12; rx < d.x2 - 6; rx += 64) {
            ctx.moveTo(rx, d.y);
            ctx.lineTo(rx, d.y - 26);
          }
          ctx.stroke();
        }
        ctx.restore();
      });

      // Diagonal staircases connecting decks
      (level.stairs || []).forEach((s) => {
        ctx.save();
        ctx.strokeStyle = '#B58A4A';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(s.x1 - 14, s.y1);
        ctx.lineTo(s.x2 - 14, s.y2);
        ctx.moveTo(s.x1 + 14, s.y1);
        ctx.lineTo(s.x2 + 14, s.y2);
        ctx.stroke();

        ctx.strokeStyle = '#6B4429';
        ctx.lineWidth = 4;
        const steps = 8;
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          const sx = s.x1 + (s.x2 - s.x1) * t;
          const sy = s.y1 + (s.y2 - s.y1) * t;
          ctx.beginPath();
          ctx.moveTo(sx - 14, sy);
          ctx.lineTo(sx + 14, sy);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Ship decorations: barrels, crates, hanging lanterns
      (level.decor || []).forEach((dec) => {
        ctx.save();
        if (dec.kind === 'barrel') {
          ctx.fillStyle = '#5E3C24';
          ctx.beginPath();
          ctx.ellipse(dec.x, dec.y - 16, 12, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#B58A4A';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (dec.kind === 'crate') {
          ctx.fillStyle = '#4A2F1E';
          ctx.fillRect(dec.x - 14, dec.y - 28, 28, 28);
          ctx.strokeStyle = '#B58A4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(dec.x - 14, dec.y - 28, 28, 28);
        } else if (dec.kind === 'lantern') {
          ctx.strokeStyle = '#87583F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(dec.x, 0);
          ctx.lineTo(dec.x, dec.y);
          ctx.stroke();
          ctx.fillStyle = '#E7A33B';
          ctx.beginPath();
          ctx.arc(dec.x, dec.y + 6, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Safe Zones
      (level.safeZones || []).forEach((sz) => {
        ctx.save();
        ctx.fillStyle = 'rgba(34, 150, 110, 0.22)';
        ctx.fillRect(sz.x, sz.y, sz.w, sz.h);
        ctx.strokeStyle = '#5EE6A8';
        ctx.lineWidth = 2;
        ctx.strokeRect(sz.x, sz.y, sz.w, sz.h);
        ctx.fillStyle = '#8BF7C6';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sz.label, sz.x + sz.w / 2, sz.y + 16);
        ctx.restore();
      });

      // Obstacles
      (level.obstacles || []).forEach((obs) => {
        ctx.fillStyle = '#4A2F1E';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeStyle = '#B58A4A';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
      });

      // Physical brass/cyan channel conduits
      (level.channelPaths || []).forEach((p) => {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(135, 88, 63, 0.55)';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(p.x1, p.y1);
        ctx.lineTo(p.x2, p.y2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(16, 59, 74, 0.85)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(p.x1, p.y1);
        ctx.lineTo(p.x2, p.y2);
        ctx.stroke();
        ctx.restore();
      });

      // Wave Beams with directional arrows & travelling wave pulses
      waveSol.segments.forEach((seg) => {
        ctx.save();
        ctx.strokeStyle = waveSol.allBalanced ? 'rgba(104, 228, 224, 0.42)' : 'rgba(104, 228, 224, 0.25)';
        ctx.lineWidth = (waveSol.allBalanced ? 12 : 10) * seg.amp;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        ctx.strokeStyle = Math.abs(seg.phaseDeg - 180) < 10 ? '#A9F5EE' : '#68E4E0';
        ctx.lineWidth = 3.5 * seg.amp;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        const dx = seg.x2 - seg.x1;
        const dy = seg.y2 - seg.y1;
        const len = Math.hypot(dx, dy);
        if (len > 30) {
          const angle = Math.atan2(dy, dx);
          // Travelling pulse
          const frac = ((time * 1.2) % 1 + 1) % 1;
          const px = seg.x1 + dx * frac;
          const py = seg.y1 + dy * frac;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();

          // Directional arrow at midpoint
          const mx = seg.x1 + dx * 0.5;
          const my = seg.y1 + dy * 0.5;
          ctx.translate(mx, my);
          ctx.rotate(angle);
          ctx.fillStyle = '#E2B870';
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(-5, -5);
          ctx.lineTo(-5, 5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });

      // Emitters
      level.emitters.forEach((em) => {
        ctx.save();
        ctx.translate(em.x, em.y);
        ctx.fillStyle = '#38251A';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#B58A4A';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#68E4E0';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Channels
      level.channels.forEach((ch) => {
        const res = waveSol.channelResults[ch.id];
        const ok = res && res.balanced;
        ctx.save();
        ctx.translate(ch.x, ch.y);
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fillStyle = ok ? 'rgba(104, 228, 224, 0.35)' : 'rgba(231, 163, 59, 0.2)';
        ctx.fill();
        ctx.strokeStyle = ok ? '#68E4E0' : '#E7A33B';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#E8F4F2';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ok ? 'BALANCED' : ch.id, 0, 4);
        ctx.restore();
      });

      // Splitters + Rigging Tracks
      level.splitters.forEach((sp) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(181, 138, 74, 0.65)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        if (sp.track.axis === 'x') {
          ctx.moveTo(sp.track.min, sp.y);
          ctx.lineTo(sp.track.max, sp.y);
        } else {
          ctx.moveTo(sp.x, sp.track.min);
          ctx.lineTo(sp.x, sp.track.max);
        }
        ctx.stroke();

        // Target ring
        const tx = sp.track.axis === 'x' ? sp.targetPos : sp.x;
        const ty = sp.track.axis === 'y' ? sp.targetPos : sp.y;
        ctx.strokeStyle = sp.aligned ? '#68E4E0' : 'rgba(104, 228, 224, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.translate(sp.x, sp.y);
        ctx.fillStyle = sp.aligned ? '#167C80' : '#253D47';
        ctx.strokeStyle = sp.aligned ? '#68E4E0' : '#E2B870';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 18);
        ctx.lineTo(-18, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sp.id, 0, 4);
        ctx.restore();
      });

      // Mirrors
      level.mirrors.forEach((m) => {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate((m.visualAngleDeg * Math.PI) / 180);
        ctx.fillStyle = '#B58A4A';
        ctx.fillRect(-18, -4, 36, 8);
        ctx.fillStyle = '#68E4E0';
        ctx.fillRect(-16, -2, 32, 3);
        ctx.rotate(-(m.visualAngleDeg * Math.PI) / 180);
        ctx.fillStyle = '#E8F4F2';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${m.id} ${m.angleDeg}°`, 0, -22);
        ctx.restore();
      });

      // Switches
      level.switches.forEach((sw) => {
        ctx.save();
        ctx.translate(sw.x, sw.y);
        ctx.fillStyle = '#4A2F1E';
        ctx.fillRect(-12, -8, 24, 20);
        ctx.strokeStyle = nearTarget && nearTarget.id === sw.id ? '#68E4E0' : '#B58A4A';
        ctx.lineWidth = 2;
        ctx.strokeRect(-12, -8, 24, 20);
        ctx.fillStyle = '#E2B870';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sw.id, 0, -14);
        ctx.restore();
      });

      // Ballasts
      level.ballasts.forEach((b) => {
        ctx.save();
        ctx.strokeStyle = b.state === 'warning' || b.state === 'surge' ? '#B94343' : 'rgba(181, 138, 74, 0.5)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(b.minX - 20, b.y + 20);
        ctx.lineTo(b.maxX + 20, b.y + 20);
        ctx.stroke();

        ctx.translate(b.x, b.y);
        ctx.fillStyle = b.state === 'surge' ? '#B94343' : b.state === 'warning' ? '#E7A33B' : '#3C4A54';
        ctx.fillRect(-24, -14, 48, 34);
        ctx.strokeStyle = '#B58A4A';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-24, -14, 48, 34);
        ctx.restore();
      });

      // Exit Hatch
      if (level.exit) {
        const unlocked = waveSol.allBalanced;
        ctx.save();
        ctx.translate(level.exit.x, level.exit.y);
        ctx.fillStyle = unlocked ? '#103B4A' : '#261C18';
        ctx.fillRect(-22, -36, 44, 72);
        ctx.strokeStyle = unlocked ? '#68E4E0' : '#87583F';
        ctx.lineWidth = 3;
        ctx.strokeRect(-22, -36, 44, 72);
        ctx.fillStyle = '#E8F4F2';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(unlocked ? 'EXIT OPEN' : 'LOCKED', 0, -42);
        ctx.restore();
      }

      // Explorer
      this._drawExplorer(ctx, player, time);
    }

    _drawExplorer(ctx, player, time) {
      const bob = player.animState === 'walk' ? Math.abs(Math.sin(time * 10)) * -3 : Math.sin(time * 2) * 1.5;
      ctx.save();
      ctx.translate(player.x, player.y + bob);
      // Oxygen tank
      ctx.fillStyle = '#87583F';
      ctx.fillRect(-player.facing * 12 - 4, -42, 8, 20);
      // Teal suit
      ctx.fillStyle = '#167C80';
      ctx.fillRect(-10, -44, 20, 32);
      // Boots
      ctx.fillStyle = '#4A2F1E';
      ctx.fillRect(-10, -12, 8, 12);
      ctx.fillRect(2, -12, 8, 12);
      // Brass helmet
      ctx.fillStyle = '#B58A4A';
      ctx.beginPath();
      ctx.arc(0, -52, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = player.animState === 'startled' ? '#E7A33B' : '#68E4E0';
      ctx.beginPath();
      ctx.arc(player.facing * 4, -52, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawBubbles(ctx, time) {
      ctx.save();
      this.bubbles.forEach((b) => {
        const y = ((b.y - time * b.spd) % 720 + 720) % 720;
        ctx.fillStyle = 'rgba(104, 228, 224, 0.28)';
        ctx.beginPath();
        ctx.arc(b.x, y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  GG.GameRenderer = GameRenderer;
})(window);
