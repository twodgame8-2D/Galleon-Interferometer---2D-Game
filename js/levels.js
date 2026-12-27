/**
 * levels.js
 * Five distinct, Easy-difficulty connected path layouts for Galleon Interferometer – The Sunken Quest.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  const LEVEL_CATALOG = [
    {
      id: 1,
      name: 'The Forgotten Deck',
      difficulty: 'Easy',
      subtitle: 'One straight horizontal wave channel with one splitter, mirror, and switch.',
      objective: 'Move S1 to the glowing target, rotate M1 to 135°, and enter the Exit Hatch.',
      timeLimit: 180,
    },
    {
      id: 2,
      name: 'The Split Current',
      difficulty: 'Easy',
      subtitle: 'Two horizontal wave channels with a branching connection, two splitters, and two targets.',
      objective: 'Align S1 & S2 and rotate M1 & M2 to 135° to balance both channels.',
      timeLimit: 180,
    },
    {
      id: 3,
      name: 'The Cannon Corridor',
      difficulty: 'Easy',
      subtitle: 'A zigzag wave path with connected channel sections and a slow-moving cannon ballast.',
      objective: 'Use the Safe Zone to avoid Ballast B1, align S1 & M1/M2, and exit.',
      timeLimit: 180,
    },
    {
      id: 4,
      name: 'The Broken Rigging',
      difficulty: 'Easy',
      subtitle: 'Two interconnected branching wave paths with multiple turns and three splitters.',
      objective: 'Align S1–S3 and rotate M1–M3 to 135° to cancel both destructive ripples.',
      timeLimit: 180,
    },
    {
      id: 5,
      name: 'The Abyssal Interferometer',
      difficulty: 'Easy',
      subtitle: 'Three connected wave channels with branching routes in the deepest treasure chamber.',
      objective: 'Align S1–S3 and M1–M3 to balance Channels 1–3 and restore the Galleon.',
      timeLimit: 200,
    },
  ];

  function makeMirror(id, x, y, angleDeg, targetAngleDeg) {
    return { id, x, y, angleDeg, visualAngleDeg: angleDeg, targetAngleDeg };
  }

  function makeSplitter(id, x, y, track, targetPos, unalignedOutputs, alignedOutputs) {
    return {
      id,
      x,
      y,
      track,
      targetPos,
      snapRadius: 24,
      aligned: false,
      unalignedOutputs,
      alignedOutputs,
    };
  }

  // LEVEL 1: Straight horizontal channel + 1 mirror bounce to CH1
  function buildLevel1() {
    return {
      id: 1,
      name: 'The Forgotten Deck',
      theme: 'deck',
      spawn: { x: 140, y: 560 },
      timeLimit: 180,
      hint: 'Drag Splitter S1 right to the glowing target (or press E near it), then press Space at SW1 once to set M1 to 135°.',
      obstacles: [{ x: 40, y: 520, w: 36, h: 40, label: 'Cargo Crate' }],
      walkableAreas: [
        { x: 80, y: 340, w: 1120, h: 280, kind: 'deck', label: 'Main Cargo Deck' },
      ],
      safeZones: [],
      emitters: [{ id: 'E1', x: 220, y: 360, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 220, y1: 360, x2: 860, y2: 360 },
        { x1: 440, y1: 360, x2: 860, y2: 200 },
        { x1: 860, y1: 360, x2: 860, y2: 200 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          340,
          360,
          { axis: 'x', min: 320, max: 460 },
          440,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -20.85, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [makeMirror('M1', 860, 360, 90, 135)],
      switches: [{ id: 'SW1', x: 520, y: 490, targetMirrorId: 'M1', toggleCount: 0 }],
      channels: [{ id: 'CH1', x: 860, y: 200, label: 'Channel 1' }],
      ballasts: [],
      exit: { x: 1140, y: 510 },
    };
  }

  // LEVEL 2: Two horizontal channels with a branching connection from S1 -> S2
  function buildLevel2() {
    return {
      id: 2,
      name: 'The Split Current',
      theme: 'current',
      spawn: { x: 120, y: 560 },
      timeLimit: 180,
      hint: 'Align S1 & S2 to their glowing targets, then toggle SW1 & SW2 once each so M1 & M2 reach 135°.',
      obstacles: [{ x: 600, y: 520, w: 42, h: 42, label: 'Brass Valve' }],
      walkableAreas: [
        { x: 80, y: 230, w: 480, h: 120, kind: 'walkway', label: 'Upper Current Walkway' },
        { x: 320, y: 340, w: 200, h: 110, kind: 'bridge', label: 'Central Bridge' },
        { x: 80, y: 440, w: 1120, h: 160, kind: 'walkway', label: 'Lower Current Walkway' },
      ],
      safeZones: [],
      emitters: [{ id: 'E1', x: 180, y: 250, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 180, y1: 250, x2: 880, y2: 250 },
        { x1: 360, y1: 250, x2: 360, y2: 440 },
        { x1: 360, y1: 440, x2: 880, y2: 440 },
        { x1: 360, y1: 250, x2: 880, y2: 120 },
        { x1: 880, y1: 250, x2: 880, y2: 120 },
        { x1: 360, y1: 440, x2: 880, y2: 310 },
        { x1: 880, y1: 440, x2: 880, y2: 310 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          280,
          250,
          { axis: 'x', min: 260, max: 390 },
          360,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -14.04, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 }, // Branch down to S2!
          ]
        ),
        makeSplitter(
          'S2',
          360,
          380,
          { axis: 'y', min: 360, max: 460 },
          440,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -14.04, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 880, 250, 90, 135),
        makeMirror('M2', 880, 440, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 460, y: 300, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 460, y: 500, targetMirrorId: 'M2', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 880, y: 120, label: 'Channel 1' },
        { id: 'CH2', x: 880, y: 310, label: 'Channel 2' },
      ],
      ballasts: [],
      exit: { x: 1140, y: 510 },
    };
  }

  // LEVEL 3: Zigzag wave path with connected sections + 1 slow-moving Cannon Ballast
  function buildLevel3() {
    return {
      id: 3,
      name: 'The Cannon Corridor',
      theme: 'corridor',
      spawn: { x: 120, y: 560 },
      timeLimit: 180,
      hint: 'Wait in the green SAFE ZONE when Ballast B1 warns, align S1 to target, and rotate M1 & M2 to 135°.',
      obstacles: [],
      walkableAreas: [
        { x: 80, y: 340, w: 1120, h: 270, kind: 'corridor', label: 'Cannon Corridor' },
      ],
      safeZones: [{ x: 480, y: 450, w: 110, h: 115, label: 'SAFE ZONE' }],
      emitters: [{ id: 'E1', x: 180, y: 360, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 180, y1: 360, x2: 880, y2: 360 },
        { x1: 380, y1: 360, x2: 380, y2: 180 },
        { x1: 380, y1: 180, x2: 880, y2: 180 },
        { x1: 880, y1: 360, x2: 880, y2: 180 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          280,
          360,
          { axis: 'x', min: 260, max: 400 },
          380,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -90, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 380, 180, 90, 135),
        makeMirror('M2', 880, 360, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 430, y: 510, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 640, y: 510, targetMirrorId: 'M2', toggleCount: 0 },
      ],
      channels: [{ id: 'CH1', x: 880, y: 180, label: 'Channel 1' }],
      ballasts: [
        new GG.CannonBallast({
          id: 'B1',
          minX: 600,
          maxX: 980,
          y: 540,
          startX: 940,
          startDir: -1,
          patrolSpeed: 50,
          surgeSpeed: 165,
          patrolDuration: 5.2,
          warningDuration: 2.3,
          cooldownDuration: 1.6,
        }),
      ],
      exit: { x: 1140, y: 510 },
    };
  }

  // LEVEL 4: Two interconnected branching paths with 3 splitters, 3 mirrors, 3 switches
  function buildLevel4() {
    return {
      id: 4,
      name: 'The Broken Rigging',
      theme: 'rigging',
      spawn: { x: 110, y: 560 },
      timeLimit: 180,
      hint: 'Align S1–S3 to their targets, toggle SW1–SW3 once each (135°), and use the Safe Zone during Ballast warnings.',
      obstacles: [{ x: 240, y: 520, w: 38, h: 42, label: 'Gear Housing' }],
      walkableAreas: [
        { x: 80, y: 240, w: 400, h: 350, kind: 'deck', label: 'Port Rigging Platform' },
        { x: 460, y: 270, w: 290, h: 100, kind: 'bridge', label: 'Upper Gear Bridge' },
        { x: 460, y: 440, w: 200, h: 130, kind: 'bridge', label: 'Lower Rigging Bridge' },
        { x: 640, y: 420, w: 550, h: 170, kind: 'deck', label: 'Starboard Rigging Deck' },
      ],
      safeZones: [{ x: 520, y: 450, w: 110, h: 115, label: 'SAFE ZONE' }],
      emitters: [{ id: 'E1', x: 160, y: 260, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 160, y1: 260, x2: 860, y2: 260 },
        { x1: 360, y1: 260, x2: 360, y2: 120 },
        { x1: 360, y1: 120, x2: 860, y2: 120 },
        { x1: 860, y1: 260, x2: 860, y2: 120 },
        { x1: 360, y1: 260, x2: 360, y2: 440 },
        { x1: 360, y1: 440, x2: 860, y2: 440 },
        { x1: 580, y1: 440, x2: 860, y2: 290 },
        { x1: 860, y1: 440, x2: 860, y2: 290 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          260,
          260,
          { axis: 'x', min: 240, max: 380 },
          360,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -90, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 }, // Branch down to S2
          ]
        ),
        makeSplitter(
          'S2',
          360,
          380,
          { axis: 'y', min: 360, max: 460 },
          440,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }]
        ),
        makeSplitter(
          'S3',
          490,
          440,
          { axis: 'x', min: 470, max: 600 },
          580,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -28.3, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 360, 120, 90, 135),
        makeMirror('M2', 860, 260, 90, 135),
        makeMirror('M3', 860, 440, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 420, y: 310, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 680, y: 310, targetMirrorId: 'M2', toggleCount: 0 },
        { id: 'SW3', x: 680, y: 500, targetMirrorId: 'M3', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 860, y: 120, label: 'Channel 1' },
        { id: 'CH2', x: 860, y: 290, label: 'Channel 2' },
      ],
      ballasts: [
        new GG.CannonBallast({
          id: 'B1',
          minX: 640,
          maxX: 1000,
          y: 540,
          startX: 950,
          startDir: -1,
          patrolSpeed: 52,
          surgeSpeed: 170,
          patrolDuration: 5.5,
          warningDuration: 2.3,
          cooldownDuration: 1.6,
        }),
      ],
      exit: { x: 1140, y: 510 },
    };
  }

  // LEVEL 5: Three connected wave channels with branching routes
  function buildLevel5() {
    return {
      id: 5,
      name: 'The Abyssal Interferometer',
      theme: 'treasure',
      spawn: { x: 100, y: 560 },
      timeLimit: 200,
      hint: 'Align S1–S3 to their targets and toggle SW1–SW3 once each (135°) to restore the Abyssal Interferometer!',
      obstacles: [],
      walkableAreas: [
        { x: 70, y: 200, w: 380, h: 390, kind: 'deck', label: 'West Splitter Deck' },
        { x: 430, y: 360, w: 210, h: 220, kind: 'bridge', label: 'Sanctum Bridge' },
        { x: 620, y: 440, w: 570, h: 150, kind: 'deck', label: 'East Treasure Deck' },
      ],
      safeZones: [{ x: 480, y: 455, w: 115, h: 110, label: 'SAFE ZONE' }],
      emitters: [{ id: 'E1', x: 150, y: 220, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 150, y1: 220, x2: 890, y2: 220 },
        { x1: 330, y1: 220, x2: 330, y2: 520 },
        { x1: 330, y1: 370, x2: 890, y2: 370 },
        { x1: 330, y1: 520, x2: 890, y2: 520 },
        { x1: 330, y1: 220, x2: 890, y2: 100 },
        { x1: 890, y1: 220, x2: 890, y2: 100 },
        { x1: 330, y1: 370, x2: 890, y2: 250 },
        { x1: 890, y1: 370, x2: 890, y2: 250 },
        { x1: 330, y1: 520, x2: 890, y2: 400 },
        { x1: 890, y1: 520, x2: 890, y2: 400 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          240,
          220,
          { axis: 'x', min: 220, max: 350 },
          330,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -12.1, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 }, // Branch down to S2
          ]
        ),
        makeSplitter(
          'S2',
          330,
          310,
          { axis: 'y', min: 290, max: 390 },
          370,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -12.1, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 }, // Branch down to S3
          ]
        ),
        makeSplitter(
          'S3',
          330,
          460,
          { axis: 'y', min: 440, max: 540 },
          520,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -12.1, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 890, 220, 90, 135),
        makeMirror('M2', 890, 370, 90, 135),
        makeMirror('M3', 890, 520, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 400, y: 250, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 400, y: 400, targetMirrorId: 'M2', toggleCount: 0 },
        { id: 'SW3', x: 400, y: 550, targetMirrorId: 'M3', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 890, y: 100, label: 'Channel 1' },
        { id: 'CH2', x: 890, y: 250, label: 'Channel 2' },
        { id: 'CH3', x: 890, y: 400, label: 'Channel 3' },
      ],
      ballasts: [
        new GG.CannonBallast({
          id: 'B1',
          minX: 620,
          maxX: 1020,
          y: 540,
          startX: 980,
          startDir: -1,
          patrolSpeed: 54,
          surgeSpeed: 170,
          patrolDuration: 5.5,
          warningDuration: 2.4,
          cooldownDuration: 1.6,
        }),
      ],
      exit: { x: 1140, y: 510 },
    };
  }

  class LevelRegistry {
    getCatalog() {
      return LEVEL_CATALOG.map((item) => ({ ...item }));
    }

    createLevel(id) {
      switch (id) {
        case 5: return buildLevel5();
        case 4: return buildLevel4();
        case 3: return buildLevel3();
        case 2: return buildLevel2();
        case 1:
        default: return buildLevel1();
      }
    }
  }

  GG.LevelRegistry = LevelRegistry;
})(window);
