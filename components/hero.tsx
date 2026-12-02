"use client"

import { useRef, type CSSProperties, type RefObject } from "react"
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react"

import { coffees, hero, site } from "@/content"
import { Cap } from "@/components/kit"
import { NAV_DELAY, NavDesktopInHero } from "@/components/nav"
import {
  BeanClose,
  EnterG,
  pivot,
  Rise,
  Stage,
  Words,
  useCursor,
  useEnv,
  useScope,
  useSettle,
  useTouchHover,
} from "@/lib/motion"
import { Block, Layer, Pack, RimText, at, circ, half, quarter, t, u, uc } from "@/lib/shapes"
import { C, CHOREO, MOTION, rollDeg } from "@/styles/tokens"

const dawn = coffees[0]

/* Part 1. Colour ground: accent cut by the giant ink circle (9 M). Desire.
 * Entrance on load: the giant circle rolls in from the right, the table line
 * draws, the words come up through the circle's edge (the colour cut is live), the pack slides
 * along the table, the half rolls onto its flat side, the ball rolls onto the pack, the body
 * rises, the button grows, the bean's halves close. */

/** the entrance timeline (ms from load) and the hero's own moves: styles/tokens.ts CHOREO.hero */
const {
  t: T,
  circleIn: CIRCLE_IN,
  ballReach: BALL_REACH,
  rimLean: RIM_LEAN,
  rimLeave: RIM_LEAVE,
  beanLeave: BEAN_LEAVE,
} = CHOREO.hero

export function Hero() {
  return (
    <section id="top" className="part" data-ground="light" style={{ zIndex: 6 }}>
      <HeroDesktop />
      <HeroPhone />
    </section>
  )
}

function HeroDesktop() {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <Stage now className="dk hero-fit" stageRef={stage} style={{ position: "relative" }}>
      <HeroDesktopScene stage={stage} />
    </Stage>
  )
}

function HeroDesktopScene({ stage }: { stage: RefObject<HTMLDivElement | null> }) {
  const cx = 1060
  const cy = 640
  const R = 540
  const head = { left: 56, top: 244, size: 116 }
  const shown = useScope()
  const { reduced } = useEnv()
  const gx = useSettle(shown, CIRCLE_IN.x, 0, T.circle)
  const gr = useSettle(shown, CIRCLE_IN.rotate, 0, T.circle)
  const cursor = useCursor(stage)
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end start"] })
  const leave = useTransform(scrollYProgress, [0.5, 1], [0, 1], { clamp: true })
  const rimRot = useTransform(
    () => gr.get() + cursor.x.get() * RIM_LEAN + (reduced ? 0 : leave.get() * RIM_LEAVE),
  )
  const ballX = useTransform(cursor.x, (v) => v * BALL_REACH)
  const ballRot = useTransform(ballX, (v) => rollDeg(v, 120))
  const beanY = useTransform(leave, (v) => (reduced ? 0 : v * BEAN_LEAVE))
  const beanRot = useTransform(leave, (v) => (reduced ? 0 : v * 180))
  const tableIn = useTransform(gx, (v) => cx + v)
  /* wide, short windows: the words keep the page margin (--ug), the scene keeps to the right (--hx) */
  const left = `calc(var(--ug) * ${head.left})`
  const cut = "calc(var(--u) * 900 - var(--hh))" // what the fold crops under the table
  const clipShape = useMotionTemplate`circle(${u(R)} at calc(var(--u) * (${cx} + ${gx}) + var(--hx) - var(--ug) * ${head.left}) ${u(cy - head.top)})`
  const pack = useTouchHover()
  const headStyle = at(head.left, head.top, undefined, undefined, {
    left,
    fontSize: t(head.size),
    lineHeight: 1.0,
    zIndex: 2,
  })
  return (
    <>
      <Layer
        w={1440}
        h={900}
        z={1}
        clip
        style={{ left: "var(--hx)", clipPath: `inset(0 0 ${cut} 0)` }}
      >
        <rect width={1440} height={900} fill={C.accent} />
        <motion.g style={{ x: gx }}>
          <circle cx={cx} cy={cy + 10} r={R} fill={C.drop} />
          <circle cx={cx} cy={cy} r={R} fill={C.ink} />
        </motion.g>
        <motion.g style={{ x: gx, rotate: rimRot, ...pivot(cx, cy) }}>
          <RimText
            cx={cx}
            cy={cy}
            r={R - 26}
            from={236}
            span={300}
            text={hero.rim.repeat(6)}
            size={13}
            fill={C.light}
          />
        </motion.g>
      </Layer>
      <h1 id="hero-title" className="disp" style={{ ...headStyle, color: C.ink }}>
        <Words lines={hero.headline} delay={T.words} />
      </h1>
      <motion.p
        className="disp"
        aria-hidden="true"
        style={{ ...headStyle, color: C.light, clipPath: clipShape }}
      >
        <Words lines={hero.headline} delay={T.words} />
      </motion.p>
      <Layer
        w={1440}
        h={900}
        z={3}
        style={{ left: "var(--hx)", clipPath: `inset(0 0 ${cut} calc(var(--hx) * -1))` }}
      >
        <defs>
          <clipPath id="hero-in">
            <motion.circle cx={tableIn} cy={cy} r={R} />
          </clipPath>
        </defs>
        <EnterG
          from={{ scaleX: 0 }}
          kind="rise"
          fade={false}
          delay={T.table}
          style={{ originX: 0 }}
        >
          <rect x={-1440} y={760} width={2880} height={20} fill={C.ink} />
          <rect
            x={-1440}
            y={760}
            width={2880}
            height={20}
            fill={C.light}
            clipPath="url(#hero-in)"
          />
        </EnterG>
        <EnterG from={{ x: -(Math.PI * 240) / 4, rotate: -90 }} delay={T.half}>
          <Block d={half(770, 760, 240, "down")} fill={C.light} />
        </EnterG>
        <EnterG from={{ x: 160 }} delay={T.pack}>
          <Pack
            x={1030}
            base={760}
            w={300}
            colour={dawn.colour}
            name={dawn.name}
            ring={dawn.ring}
            totem={dawn.totem}
            notes={dawn.notes}
            turn={pack.on ? 90 : 0}
            lift={pack.on}
          />
        </EnterG>
        <EnterG from={{ x: -100, rotate: -rollDeg(100, 120) }} delay={T.ball}>
          <motion.g style={{ x: ballX }}>
            <circle cx={1192} cy={258} r={60} fill={C.drop} />
            <motion.g style={{ rotate: ballRot }}>
              <path d={circ(1192, 248, 60)} fill={C.accent} />
              <circle cx={1210} cy={230} r={7} fill={C.ink} />
            </motion.g>
          </motion.g>
        </EnterG>
        <EnterG from={{ x: 120, y: -120, rotate: 90 }} delay={T.circle + MOTION.stepMs}>
          <path d={quarter(1440, 0, 204, -1, 1)} fill={C.light} />
        </EnterG>
      </Layer>
      {/* the pack answers the cursor and the finger: it is picked up and its label turns a quarter */}
      <div
        aria-hidden="true"
        {...pack.bind}
        style={at(1030, 320, 300, 440, {
          left: `calc(var(--hx) + ${u(1030)})`,
          zIndex: 3,
          borderRadius: `${u(150)} ${u(150)} 0 0`,
        })}
      />
      {/* compact desktop: the body starts a little higher and runs wider, so its larger type clears the button */}
      <p
        className="txt"
        style={{
          position: "absolute",
          left,
          top: uc(560, 530),
          width: uc(380, 430),
          fontSize: t(19),
          lineHeight: 1.4,
          zIndex: 4,
        }}
      >
        <Rise delay={T.body}>{hero.body}</Rise>
      </p>
      <Cap
        label={hero.button}
        href={hero.buttonHref}
        delay={T.button}
        style={at(56, 660, undefined, undefined, { left, zIndex: 4 })}
      />
      {/* the bean lies across the table line and the circle's edge; leaving, it rolls half a turn down into part 2 */}
      <Layer
        w={1440}
        h={900}
        z={5}
        style={{ left: "var(--hx)", top: "calc(var(--hh) - var(--u) * 900)" }}
      >
        <motion.g style={{ y: beanY, rotate: beanRot, ...pivot(600, 872) }}>
          <BeanClose cx={600} cy={872} size={150} fill={C.light} ring={C.ink} delay={T.bean} />
        </motion.g>
      </Layer>
      {/* the nav keeps the page unit: it lines up with the fixed bean and button */}
      <div style={{ "--u": "var(--ug)" } as CSSProperties}>
        <NavDesktopInHero />
      </div>
    </>
  )
}

function HeroPhone() {
  return (
    <Stage now className="mb" style={{ position: "relative", height: u(840) }}>
      <HeroPhoneScene />
    </Stage>
  )
}

function HeroPhoneScene() {
  const cx = 200
  const cy = 560
  const R = 350
  const head = { left: 16, top: 110 }
  const shown = useScope()
  const gx = useSettle(shown, CIRCLE_IN.x * CIRCLE_IN.phone, 0, T.circle)
  const tableIn = useTransform(gx, (v) => cx + v)
  const clipShape = useMotionTemplate`circle(${u(R)} at calc(var(--u) * (${cx - head.left} + ${gx})) ${u(cy - head.top)})`
  const headStyle = at(head.left, head.top, undefined, undefined, {
    fontSize: t(54),
    lineHeight: 0.95,
    zIndex: 2,
  })
  const pack = useTouchHover()
  return (
    <>
      <Layer w={375} h={840} z={1} clip>
        <rect width={375} height={840} fill={C.accent} />
        <motion.g style={{ x: gx }}>
          <circle cx={cx} cy={cy + 10} r={R} fill={C.drop} />
          <circle cx={cx} cy={cy} r={R} fill={C.ink} />
        </motion.g>
      </Layer>
      <h1 className="disp" style={{ ...headStyle, color: C.ink }}>
        <Words lines={hero.headlinePhone} delay={T.words} />
      </h1>
      <motion.p
        className="disp"
        aria-hidden="true"
        style={{ ...headStyle, color: C.light, clipPath: clipShape }}
      >
        <Words lines={hero.headlinePhone} delay={T.words} />
      </motion.p>
      <p
        className="txt"
        style={at(16, 346, 176, undefined, {
          fontSize: t(15),
          lineHeight: 1.38,
          color: C.light,
          zIndex: 4,
        })}
      >
        <Rise delay={T.body}>{hero.body}</Rise>
      </p>
      <Layer w={375} h={840} z={3}>
        <defs>
          <clipPath id="hero-in-m">
            <motion.circle cx={tableIn} cy={cy} r={R} />
          </clipPath>
        </defs>
        <EnterG
          from={{ scaleX: 0 }}
          kind="rise"
          fade={false}
          delay={T.table}
          style={{ originX: 0 }}
        >
          <rect x={0} y={700} width={375} height={14} fill={C.ink} />
          <rect x={0} y={700} width={375} height={14} fill={C.light} clipPath="url(#hero-in-m)" />
        </EnterG>
        <EnterG from={{ x: -(Math.PI * 170) / 4, rotate: -90 }} delay={T.half}>
          <Block d={half(-70, 700, 170, "down")} fill={C.light} />
        </EnterG>
        <EnterG from={{ x: 110 }} delay={T.pack}>
          <Pack
            x={186}
            base={700}
            w={196}
            colour={dawn.colour}
            name={dawn.name}
            ring={dawn.ring}
            totem={dawn.totem}
            notes={dawn.notes}
            turn={pack.on ? 90 : 0}
            lift={pack.on}
          />
        </EnterG>
        <EnterG from={{ x: -70, rotate: -rollDeg(70, 76) }} delay={T.ball}>
          <Block d={circ(284, 371, 38)} fill={C.accent} dy={7} />
          <circle cx={296} cy={360} r={5} fill={C.ink} />
        </EnterG>
        <BeanClose cx={118} cy={726} size={70} fill={C.light} delay={T.bean} />
      </Layer>
      <div
        aria-hidden="true"
        {...pack.bind}
        style={at(186, 413, 196, 287, { zIndex: 3, borderRadius: `${u(98)} ${u(98)} 0 0` })}
      />
      <span
        className="disp"
        aria-hidden="true"
        style={at(58, 31, undefined, undefined, { fontSize: t(18), lineHeight: 1, zIndex: 6 })}
      >
        <Rise delay={NAV_DELAY + MOTION.stepMs}>{site.brand}</Rise>
      </span>
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        style={at(16, 22, 34, 34, { zIndex: 6, overflow: "visible" })}
      >
        <BeanClose cx={20} cy={20} size={32} fill={C.ink} drop={false} delay={NAV_DELAY} />
      </svg>
      <Cap
        label={hero.button}
        href={hero.buttonHref}
        full
        delay={T.button}
        style={at(16, 752, 343, undefined, { zIndex: 5 })}
      />
    </>
  )
}
