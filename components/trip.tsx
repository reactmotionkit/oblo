"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

import { coffees, trip } from "@/content"
import {
  EnterG,
  Rise,
  Stage,
  Words,
  pivot,
  useClick,
  useCursor,
  useEnv,
  useScope,
  useTouchHover,
} from "@/lib/motion"
import { Layer, Pack, arch, at, circ, crest, quarter, t, u } from "@/lib/shapes"
import { C, CHOREO, MOTION, rollDeg } from "@/styles/tokens"

/* Part 3. Full-bleed scene drawn from Oblo's own shapes: pack-1 sky, accent sun, far hill with
 * coffee trees, ink hill with the roastery, the road, the cart, the door on the light hill
 * (which is the ground of part 4). The arcade of part 2 hangs over its top 180 px.
 * Motion: the sun rises, the hills come up far to near, trees and arches
 * stand up, the steam stacks; the cart rolls down the road with the scroll and the door opens when
 * it arrives; far layers trail the scroll and lean toward the cursor less than near ones. */

const dawn = coffees[0]

interface Hill {
  cx: number
  cy: number
  r: number
}
interface Scene {
  w: number
  h: number
  marginTop: number
  /** negative trims the empty pale band under the arrival */
  marginBottom: number
  sun: Hill
  far: Hill
  mid: Hill
  near: Hill
  trees: readonly (readonly [number, number])[]
  treeLift: number
  arches: readonly { x: number; w: number; h: number }[]
  k: number
  road: string
  roadW: number
  cartK: number
  cartLabel?: string
  /** the cart stops this many px of road short of the door: the road runs on under the mat */
  cartStop: number
  door: { x: number; w: number; h: number; atX: number; sink: number }
  ground: number
  head: { x: number; y: number; size: number }
  captions: readonly {
    x: number
    y: number
    w: number
    colour: string
    c: { day: string; text: string }
  }[]
  capSize: number
  /** far layers trail the scroll by this many px across the part (sun, far hill) */
  lag: readonly [number, number]
}

/** the entrance timeline (ms after it comes into view) and the layers' lean: styles/tokens.ts CHOREO.trip */
const { t: T, lean: LEAN } = CHOREO.trip

const DESKTOP: Scene = {
  w: 1440,
  h: 1300,
  marginTop: -180,
  marginBottom: -40,
  sun: { cx: 430, cy: 720, r: 540 },
  far: { cx: 1180, cy: 1320, r: 700 },
  mid: { cx: 400, cy: 1880, r: 950 },
  near: { cx: 720, cy: 2830, r: 1700 },
  trees: [
    [960, 1.1],
    [1050, 0.9],
    [1140, 1.2],
    [1230, 0.8],
    [1315, 1.05],
    [1400, 0.9],
  ],
  treeLift: 8,
  arches: [
    { x: 560, w: 120, h: 200 },
    { x: 690, w: 150, h: 270 },
    { x: 850, w: 90, h: 160 },
  ],
  k: 1,
  /* from the roastery down the dark hill and across onto the pale one, one long S to the mat: no hairpin */
  road: "M765 1018C840 1040 900 1110 960 1170C1020 1230 1110 1262 1196 1264.8",
  roadW: 14,
  cartK: 1,
  cartLabel: trip.cart,
  cartStop: 100,
  door: { x: 1200, w: 160, h: 260, atX: 1280, sink: 37 },
  ground: 12,
  head: { x: 56, y: 400, size: 86 },
  captions: [
    { x: 1040, y: 300, w: 250, colour: C.ink, c: trip.captions.farms },
    { x: 960, y: 830, w: 230, colour: C.ink, c: trip.captions.monday },
    { x: 96, y: 1040, w: 250, colour: C.light, c: trip.captions.tuesday },
    { x: 760, y: 1246, w: 250, colour: C.ink, c: trip.captions.friday },
  ],
  capSize: 17,
  lag: [120, 60],
}

const PHONE: Scene = {
  w: 375,
  h: 1440,
  marginTop: -150,
  marginBottom: 0,
  sun: { cx: 150, cy: 470, r: 280 },
  far: { cx: 330, cy: 940, r: 380 },
  mid: { cx: 187, cy: 1460, r: 700 },
  near: { cx: 187, cy: 2160, r: 900 },
  trees: [
    [246, 0.62],
    [296, 0.72],
    [348, 0.6],
  ],
  treeLift: 6,
  arches: [
    { x: 30, w: 66, h: 110 },
    { x: 104, w: 82, h: 150 },
    { x: 194, w: 50, h: 88 },
  ],
  k: 0.55,
  road: "M145 790C320 840 330 990 220 1060C110 1130 130 1250 215 1268L150 1270",
  roadW: 9,
  cartK: 0.64,
  cartStop: 62,
  door: { x: 30, w: 110, h: 180, atX: 85, sink: 4 },
  ground: 10,
  head: { x: 16, y: 300, size: 42 },
  captions: [
    { x: 196, y: 168, w: 170, colour: C.ink, c: trip.captions.farms },
    { x: 196, y: 800, w: 165, colour: C.light, c: trip.captions.monday },
    { x: 196, y: 900, w: 165, colour: C.light, c: trip.captions.tuesday },
    { x: 16, y: 1296, w: 190, colour: C.ink, c: trip.captions.friday },
  ],
  capSize: 15,
  lag: [70, 35],
}

export function Trip() {
  return (
    <section
      id="trip"
      className="part"
      data-ground="light"
      aria-labelledby="trip-title"
      style={{ zIndex: 4 }}
    >
      <TripFrame s={DESKTOP} className="dk" titleId="trip-title" />
      <TripFrame s={PHONE} className="mb" />
    </section>
  )
}

function TripFrame({ s, className, titleId }: { s: Scene; className: string; titleId?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <Stage
      className={className}
      stageRef={stage}
      style={{
        position: "relative",
        height: u(s.h),
        marginTop: u(s.marginTop),
        marginBottom: u(s.marginBottom),
      }}
    >
      <TripScene s={s} stage={stage} titleId={titleId} />
    </Stage>
  )
}

function Tree({ x, base, k = 1 }: { x: number; base: number; k?: number }) {
  const trunk = 70 * k
  const crown = 32 * k
  return (
    <g>
      <rect x={x - 4 * k} y={base - trunk} width={8 * k} height={trunk + 10} fill={C.ink} />
      <circle cx={x} cy={base - trunk - crown + 6 * k} r={crown} fill={C.light} />
      <circle cx={x - 10 * k} cy={base - trunk - crown} r={5 * k} fill={C.accent} />
      <circle cx={x + 12 * k} cy={base - trunk - crown + 14 * k} r={5 * k} fill={C.accent} />
    </g>
  )
}

/** the roastery: three light arches with pack-1 windows, a chimney and a stack of steam quarters.
 *  Hover or tap: one more quarter pops up and the stack flips sides. */
function Roastery({
  arches,
  k,
  chimney,
}: {
  arches: { x: number; w: number; h: number; base: number }[]
  k: number
  chimney: number
}) {
  const hover = useTouchHover()
  const click = useClick()
  const tall = arches[chimney]
  if (!tall) return null
  const cx = tall.x + tall.w - 20 * k
  const top = tall.base - tall.h - 60 * k
  const q = 60 * k
  const steam = [
    quarter(cx + 10 * k, top - 2, q, 1, -1),
    quarter(cx + 10 * k, top - q - 4, q, -1, -1),
    quarter(cx + 10 * k, top - 2 * q - 6, q, 1, -1),
  ]
  const extra = quarter(cx + 10 * k, top - 3 * q - 8, q, -1, -1)
  return (
    <g {...hover.bind} style={{ pointerEvents: "visiblePainted", cursor: "pointer" }}>
      <EnterG from={{ y: 520 * k }} fade={false} delay={T.arches + MOTION.stepMs}>
        <rect x={cx} y={top} width={20 * k} height={120 * k} fill={C.ink} />
      </EnterG>
      <motion.g
        initial={false}
        animate={{ scaleX: hover.on ? -1 : 1 }}
        transition={click}
        style={pivot(cx + 10 * k, top)}
      >
        {steam.map((d, i) => (
          <EnterG
            key={i}
            from={{ rotate: i % 2 ? 90 : -90, scale: 0.4 }}
            delay={T.steam + i * MOTION.stepMs}
            style={pivot(cx + 10 * k, top - i * (q + 2))}
          >
            <path d={d} fill={C.light} />
          </EnterG>
        ))}
        <motion.g
          initial={false}
          animate={{ scale: hover.on ? 1 : 0, rotate: hover.on ? 0 : -90 }}
          transition={click}
          style={pivot(cx + 10 * k, top - 3 * (q + 2))}
        >
          <path d={extra} fill={C.light} />
        </motion.g>
      </motion.g>
      {arches.map((a, i) => (
        <EnterG key={a.x} from={{ y: 520 * k }} fade={false} delay={T.arches + i * MOTION.stepMs}>
          {/* the arches go on below the crest: the hill in front hides their feet */}
          <path d={arch(a.x, a.base - a.h, a.w, a.h + 120 * k)} fill={C.light} />
          <circle cx={a.x + a.w / 2} cy={a.base - a.h + a.w / 2} r={18 * k} fill={C.pack1} />
        </EnterG>
      ))}
    </g>
  )
}

/** the cart: a tiny dawn pack on an ink bar, two light wheels with off-centre dots; drawn standing at (0, 0), bottom centre */
function Cart({
  k,
  label,
  turn,
  rock,
}: {
  k: number
  label?: string
  turn: MotionValue<number>
  rock: boolean
}) {
  /* the wheels stand under the bar (never over its label) */
  const wheel = 18 * k
  const barY = -2 * wheel - 16 * k
  const x = -55 * k
  const click = useClick()
  return (
    <motion.g
      initial={false}
      animate={{ rotate: rock ? CHOREO.trip.cartRock : 0 }}
      transition={click}
      style={pivot(0, 0)}
    >
      <rect x={x} y={barY + 10} width={110 * k} height={16 * k} fill={C.drop} />
      <Pack
        x={x + 20 * k}
        base={barY}
        w={70 * k}
        colour={dawn.colour}
        name=""
        ring=""
        totem={[]}
        notes={[]}
        plain
        drop={false}
      />
      <rect x={x} y={barY} width={110 * k} height={16 * k} fill={C.ink} />
      {label ? (
        <text
          x={0}
          y={barY + 12 * k}
          textAnchor="middle"
          style={{ fontFamily: "var(--font-text)" }}
          fontWeight={600}
          fontSize={11 * k}
          fill={C.light}
        >
          {label}
        </text>
      ) : null}
      {[x + 18 * k, x + 92 * k].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy={-wheel + 6 * k} r={wheel} fill={C.drop} />
          <motion.g style={{ rotate: turn }}>
            <motion.g initial={false} animate={{ rotate: rock ? 90 : 0 }} transition={click}>
              <path d={circ(wx, -wheel, wheel)} fill={C.accent} />
              <circle cx={wx + 7 * k} cy={-wheel - 6 * k} r={5 * k} fill={C.ink} />
            </motion.g>
          </motion.g>
        </g>
      ))}
    </motion.g>
  )
}

/** the road draws itself; the cart's place on it is tied to the scroll through the part */
function CartOnRoad({
  s,
  stage,
  onArrive,
}: {
  s: Scene
  stage: RefObject<HTMLDivElement | null>
  onArrive: (v: boolean) => void
}) {
  const road = useRef<SVGPathElement>(null)
  const g = useRef<SVGGElement>(null)
  const { reduced } = useEnv()
  const shown = useScope()
  const hover = useTouchHover()
  const [len, setLen] = useState(0)
  useEffect(() => {
    setLen(road.current?.getTotalLength() ?? 0)
  }, [])
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start 0.2", "end 0.95"] })
  const raw = useTransform(scrollYProgress, (v) => (reduced ? 1 : Math.min(1, Math.max(0, v))))
  /* the cart glides toward the scroll with a little weight (never steps with the wheel), like the seaplane */
  const glide = useSpring(raw, { stiffness: 70, damping: 22, mass: 1, restDelta: 0.0005 })
  const p = reduced ? raw : glide
  /* the cart stops short of the door: the road runs on under the mat */
  const run = Math.max(0, len - s.cartStop)
  const turn = useTransform(p, (v) => rollDeg(v * run, 36 * s.cartK))
  const place = (v: number) => {
    const path = road.current
    if (!path || !len) return
    const at = v * run
    const a = path.getPointAtLength(at)
    const b = path.getPointAtLength(Math.min(len, at + 6))
    const c = path.getPointAtLength(Math.max(0, at - 6))
    const dx = b.x - c.x
    const dy = b.y - c.y
    /* the cart leans with the slope, whichever way the road runs */
    const max = CHOREO.trip.cartLeanMax
    const lean = Math.max(
      -max,
      Math.min(max, (Math.atan2(dx >= 0 ? dy : -dy, Math.abs(dx)) * 180) / Math.PI),
    )
    g.current?.setAttribute("transform", `translate(${a.x} ${a.y - s.roadW * 0.3}) rotate(${lean})`)
    onArrive(v > CHOREO.trip.arrive)
  }
  useMotionValueEvent(p, "change", place)
  useEffect(() => {
    place(p.get())
  })
  return (
    <>
      <motion.path
        ref={road}
        d={s.road}
        fill="none"
        stroke={C.pack1}
        strokeWidth={s.roadW}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={shown ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={
          reduced
            ? { duration: 0 }
            : {
                duration: MOTION.halfMs / 1000,
                ease: MOTION.rise,
                delay: T.road / 1000,
                opacity: { duration: 0, delay: T.road / 1000 },
              }
        }
      />
      <g ref={g} visibility={len ? "visible" : "hidden"}>
        <EnterG from={{ scale: 0.6, y: -20 }} delay={T.road + MOTION.stepMs * 3}>
          <g {...hover.bind} style={{ pointerEvents: "visiblePainted", cursor: "pointer" }}>
            <Cart k={s.cartK} label={s.cartLabel} turn={turn} rock={hover.on} />
          </g>
        </EnterG>
      </g>
    </>
  )
}

/** the door: an accent arch leaf with an ink knob and a mat bar. It stands up when the scene
 *  arrives; hover, tap or the cart's arrival swing it open a quarter, showing a pack-1 inside. */
function Door({
  x,
  base,
  w,
  h,
  open,
}: {
  x: number
  base: number
  w: number
  h: number
  open: boolean
}) {
  const click = useClick()
  const hover = useTouchHover()
  const isOpen = open || hover.on
  const dy = 10 * (w / 160)
  return (
    <EnterG from={{ rotate: -90 }} delay={T.door} style={pivot(x, base)}>
      <g {...hover.bind} style={{ pointerEvents: "visiblePainted", cursor: "pointer" }}>
        <path d={arch(x, base - h + dy, w, h)} fill={C.drop} />
        <path d={arch(x, base - h, w, h)} fill={C.pack1} />
        <motion.g
          initial={false}
          animate={{ scaleX: isOpen ? 0.28 : 1 }}
          transition={click}
          style={pivot(x, base)}
        >
          <path d={arch(x, base - h, w, h)} fill={C.accent} />
          <motion.g initial={false} animate={{ rotate: isOpen ? 90 : 0 }} transition={click}>
            <circle cx={x + w * 0.76} cy={base - h * 0.42} r={w / 16} fill={C.ink} />
          </motion.g>
        </motion.g>
        <rect x={x - w * 0.125} y={base - 4} width={w * 1.25} height={dy + 4} fill={C.ink} />
      </g>
    </EnterG>
  )
}

function Caption({
  x,
  y,
  w,
  size,
  colour,
  day,
  text,
}: {
  x: number
  y: number
  w: number
  size: number
  colour: string
  day: string
  text: string
}) {
  return (
    <Stage style={{ ...at(x, y, w), zIndex: 4 }}>
      <p className="txt" style={{ fontSize: t(size), lineHeight: 1.38, color: colour }}>
        <Rise>
          <strong style={{ fontWeight: 600 }}>{day}</strong> {text}
        </Rise>
      </p>
    </Stage>
  )
}

function TripScene({
  s,
  stage,
  titleId,
}: {
  s: Scene
  stage: RefObject<HTMLDivElement | null>
  titleId?: string
}) {
  const { reduced } = useEnv()
  const cursor = useCursor(stage)
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] })
  /* layer speed: the sun and the far hill trail the scroll a little; the near hill moves with the page */
  const sunY = useTransform(scrollYProgress, (v) => (reduced ? 0 : (v - 0.5) * s.lag[0]))
  const farY = useTransform(scrollYProgress, (v) => (reduced ? 0 : (v - 0.5) * s.lag[1]))
  const sunX = useTransform(cursor.x, (v) => v * LEAN[0])
  const farX = useTransform(cursor.x, (v) => v * LEAN[1])
  const midX = useTransform(cursor.x, (v) => v * LEAN[2])
  const [arrived, setArrived] = useState(false)
  const farD = (x: number) => crest(x, s.far.cx, s.far.cy, s.far.r)
  const midD = (x: number) => crest(x, s.mid.cx, s.mid.cy, s.mid.r)
  const nearD = (x: number) => crest(x, s.near.cx, s.near.cy, s.near.r)
  const arches = s.arches.map((a) => ({ ...a, base: midD(a.x + a.w / 2) + 4 }))
  const doorBase = nearD(s.door.atX) + s.door.sink
  return (
    <>
      <Layer w={s.w} h={s.h} z={1} clip>
        <rect width={s.w} height={s.h} fill={C.pack1} />
        <EnterG from={{ y: 120 }} kind="sun" fade={false}>
          <motion.g style={{ x: sunX, y: sunY }}>
            <circle cx={s.sun.cx} cy={s.sun.cy} r={s.sun.r} fill={C.accent} />
          </motion.g>
        </EnterG>
      </Layer>
      <h2
        id={titleId}
        className="disp"
        style={at(s.head.x, s.head.y, undefined, undefined, {
          fontSize: t(s.head.size),
          lineHeight: 0.98,
          color: C.ink,
          zIndex: 2,
        })}
      >
        <Words lines={trip.headline} delay={T.head} />
      </h2>
      <Layer w={s.w} h={s.h} z={3} clip>
        <EnterG from={{ y: 140 }} kind="rise" fade={false} delay={T.hills}>
          <motion.g style={{ x: farX, y: farY }}>
            <circle cx={s.far.cx} cy={s.far.cy} r={s.far.r} fill={C.pack2} />
            {s.trees.map(([x, k], i) => {
              const base = farD(x) + s.treeLift
              return (
                <EnterG
                  key={x}
                  from={{ rotate: i % 2 ? 90 : -90 }}
                  delay={T.trees + i * MOTION.stepMs}
                  style={pivot(x, base)}
                >
                  <Tree x={x} base={base} k={k} />
                </EnterG>
              )
            })}
          </motion.g>
        </EnterG>
        <motion.g style={{ x: midX }}>
          <Roastery arches={arches} k={s.k} chimney={1} />
          <EnterG from={{ y: 140 }} kind="rise" fade={false} delay={T.hills * 2}>
            <circle cx={s.mid.cx} cy={s.mid.cy} r={s.mid.r} fill={C.ink} />
          </EnterG>
        </motion.g>
        <EnterG from={{ y: 140 }} kind="rise" fade={false} delay={T.hills * 3}>
          <circle cx={s.near.cx} cy={s.near.cy} r={s.near.r} fill={C.light} />
        </EnterG>
        <rect x={0} y={s.h - s.ground} width={s.w} height={s.ground} fill={C.light} />
        <motion.g style={{ x: midX }}>
          <CartOnRoad s={s} stage={stage} onArrive={setArrived} />
        </motion.g>
        <Door x={s.door.x} base={doorBase} w={s.door.w} h={s.door.h} open={arrived} />
      </Layer>
      {s.captions.map((c) => (
        <Caption
          key={c.c.day}
          x={c.x}
          y={c.y}
          w={c.w}
          size={s.capSize}
          colour={c.colour}
          {...c.c}
        />
      ))}
    </>
  )
}
