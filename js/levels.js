/**
 * levels.js
 * Five distinct, Easy-difficulty side-view multi-deck galleon environments.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  const LEVEL_CATALOG = [
    {
      id: 1,
      name: 'The Forgotten Deck',
      difficulty: 'Easy',
      subtitle: 'Two horizontal ship decks connected by a staircase. Align S1 and M1 on the upper deck.',
      objective: 'Climb the staircase to the Upper Deck, align S1, rotate M1 to 135°, and exit.',
      timeLimit: 180,
    },
    {
      id: 2,
      name: 'The Split Current',
      difficulty: 'Easy',
      subtitle: 'Three horizontal ship decks with two staircases and dual wave-channel stations.',
      objective: 'Align S1 & S2 and rotate M1 & M2 to 135° across the upper and middle decks.',
      timeLimit: 180,
    },
    {
      id: 3,
      name: 'The Cannon Corridor',
      difficulty: 'Easy',
      subtitle: 'Two connected decks with a long lower cannon corridor, staircase, and safe zone.',
      objective: 'Use the Safe Zone to avoid Ballast B1, align S1 & M1/M2, and exit.',
      timeLimit: 180,
    },
    {
      id: 4,
      name: 'The Broken Rigging',
      difficulty: 'Easy',
      subtitle: 'Three interconnected decks with multiple staircases, support pillars, and puzzle rooms.',
      objective: 'Align S1–S3 and rotate M1–M3 to 135° to cancel both destructive ripples.',
      timeLimit: 180,
    },
    {
      id: 5,
      name: 'The Abyssal Interferometer',
      difficulty: 'Easy',
      subtitle: 'A large multi-deck galleon interior with three puzzle areas and an upper-deck exit.',
      objective: 'Align S1–S3 and M1–M3 to balance Channels 1–3 and reach the Upper Sanctum Exit.',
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

  // LEVEL 1: Two horizontal decks connected by 1 staircase. Spawn lower, puzzle & exit upper.
  function buildLevel1() {
    return {
      id: 1,
      name: 'The Forgotten Deck',
      theme: 'deck',
      spawn: { x: 140, y: 570 },
      timeLimit: 180,
      hint: 'Walk right to the staircase and press [W] to climb to the Upper Deck, then align S1 and toggle SW1.',
      decks: [
        { x1: 60, x2: 1180, y: 570, label: 'Lower Cargo Deck', railing: true },
        { x1: 200, x2: 1180, y: 390, label: 'Upper Gun Deck', railing: true },
      ],
      stairs: [{ x1: 260, y1: 570, x2: 330, y2: 390 }],
      pillars: [
        { x: 160, y1: 120, y2: 570 },
        { x: 640, y1: 120, y2: 570 },
        { x: 1060, y1: 120, y2: 570 },
      ],
      decor: [
        { kind: 'barrel', x: 105, y: 570 },
        { kind: 'crate', x: 700, y: 570 },
        { kind: 'lantern', x: 460, y: 150 },
        { kind: 'lantern', x: 880, y: 150 },
      ],
      obstacles: [{ x: 760, y: 530, w: 36, h: 40, label: 'Cargo Crate' }],
      safeZones: [],
      emitters: [{ id: 'E1', x: 220, y: 335, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 220, y1: 335, x2: 860, y2: 335 },
        { x1: 440, y1: 335, x2: 860, y2: 180 },
        { x1: 860, y1: 335, x2: 860, y2: 180 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          340,
          335,
          { axis: 'x', min: 320, max: 460 },
          440,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -20.25, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [makeMirror('M1', 860, 335, 90, 135)],
      switches: [{ id: 'SW1', x: 560, y: 360, targetMirrorId: 'M1', toggleCount: 0 }],
      channels: [{ id: 'CH1', x: 860, y: 180, label: 'Channel 1' }],
      ballasts: [],
      exit: { x: 1110, y: 354 },
    };
  }

  // LEVEL 2: Three horizontal ship decks with two staircases connecting them.
  function buildLevel2() {
    return {
      id: 2,
      name: 'The Split Current',
      theme: 'current',
      spawn: { x: 120, y: 580 },
      timeLimit: 180,
      hint: 'Climb the staircases ([W]/[S]) to reach S1/SW1 on the Upper Deck and S2/SW2 on the Middle Deck.',
      decks: [
        { x1: 60, x2: 1200, y: 580, label: 'Lower Hull Deck', railing: true },
        { x1: 180, x2: 1080, y: 420, label: 'Middle Rigging Deck', railing: true },
        { x1: 180, x2: 1020, y: 260, label: 'Upper Quarterdeck', railing: true },
      ],
      stairs: [
        { x1: 230, y1: 580, x2: 290, y2: 420 },
        { x1: 960, y1: 420, x2: 900, y2: 260 },
      ],
      pillars: [
        { x: 140, y1: 110, y2: 580 },
        { x: 600, y1: 110, y2: 580 },
        { x: 1040, y1: 110, y2: 580 },
      ],
      decor: [
        { kind: 'barrel', x: 360, y: 580 },
        { kind: 'crate', x: 660, y: 580 },
        { kind: 'lantern', x: 400, y: 130 },
        { kind: 'lantern', x: 800, y: 130 },
      ],
      obstacles: [{ x: 600, y: 540, w: 40, h: 40, label: 'Brass Valve' }],
      safeZones: [],
      emitters: [{ id: 'E1', x: 180, y: 210, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 180, y1: 210, x2: 880, y2: 210 },
        { x1: 360, y1: 210, x2: 360, y2: 375 },
        { x1: 360, y1: 375, x2: 880, y2: 375 },
        { x1: 360, y1: 210, x2: 880, y2: 110 },
        { x1: 880, y1: 210, x2: 880, y2: 110 },
        { x1: 360, y1: 375, x2: 880, y2: 275 },
        { x1: 880, y1: 375, x2: 880, y2: 275 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          280,
          210,
          { axis: 'x', min: 260, max: 390 },
          360,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -10.89, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 },
          ]
        ),
        makeSplitter(
          'S2',
          360,
          325,
          { axis: 'y', min: 305, max: 395 },
          375,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -10.89, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 880, 210, 90, 135),
        makeMirror('M2', 880, 375, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 460, y: 230, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 460, y: 390, targetMirrorId: 'M2', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 880, y: 110, label: 'Channel 1' },
        { id: 'CH2', x: 880, y: 275, label: 'Channel 2' },
      ],
      ballasts: [],
      exit: { x: 1130, y: 544 },
    };
  }

  // LEVEL 3: Two connected decks with a long lower cannon corridor and staircase.
  function buildLevel3() {
    return {
      id: 3,
      name: 'The Cannon Corridor',
      theme: 'corridor',
      spawn: { x: 120, y: 570 },
      timeLimit: 180,
      hint: 'Wait in the green SAFE ZONE when Ballast B1 flashes amber, align S1 on the Upper Deck, and toggle SW1 & SW2.',
      decks: [
        { x1: 60, x2: 1200, y: 570, label: 'Lower Cannon Corridor', railing: true },
        { x1: 180, x2: 1080, y: 390, label: 'Upper Officer Deck', railing: true },
      ],
      stairs: [{ x1: 230, y1: 570, x2: 300, y2: 390 }],
      pillars: [
        { x: 160, y1: 110, y2: 570 },
        { x: 580, y1: 110, y2: 570 },
        { x: 1020, y1: 110, y2: 570 },
      ],
      decor: [
        { kind: 'barrel', x: 100, y: 570 },
        { kind: 'lantern', x: 440, y: 140 },
        { kind: 'lantern', x: 820, y: 140 },
      ],
      obstacles: [],
      safeZones: [{ x: 460, y: 465, w: 110, h: 105, label: 'SAFE ZONE' }],
      emitters: [{ id: 'E1', x: 180, y: 340, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 180, y1: 340, x2: 880, y2: 340 },
        { x1: 380, y1: 340, x2: 380, y2: 170 },
        { x1: 380, y1: 170, x2: 880, y2: 170 },
        { x1: 880, y1: 340, x2: 880, y2: 170 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          280,
          340,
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
        makeMirror('M1', 380, 170, 90, 135),
        makeMirror('M2', 880, 340, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 440, y: 360, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 640, y: 540, targetMirrorId: 'M2', toggleCount: 0 },
      ],
      channels: [{ id: 'CH1', x: 880, y: 170, label: 'Channel 1' }],
      ballasts: [
        new GG.CannonBallast({
          id: 'B1',
          minX: 600,
          maxX: 980,
          y: 548,
          startX: 940,
          startDir: -1,
          patrolSpeed: 50,
          surgeSpeed: 165,
          patrolDuration: 5.2,
          warningDuration: 2.3,
          cooldownDuration: 1.6,
        }),
      ],
      exit: { x: 1130, y: 534 },
    };
  }

  // LEVEL 4: Three interconnected decks with multiple staircases and support pillars.
  function buildLevel4() {
    return {
      id: 4,
      name: 'The Broken Rigging',
      theme: 'rigging',
      spawn: { x: 110, y: 580 },
      timeLimit: 180,
      hint: 'Use the three staircases to align S1–S3 and toggle SW1–SW3 once each (135°).',
      decks: [
        { x1: 60, x2: 1200, y: 580, label: 'Lower Bilge Deck', railing: true },
        { x1: 160, x2: 1080, y: 425, label: 'Middle Rigging Deck', railing: true },
        { x1: 160, x2: 980, y: 265, label: 'Upper Mast Deck', railing: true },
      ],
      stairs: [
        { x1: 210, y1: 580, x2: 270, y2: 425 },
        { x1: 980, y1: 580, x2: 920, y2: 425 },
        { x1: 320, y1: 425, x2: 380, y2: 265 },
      ],
      pillars: [
        { x: 140, y1: 100, y2: 580 },
        { x: 540, y1: 100, y2: 580 },
        { x: 1040, y1: 100, y2: 580 },
      ],
      decor: [
        { kind: 'barrel', x: 180, y: 580 },
        { kind: 'crate', x: 740, y: 425 },
        { kind: 'lantern', x: 380, y: 125 },
        { kind: 'lantern', x: 760, y: 125 },
      ],
      obstacles: [{ x: 240, y: 540, w: 38, h: 40, label: 'Gear Housing' }],
      safeZones: [{ x: 490, y: 475, w: 110, h: 105, label: 'SAFE ZONE' }],
      emitters: [{ id: 'E1', x: 160, y: 220, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 160, y1: 220, x2: 860, y2: 220 },
        { x1: 360, y1: 220, x2: 360, y2: 115 },
        { x1: 360, y1: 115, x2: 860, y2: 115 },
        { x1: 860, y1: 220, x2: 860, y2: 115 },
        { x1: 360, y1: 220, x2: 360, y2: 380 },
        { x1: 360, y1: 380, x2: 860, y2: 380 },
        { x1: 580, y1: 380, x2: 860, y2: 270 },
        { x1: 860, y1: 380, x2: 860, y2: 270 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          260,
          220,
          { axis: 'x', min: 240, max: 380 },
          360,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -90, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 },
          ]
        ),
        makeSplitter(
          'S2',
          360,
          330,
          { axis: 'y', min: 310, max: 400 },
          380,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }]
        ),
        makeSplitter(
          'S3',
          490,
          380,
          { axis: 'x', min: 470, max: 600 },
          580,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -21.45, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 360, 115, 90, 135),
        makeMirror('M2', 860, 220, 90, 135),
        makeMirror('M3', 860, 380, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 430, y: 240, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 680, y: 240, targetMirrorId: 'M2', toggleCount: 0 },
        { id: 'SW3', x: 680, y: 395, targetMirrorId: 'M3', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 860, y: 115, label: 'Channel 1' },
        { id: 'CH2', x: 860, y: 270, label: 'Channel 2' },
      ],
      ballasts: [
        new GG.CannonBallast({
          id: 'B1',
          minX: 620,
          maxX: 980,
          y: 558,
          startX: 940,
          startDir: -1,
          patrolSpeed: 52,
          surgeSpeed: 170,
          patrolDuration: 5.5,
          warningDuration: 2.3,
          cooldownDuration: 1.6,
        }),
      ],
      exit: { x: 1130, y: 544 },
    };
  }

  // LEVEL 5: Multi-deck galleon interior with three puzzle areas, staircases, and upper-deck exit.
  function buildLevel5() {
    return {
      id: 5,
      name: 'The Abyssal Interferometer',
      theme: 'treasure',
      spawn: { x: 110, y: 580 },
      timeLimit: 200,
      hint: 'Align S1–S3 and toggle SW1–SW3 once each (135°), then climb to the Upper Deck Exit!',
      decks: [
        { x1: 60, x2: 1180, y: 580, label: 'Lower Sanctum Deck', railing: true },
        { x1: 160, x2: 1140, y: 415, label: 'Middle Treasure Gallery', railing: true },
        { x1: 160, x2: 1180, y: 250, label: 'Upper Interferometer Bridge', railing: true },
      ],
      stairs: [
        { x1: 210, y1: 580, x2: 270, y2: 415 },
        { x1: 980, y1: 415, x2: 920, y2: 250 },
        { x1: 290, y1: 415, x2: 350, y2: 250 },
      ],
      pillars: [
        { x: 140, y1: 95, y2: 580 },
        { x: 560, y1: 95, y2: 580 },
        { x: 1020, y1: 95, y2: 580 },
      ],
      decor: [
        { kind: 'barrel', x: 115, y: 580 },
        { kind: 'crate', x: 760, y: 415 },
        { kind: 'lantern', x: 360, y: 115 },
        { kind: 'lantern', x: 780, y: 115 },
      ],
      obstacles: [],
      safeZones: [{ x: 460, y: 475, w: 115, h: 105, label: 'SAFE ZONE' }],
      emitters: [{ id: 'E1', x: 150, y: 210, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      channelPaths: [
        { x1: 150, y1: 210, x2: 890, y2: 210 },
        { x1: 330, y1: 210, x2: 330, y2: 530 },
        { x1: 330, y1: 370, x2: 890, y2: 370 },
        { x1: 330, y1: 530, x2: 890, y2: 530 },
        { x1: 330, y1: 210, x2: 890, y2: 100 },
        { x1: 890, y1: 210, x2: 890, y2: 100 },
        { x1: 330, y1: 370, x2: 890, y2: 260 },
        { x1: 890, y1: 370, x2: 890, y2: 260 },
        { x1: 330, y1: 530, x2: 890, y2: 420 },
        { x1: 890, y1: 530, x2: 890, y2: 420 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          240,
          210,
          { axis: 'x', min: 220, max: 350 },
          330,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -11.11, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 },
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
            { dirDeg: -11.11, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
            { dirDeg: 90, ampScale: 1.0, phaseOffset: 0 },
          ]
        ),
        makeSplitter(
          'S3',
          330,
          470,
          { axis: 'y', min: 450, max: 550 },
          530,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -11.11, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 890, 210, 90, 135),
        makeMirror('M2', 890, 370, 90, 135),
        makeMirror('M3', 890, 530, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 420, y: 225, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 420, y: 390, targetMirrorId: 'M2', toggleCount: 0 },
        { id: 'SW3', x: 420, y: 550, targetMirrorId: 'M3', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 890, y: 100, label: 'Channel 1' },
        { id: 'CH2', x: 890, y: 260, label: 'Channel 2' },
        { id: 'CH3', x: 890, y: 420, label: 'Channel 3' },
      ],
      ballasts: [
        new GG.CannonBallast({
          id: 'B1',
          minX: 620,
          maxX: 1020,
          y: 558,
          startX: 980,
          startDir: -1,
          patrolSpeed: 54,
          surgeSpeed: 170,
          patrolDuration: 5.5,
          warningDuration: 2.4,
          cooldownDuration: 1.6,
        }),
      ],
      exit: { x: 1110, y: 214 },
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
