/**
 * levels.js
 * Five distinct, Easy-difficulty chambers for Galleon Interferometer – The Sunken Quest.
 */
(function (global) {
  'use strict';

  const GG = (global.GalleonGame = global.GalleonGame || {});

  const LEVEL_CATALOG = [
    {
      id: 1,
      name: 'The Forgotten Deck',
      difficulty: 'Easy',
      subtitle: 'An abandoned wooden deck. Align the wave-splitter and mirror to cancel the ripple.',
      objective: 'Move S1 to the glowing target, rotate M1 to 135°, and enter the Exit Hatch.',
      timeLimit: 180,
    },
    {
      id: 2,
      name: 'The Split Current',
      difficulty: 'Easy',
      subtitle: 'An underwater chamber with two glowing wave channels and 45° mirror switches.',
      objective: 'Align S1 & S2 and rotate M1 & M2 to 135° to balance both channels.',
      timeLimit: 180,
    },
    {
      id: 3,
      name: 'The Cannon Corridor',
      difficulty: 'Easy',
      subtitle: 'A galleon corridor with a slow-moving cannon ballast and marked safe zones.',
      objective: 'Use Safe Zones to avoid Ballast B1, align S1 & M1/M2, and exit.',
      timeLimit: 180,
    },
    {
      id: 4,
      name: 'The Broken Rigging',
      difficulty: 'Easy',
      subtitle: 'A brass gear room with broken rigging, guided mirrors, and two connected channels.',
      objective: 'Repair S1 & S2, align M1–M3, and cancel both destructive ripples.',
      timeLimit: 180,
    },
    {
      id: 5,
      name: 'The Abyssal Interferometer',
      difficulty: 'Easy',
      subtitle: 'The deepest treasure chamber. Synchronize all three wave channels to restore the galleon.',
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

  function buildLevel1() {
    return {
      id: 1,
      name: 'The Forgotten Deck',
      theme: 'deck',
      spawn: { x: 140, y: 560 },
      timeLimit: 180,
      hint: 'Drag Splitter S1 right to the glowing target (or press E near it), then press Space at SW1 once to set M1 to 135°.',
      obstacles: [{ x: 40, y: 520, w: 36, h: 40, label: 'Cargo Crate' }],
      safeZones: [],
      emitters: [{ id: 'E1', x: 220, y: 360, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
      splitters: [
        makeSplitter(
          'S1',
          340,
          360,
          { axis: 'x', min: 320, max: 460 },
          440,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -90, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [makeMirror('M1', 440, 200, 90, 135)],
      switches: [{ id: 'SW1', x: 520, y: 490, targetMirrorId: 'M1', toggleCount: 0 }],
      channels: [{ id: 'CH1', x: 960, y: 200, label: 'Channel 1' }],
      // Direct upper arm goes M1(440,200)->CH1(960,200); lower arm goes S1(440,360)->M2? No, in L1 we keep 1 mirror by routing lower arm via M1?
      // Wait: if S1 splits (-90° up to M1, and 0° right), to reach CH1(960,200) with 1 mirror we can place CH1 at (960, 360) and M1 at (440, 200)->reflects down?
      // Even simpler: E1(220,360) -> S1(440,360) splits: 0° right -> CH1(960,360), and -90° up -> M1(440,200) [135° reflects -90°? Wait: normal at 135° is (-sin135, cos135)=(-0.707,-0.707). Incoming (0,-1): dot=0.707, rx=0-2*0.707*(-0.707)=+1 (right!).]
      // Wait: if M1 reflects right to (960,200), CH1 at (960,360) wouldn't catch it!
      // Solution for 1 mirror: S1 at (440,360) splits 0° right -> M1(860,360) [135° reflects right(1,0) -> up(0,-1) to CH1(860,200)], AND -90° up? No, if E1 is at (220,200) and CH1 is at (860,200), then straight 0° hits CH1(860,200), and down 90° hits M1?
      // Let's use: S1(440,360) splits: 0° right -> M1(860,360) [135° reflects right->up to CH1(860,200)], and -90° up -> ... wait: if S1 is at (440,200), E1 at (220,200):
      // S1(440,200) splits: 0° right -> CH1(860,200) directly! And 90° down -> M1(440,380) -> reflects? No, M1 at (440,380) can't reach (860,200) in 1 bounce.
      // With 1 mirror M1, any 2 paths from S1(440,360) to CH1(860,200): Path A = diagonal 45°? No, Path A = 0° right to M1(860,360) -> up to CH1(860,200). Path B = -21°? Yes! -21.8° goes straight from S1(440,360) to CH1(860,200)!
      // Let's check: dx = 860-440 = 420, dy = 200-360 = -160. atan2(-160, 420) = -20.85 deg!
      // That's 100% deterministic, 1 splitter + 1 mirror + 1 switch + 1 channel!
      ballasts: [],
      exit: { x: 1140, y: 510 },
    };
  }

  // Patch Level 1 alignedOutputs angle so both arms hit CH1(860,200)
  function buildLevel1Fixed() {
    const lv = buildLevel1();
    lv.mirrors = [makeMirror('M1', 860, 360, 90, 135)];
    lv.channels = [{ id: 'CH1', x: 860, y: 200, label: 'Channel 1' }];
    lv.splitters[0].alignedOutputs = [
      { dirDeg: -20.85, ampScale: 0.707, phaseOffset: 0 },
      { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
    ];
    return lv;
  }

  function buildLevel2() {
    return {
      id: 2,
      name: 'The Split Current',
      theme: 'current',
      spawn: { x: 120, y: 560 },
      timeLimit: 180,
      hint: 'Align S1 & S2 to their glowing targets, then toggle SW1 & SW2 once each so M1 & M2 reach 135°.',
      obstacles: [{ x: 600, y: 520, w: 42, h: 42, label: 'Brass Valve' }],
      safeZones: [],
      emitters: [
        { id: 'E1', x: 180, y: 260, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
        { id: 'E2', x: 180, y: 450, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
      ],
      splitters: [
        makeSplitter(
          'S1',
          300,
          260,
          { axis: 'x', min: 280, max: 400 },
          380,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -16.7, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
        makeSplitter(
          'S2',
          300,
          450,
          { axis: 'x', min: 280, max: 400 },
          380,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -16.7, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
      ],
      mirrors: [
        makeMirror('M1', 880, 260, 90, 135),
        makeMirror('M2', 880, 450, 90, 135),
      ],
      switches: [
        { id: 'SW1', x: 460, y: 310, targetMirrorId: 'M1', toggleCount: 0 },
        { id: 'SW2', x: 460, y: 500, targetMirrorId: 'M2', toggleCount: 0 },
      ],
      channels: [
        { id: 'CH1', x: 880, y: 110, label: 'Channel 1' },
        { id: 'CH2', x: 880, y: 300, label: 'Channel 2' },
      ],
      ballasts: [],
      exit: { x: 1140, y: 510 },
    };
  }

  function buildLevel3() {
    return {
      id: 3,
      name: 'The Cannon Corridor',
      theme: 'corridor',
      spawn: { x: 120, y: 560 },
      timeLimit: 180,
      hint: 'Wait in the glowing green SAFE ZONE when Ballast B1 flashes amber, then align S1 and rotate M1 & M2 to 135°.',
      obstacles: [],
      safeZones: [
        { x: 480, y: 450, w: 110, h: 115, label: 'SAFE ZONE' },
      ],
      emitters: [{ id: 'E1', x: 180, y: 360, dirDeg: 0, amp: 1.0, phaseDeg: 0 }],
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

  function buildLevel4() {
    return {
      id: 4,
      name: 'The Broken Rigging',
      theme: 'rigging',
      spawn: { x: 110, y: 560 },
      timeLimit: 180,
      hint: 'Align S1 & S2 to their targets, toggle SW1–SW3 once each, and use the Safe Zone when Ballast B1 warns.',
      obstacles: [{ x: 240, y: 520, w: 38, h: 42, label: 'Gear Housing' }],
      safeZones: [{ x: 520, y: 450, w: 110, h: 115, label: 'SAFE ZONE' }],
      emitters: [
        { id: 'E1', x: 160, y: 260, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
        { id: 'E2', x: 160, y: 440, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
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
          ]
        ),
        makeSplitter(
          'S2',
          260,
          440,
          { axis: 'x', min: 240, max: 380 },
          360,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -16.7, ampScale: 0.707, phaseOffset: 0 },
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

  function buildLevel5() {
    return {
      id: 5,
      name: 'The Abyssal Interferometer',
      theme: 'treasure',
      spawn: { x: 100, y: 560 },
      timeLimit: 200,
      hint: 'Align S1–S3 to their targets and toggle SW1–SW3 once each (135°) to restore the Abyssal Interferometer!',
      obstacles: [],
      safeZones: [{ x: 480, y: 455, w: 115, h: 110, label: 'SAFE ZONE' }],
      emitters: [
        { id: 'E1', x: 150, y: 220, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
        { id: 'E2', x: 150, y: 370, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
        { id: 'E3', x: 150, y: 520, dirDeg: 0, amp: 1.0, phaseDeg: 0 },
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
          ]
        ),
        makeSplitter(
          'S2',
          240,
          370,
          { axis: 'x', min: 220, max: 350 },
          330,
          [{ dirDeg: 0, ampScale: 1.0, phaseOffset: 0 }],
          [
            { dirDeg: -12.1, ampScale: 0.707, phaseOffset: 0 },
            { dirDeg: 0, ampScale: 0.707, phaseOffset: 180 },
          ]
        ),
        makeSplitter(
          'S3',
          240,
          520,
          { axis: 'x', min: 220, max: 350 },
          330,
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
        default: return buildLevel1Fixed();
      }
    }
  }

  GG.LevelRegistry = LevelRegistry;
})(window);
