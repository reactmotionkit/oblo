/*
 * OBLO tokens: the only place colours, module, depth and motion numbers live.
 * styles/tokens.css mirrors the colours as CSS variables (set on <html> from `cssVars` below,
 * so there is one source of truth) and adds the font stacks and CSS easings.
 */

/** Three full colours, one derived tone, the drop, and the four coffee colours (packs and scene only). */
export const C = {
  accent: "#FFAA00",
  ink: "#47061F",
  light: "#FFECE4",
  /* raised shapes on ink: a clear step lighter, so they never melt into the ground */
  inkRaised: "#7A1E45",
  drop: "#2B0312",
  pack1: "#7FD1FF",
  pack2: "#FF7FB0",
  pack3: "#FF7557",
  /** the lacquer highlight and the side shade of a pack (used at SHEEN opacities) */
  shine: "#FFFFFF",
  shade: "#000000",
} as const

/** opacities of the pack's lacquer highlight and side shade */
export const SHEEN = { shine: 0.38, shade: 0.12 } as const

/** the email field's placeholder: light at this opacity on ink (6.7:1) */
const PLACEHOLDER_ALPHA = 0.7

/* The module M = 120 design px: every mark is sized in multiples of M. */

/** The hard drop: a copy of the shape moved down, used only on things that stand and can be picked up. */
export const DROP = 10

/** Bean geometry: two halves slid 14% of M along their flat side, 8 px apart. */
export const BEAN = { slide: 0.14, gap: 8 } as const

/**
 * Motion kit: the only animation numbers on the site. One spring settles everything
 * ("click": about 520 ms, one 5% overshoot, never a second bounce); "rise" is the one tween for type,
 * hills and the sun; everything else is a distance, a delay or an angle expressed through these.
 */
export const MOTION = {
  /** every settle: spring 260 / 22 / 1 */
  click: { type: "spring", stiffness: 260, damping: 22, mass: 1 },
  clickCss: "cubic-bezier(0.34, 1.36, 0.64, 1)",
  clickMs: 520,
  quarterMs: 420,
  halfMs: 640,
  /** type and hills coming up from below a mask */
  riseMs: 600,
  rise: [0.2, 0.8, 0.2, 1] as [number, number, number, number],
  riseCss: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  riseFrom: 40,
  /** the sun comes up slower and never overshoots */
  sunMs: 900,
  sunFrom: 120,
  closeMs: 360,
  /** stagger between siblings */
  stepMs: 70,
  /** small objects that cannot hide behind a mask appear during the first part of their roll */
  appearMs: 180,
  /** reduced motion: entrances become this opacity change and nothing moves */
  reducedMs: 200,
  /** cursor follow: a soft spring standing in for a 0.12 per frame lerp (never snaps) */
  follow: { stiffness: 90, damping: 20, mass: 1 },
  /** the hover lift of a pack and of a plan shape, in design px */
  lift: 12,
  /** entrance trigger: the top of a thing is this far inside the viewport */
  enterMargin: "0px 0px -18% 0px",
  /** press: the button's circle squashes 6% for this long */
  pressMs: 160,
  press: "1.06 0.94",
  /** the phone pack row picks the centred coffee once the scroll has been still this long */
  settleMs: 140,
  /** a question's closing half starts this far (design px of its 40 px mark) from its place */
  qmarkSlide: 14,
} as const

/**
 * Per-part choreography: entrance timelines (ms after a part's trigger) and the named distances and
 * angles of each part's own moves. Components read these; nothing else times a move.
 */
export const CHOREO = {
  /** the nav enters after the hero's giant circle has started rolling */
  navDelay: 500,
  hero: {
    t: {
      circle: 0,
      table: 200,
      words: 350,
      pack: 300,
      half: 850,
      ball: 950,
      body: 1100,
      button: 1150,
      bean: 1250,
    },
    /** the giant circle arrives from 300 px to the right, turning 35 degrees (the phone uses 60% of the travel) */
    circleIn: { x: 300, rotate: 35, phone: 0.6 },
    /** the cursor moves the ball up to 24 px each way along the pack's arch; the rim text leans up to 6 degrees */
    ballReach: 24,
    rimLean: 6,
    /** leaving: the rim text turns 30 degrees, the bean rolls half a turn 90 px down across the border */
    rimLeave: 30,
    beanLeave: 90,
  },
  coffees: {
    /** the packs stand up from behind their foot line, starting this long after the hill */
    stand: 200,
    /** the card rises this far */
    cardFrom: 80,
    /**
     * the full stop's fall, as scroll offsets of the part: on the wide poster from the part's top at the
     * viewport top until its bottom is at 85%; from 768 to 1279 the part is shorter than the window, so
     * it falls from its top at 45% until its bottom is at 30%
     */
    stopFall: { wide: ["start start", "end 0.85"], compact: ["start 0.45", "end 0.3"] },
  },
  trip: {
    t: { hills: 120, trees: 360, arches: 480, steam: 700, road: 520, door: 760, head: 200 },
    /** how far each layer leans toward the cursor (sun, far hill, middle hill): far moves less */
    lean: [4, 8, 12],
    /** the cart rocks back this many degrees on hover; on the road it leans with the slope, up to this */
    cartRock: -6,
    cartLeanMax: 14,
    /** the door opens when the cart has done this share of the road */
    arrive: 0.97,
  },
  plans: {
    t: { table: 0, shapes: 200, choose: 900, texts: 700, capsule: 500 },
  },
  questions: {
    t: { bowl: 0, handle: 140, steam: 280, title: 120, rows: 360 },
    /** the top steam quarter rises this far into the light of part 4 */
    steamRise: 40,
  },
  closing: {
    t: { circle: 0, moon: 300, words: 250, night: 400, windows: 700, body: 650, button: 750 },
    /** the giant circle comes up 160 px; the moon rolls along its rim through this many degrees */
    rise: 160,
    moonArc: -24,
  },
} as const

/** degrees a circle of diameter d turns while rolling `distance` (so a roll always looks like wood on a table) */
export const rollDeg = (distance: number, d: number) => (distance / (Math.PI * d)) * 360

/** Design frames: desktop is composed on 1440, the phone on 375. */
export const FRAME = {
  desktop: 1440,
  phone: 375,
  breakpoint: 768,
  menu: 1024,
  compact: 1280,
} as const

/** the two in-between ranges, as media queries (styles/tokens.css repeats them: CSS cannot read these) */
export const MEDIA = {
  /** 768 to 1279: the desktop poster with roomier text boxes (--cmp = 1) */
  compact: `(min-width: ${FRAME.breakpoint}px) and (max-width: ${FRAME.compact - 0.02}px)`,
  /** 768 to 1023: the nav trades its four blocks and fixed button for the menu circle */
  menu: `(min-width: ${FRAME.breakpoint}px) and (max-width: ${FRAME.menu - 0.02}px)`,
} as const

/**
 * Readability and touch: text never renders below TEXT_MIN px (the poster scales with the window,
 * so between 768 and 1279 and at 320 the design sizes would shrink past it); every target is at least
 * TAP px. Between 768 and 1023 the nav keeps the bean and the menu circle, drawn at COMPACT_U px per
 * design px of the phone frame.
 */
const TEXT_MIN = 13
const TAP = 44
const COMPACT_U = 1.2

export const cssVars = {
  "--accent": C.accent,
  "--ink": C.ink,
  "--light": C.light,
  "--ink-raised": C.inkRaised,
  "--drop": C.drop,
  "--pack-1": C.pack1,
  "--pack-2": C.pack2,
  "--pack-3": C.pack3,
  "--drop-y": `${DROP}px`,
  "--click": MOTION.clickCss,
  "--rise": MOTION.riseCss,
  "--click-ms": `${MOTION.clickMs}ms`,
  "--quarter-ms": `${MOTION.quarterMs}ms`,
  "--close-ms": `${MOTION.closeMs}ms`,
  "--press-ms": `${MOTION.pressMs}ms`,
  "--press": MOTION.press,
  "--qmark-slide": `${MOTION.qmarkSlide}px`,
  "--t-min": `${TEXT_MIN}px`,
  "--tap": `${TAP}px`,
  "--compact-u": `${COMPACT_U}px`,
  "--placeholder-alpha": `${PLACEHOLDER_ALPHA}`,
} as Record<string, string>
