"use client"

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react"

import { coffeesPart, type CoffeeId } from "@/content"
import { Cap, coffeeOf, onRadioKeys, useOrder } from "@/components/kit"
import { EnterBox, EnterG, Rise, Stage, Words, useClick, useEnv } from "@/lib/motion"
import { Bean, Layer, Mini, Pack, arch, at, crest, t, u } from "@/lib/shapes"
import { C, CHOREO, DROP, FRAME, MOTION, rollDeg } from "@/styles/tokens"

/** the order the packs stand up from behind the hill */
const STAND = ["dawn", "plaza", "dash", "night"] as const

/**
 * The headline's full stop: a real light ball. It sits after "round" while you read the headline,
 * and as you scroll through the part it rolls off the line and drops into the middle arch of the
 * arcade, where it rests between this part and the next. Scroll-linked,
 * so it goes back up if you scroll back. Reduced motion: it rests in the arch.
 */
function RollingStop({
  stage,
  anchor,
  end,
  r,
  frame,
  delay,
  z = 9,
}: {
  stage: RefObject<HTMLDivElement | null>
  anchor: RefObject<HTMLSpanElement | null>
  end: { x: number; y: number }
  r: number
  frame: number
  /** stacking: the phone scene drops it behind the pack row and the card */
  z?: number
  delay: number
}) {
  const { reduced, ready, compact } = useEnv()
  const [start, setStart] = useState<{ x: number; y: number; unit: number } | null>(null)
  useEffect(() => {
    const read = () => {
      const st = stage.current
      const an = anchor.current
      if (!st || !an || st.offsetParent === null) return
      const unit = st.clientWidth / frame
      const a = an.getBoundingClientRect()
      const s = st.getBoundingClientRect()
      setStart({ x: (a.left - s.left) / unit + r + 6, y: (a.top - s.top) / unit - r, unit })
    }
    read()
    void document.fonts.ready.then(read)
    window.addEventListener("resize", read)
    return () => {
      window.removeEventListener("resize", read)
    }
  }, [stage, anchor, r, frame])
  const fall = CHOREO.coffees.stopFall[compact && frame === FRAME.desktop ? "compact" : "wide"]
  const { scrollYProgress } = useScroll({ target: stage, offset: [...fall] })
  /* 0 to 0.2: it rolls off the end of the line; 0.2 to 1: it drops, and lands in the arch */
  const pos = useTransform(() => {
    const p = reduced || !start ? 1 : scrollYProgress.get()
    if (!start) return { x: 0, y: 0, turn: 0 }
    const off = 3 * r
    const roll = Math.min(1, p / 0.2)
    const fall = Math.max(0, (p - 0.2) / 0.8)
    const x0 = start.x + off * roll
    const x = x0 + (end.x - (start.x + off)) * fall
    const y = start.y + (end.y - start.y) * fall * fall
    return {
      x: (x - end.x) * start.unit,
      y: (y - end.y) * start.unit,
      turn: rollDeg(x - start.x, 2 * r),
    }
  })
  const x = useTransform(pos, (v) => v.x)
  const y = useTransform(pos, (v) => v.y)
  const rotate = useTransform(pos, (v) => v.turn)
  return (
    <motion.div
      aria-hidden="true"
      style={{
        ...at(end.x - r, end.y - r, 2 * r, 2 * r + 6),
        zIndex: z,
        x,
        y,
        visibility: ready && start ? "visible" : "hidden",
      }}
    >
      <EnterBox
        as="span"
        from={{ x: -2 * r, rotate: -rollDeg(2 * r, 2 * r) }}
        delay={delay}
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <svg
          viewBox={`0 0 ${2 * r} ${2 * r + 6}`}
          style={{ display: "block", width: "100%", height: "100%", overflow: "visible" }}
        >
          <circle cx={r} cy={r + 6} r={r} fill={C.drop} />
          <motion.g style={{ rotate }}>
            <circle cx={r} cy={r} r={r} fill={C.light} />
            <circle cx={r * 1.35} cy={r * 0.6} r={r * 0.2} fill={C.ink} />
          </motion.g>
        </svg>
      </EnterBox>
    </motion.div>
  )
}

/**
 * a pack standing on the hill: it slides along the crest to a new place and grows or shrinks
 * (the swap when another coffee is chosen), always standing on the curve.
 */
function PackSlot({
  x,
  w,
  ground,
  children,
}: {
  x: number
  w: number
  ground: (x: number) => number
  children: ReactNode
}) {
  const ref = useRef<SVGGElement>(null)
  const click = useClick()
  const [first] = useState(() => ({ x, w }))
  const mx = useMotionValue(x)
  const mw = useMotionValue(w)
  useEffect(() => {
    const a = [animate(mx, x, click), animate(mw, w, click)]
    return () => {
      a.forEach((c) => {
        c.stop()
      })
    }
  }, [x, w, mx, mw, click])
  const tf = useTransform(
    () => `translate(${mx.get()} ${ground(mx.get()) + 6}) scale(${mw.get() / 300})`,
  )
  useMotionValueEvent(tf, "change", (v) => ref.current?.setAttribute("transform", v))
  return (
    <g ref={ref} transform={`translate(${first.x} ${ground(first.x) + 6}) scale(${first.w / 300})`}>
      {children}
    </g>
  )
}

/* Part 2. Protagonist objects: four packs on an accent hill, the arch card of the chosen one.
 * The hill runs down and ends in an arcade; through its openings you see the morning of part 3. */

/** a band from yTop to yBottom across the frame, with arch openings cut out of its lower edge */
function arcadeBand(
  width: number,
  yTop: number,
  yBottom: number,
  openings: readonly [number, number][],
) {
  let d = `M0 ${yTop}L${width} ${yTop}L${width} ${yBottom}`
  for (const [l, r] of [...openings].reverse()) {
    const rad = (r - l) / 2
    d += `L${r} ${yBottom}L${r} ${yTop + rad}A${rad} ${rad} 0 0 0 ${l} ${yTop + rad}L${l} ${yBottom}`
  }
  return `${d}L0 ${yBottom}Z`
}

export function Coffees() {
  return (
    <section
      id="coffees"
      className="part on-dark"
      data-ground="dark"
      aria-labelledby="coffees-title"
      style={{ zIndex: 5 }}
    >
      <CoffeesDesktop />
      <CoffeesPhone />
    </section>
  )
}

function Headline({
  size,
  x,
  y,
  id,
  anchor,
}: {
  size: number
  x: number
  y: number
  id?: string
  anchor: RefObject<HTMLSpanElement | null>
}) {
  return (
    <h2
      id={id}
      className="disp"
      style={at(x, y, undefined, undefined, {
        fontSize: t(size),
        lineHeight: 0.95,
        color: C.light,
        zIndex: 2,
      })}
    >
      <Words
        lines={[coffeesPart.headline[0], coffeesPart.headline[1].replace(".", "")]}
        after={
          <span
            ref={anchor}
            aria-hidden="true"
            style={{ display: "inline-block", width: 0, height: 0 }}
          />
        }
      />
      <span className="sr-only">.</span>
    </h2>
  )
}

const cardColour = (id: CoffeeId) => (id === "plaza" ? C.pack1 : C.light)

/** the arch card of the chosen coffee: it rises last; when the coffee changes its shapes quarter-turn into the new ones and the words come up */
function Card({
  w,
  h,
  x,
  y,
  scale = 1,
  delay,
}: {
  w: number
  h: number
  x: number
  y: number
  scale?: number
  delay: number
}) {
  const { coffee } = useOrder()
  const c = coffeeOf(coffee)
  const s = 56 * scale
  const pad = 34 * scale
  return (
    <Stage style={{ ...at(x, y, w, h), zIndex: 4 }}>
      <EnterBox
        from={{ y: CHOREO.coffees.cardFrom }}
        delay={delay}
        className="on-light"
        style={{ position: "absolute", inset: 0 }}
      >
        <svg
          viewBox={`0 0 ${w} ${h + 10}`}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: u(w),
            height: u(h + 10),
            overflow: "visible",
          }}
        >
          <path d={arch(0, 0, w, h)} fill={C.drop} transform="translate(0 10)" />
          <path
            d={arch(0, 0, w, h)}
            fill={cardColour(coffee)}
            style={{ transition: `fill ${MOTION.quarterMs}ms linear` }}
          />
          {c.totem.map((k, i) => (
            <EnterG
              key={`${coffee}${i}`}
              from={{ rotate: -90 }}
              delay={delay + (i + 2) * MOTION.stepMs}
            >
              <Mini
                kind={k}
                x={w / 2 - s * 1.5 - 14 + i * (s + 14)}
                y={w * 0.2}
                s={s}
                fill={C.ink}
              />
            </EnterG>
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            left: u(pad),
            right: u(pad),
            top: u(w / 2 + 6),
            color: C.ink,
          }}
          aria-live="polite"
        >
          <div key={coffee}>
            <p className="disp" style={{ fontSize: t(34 * scale) }}>
              <Rise delay={delay}>{c.name}.</Rise>
            </p>
            <p
              className="txt"
              style={{ marginTop: u(10), fontSize: t(17 * scale), lineHeight: 1.36 }}
            >
              <Rise delay={delay + MOTION.stepMs}>{c.text}</Rise>
            </p>
          </div>
          <p className="txt" style={{ marginTop: u(10), fontSize: t(17 * scale), fontWeight: 600 }}>
            <Rise delay={delay + 2 * MOTION.stepMs}>{c.price}</Rise>
          </p>
          <p className="txt" style={{ marginTop: u(2), fontSize: t(15 * scale) }}>
            <Rise delay={delay + 3 * MOTION.stepMs}>{coffeesPart.planNote}</Rise>
          </p>
        </div>
        <Cap
          label={c.button}
          href={coffeesPart.buttonHref}
          delay={delay + 4 * MOTION.stepMs}
          /* on a light card the light capsule would vanish: it turns ink */
          className={cardColour(coffee) === C.light ? "cap--ink" : ""}
          style={{ position: "absolute", left: u(pad), top: u(h - 32) }}
        />
      </EnterBox>
    </Stage>
  )
}

function WheelLink({ x, y, size, maxW }: { x: number; y: number; size: number; maxW?: number }) {
  const { wheel, setWheel } = useOrder()
  return (
    <button
      type="button"
      className="bare txt blk hit on-light"
      aria-pressed={wheel}
      onClick={setWheel}
      style={at(x, y, undefined, undefined, {
        zIndex: 4,
        maxWidth: maxW === undefined ? undefined : u(maxW),
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        gap: u(10),
        fontWeight: 600,
        fontSize: t(size),
        color: C.ink,
        textDecoration: wheel ? "underline" : "none",
        textDecorationThickness: "2px",
        textUnderlineOffset: "4px",
      })}
    >
      <svg
        className="wheel-bean"
        viewBox="0 0 28 28"
        aria-hidden="true"
        style={{ width: u(24), height: u(24), overflow: "visible", flex: "none" }}
      >
        <Bean cx={14} cy={14} size={24} fill={wheel ? C.light : C.ink} drop={false} />
      </svg>
      <Rise self>{coffeesPart.wheel}</Rise>
    </button>
  )
}

/* ------------------------------------------------------------------ desktop: 1440 by 1100 */

const HILL = { cx: 720, cy: 1510, r: 950 }
const hillD = (x: number) => crest(x, HILL.cx, HILL.cy, HILL.r)
const SLOTS = [
  { x: 900, w: 330 },
  { x: 640, w: 200 },
  { x: 1150, w: 230 },
  { x: 1395, w: 170 },
] as const
const ARCADE_D: [number, number][] = [
  [40, 280],
  [320, 560],
  [600, 840],
  [880, 1120],
  [1160, 1400],
]

function useSlots() {
  const { coffee, setCoffee } = useOrder()
  const [slots, setSlots] = useState<[CoffeeId, CoffeeId, CoffeeId, CoffeeId]>([
    "dawn",
    "plaza",
    "dash",
    "night",
  ])
  const choose = (id: CoffeeId) => {
    setSlots((s) => {
      const i = s.indexOf(id)
      if (i <= 0) return s
      const next: typeof s = [s[0], s[1], s[2], s[3]]
      next[i] = s[0]
      next[0] = id
      return next
    })
    setCoffee(id)
  }
  return { coffee, slots, choose }
}

function CoffeesDesktop() {
  const { compact } = useEnv()
  const stage = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  return (
    <Stage className="dk" stageRef={stage} style={{ position: "relative", height: u(1100) }}>
      <CoffeesDesktopScene />
      <Headline size={112} x={56} y={110} id="coffees-title" anchor={anchor} />
      {/* keyed on the range: the scroll offsets of its fall are read once, when it mounts */}
      <RollingStop
        key={compact ? "compact" : "wide"}
        stage={stage}
        anchor={anchor}
        end={{ x: 720, y: 972 }}
        r={22}
        frame={FRAME.desktop}
        delay={4 * MOTION.stepMs}
      />
    </Stage>
  )
}

/** compact desktop (768 to 1279): text keeps a readable size, so the card is roomier and the wheel link moves onto the hill */
const CARD = {
  wide: { w: 360, h: 450, y: 378, wheel: [56, 880] },
  compact: { w: 460, h: 540, y: 320, wheel: [500, 860] },
} as const

function CoffeesDesktopScene() {
  const { coffee, slots, choose } = useSlots()
  const card = CARD[useEnv().compact ? "compact" : "wide"]
  const chosen = coffeeOf(coffee)
  const drawOrder = [1, 2, 3, 0] as const
  const [hover, setHover] = useState<CoffeeId | null>(null)
  return (
    <>
      <Layer w={1440} h={1100} z={1}>
        <defs>
          <clipPath id="hill-top">
            <rect x={-100} y={0} width={1640} height={921} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={1440} height={900} fill={C.ink} />
        {/* the chosen coffee's totem, enlarged, behind the packs: its shapes quarter-turn into place */}
        {[...chosen.totem].reverse().map((k, i) => (
          <EnterG key={`${coffee}${i}`} from={{ rotate: -90 }} delay={(2 - i) * MOTION.stepMs}>
            <Mini kind={k} x={1180} y={60 + i * 240} s={240} fill={C.inkRaised} />
          </EnterG>
        ))}
        <g clipPath="url(#hill-top)">
          <EnterG from={{ y: 220 }} kind="rise" fade={false}>
            <circle cx={HILL.cx} cy={HILL.cy} r={HILL.r} fill={C.accent} />
          </EnterG>
        </g>
        <path d={arcadeBand(1440, 920, 1100, ARCADE_D)} fill={C.accent} />
      </Layer>
      <p
        className="txt"
        style={at(1080, 120, 220, undefined, {
          fontSize: t(17),
          lineHeight: 1.4,
          color: C.light,
          textAlign: "right",
          zIndex: 2,
        })}
      >
        <Rise delay={3 * MOTION.stepMs}>{coffeesPart.aside}</Rise>
      </p>
      <Layer w={1440} h={1100} z={3}>
        <defs>
          {/* each pack stands up from behind its own foot line */}
          <clipPath id="pack-foot">
            <rect x={-400} y={-2000} width={800} height={2000 + 2 * DROP} />
          </clipPath>
        </defs>
        <g>
          {drawOrder.map((slot) => {
            const s = SLOTS[slot]
            const c = coffeeOf(slots[slot])
            const on = hover === c.id
            return (
              <PackSlot key={c.id} x={s.x} w={s.w} ground={hillD}>
                <g clipPath="url(#pack-foot)">
                  <EnterG
                    from={{ y: 460 }}
                    fade={false}
                    delay={CHOREO.coffees.stand + STAND.indexOf(c.id) * MOTION.stepMs}
                  >
                    <Pack
                      x={-150}
                      base={0}
                      w={300}
                      colour={c.colour}
                      name={c.name}
                      ring={c.ring}
                      totem={c.totem}
                      notes={c.notes}
                      lift={on}
                      turn={on ? 90 : 0}
                      dropY={(DROP * 300) / s.w}
                    />
                  </EnterG>
                </g>
              </PackSlot>
            )
          })}
        </g>
      </Layer>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- radio pattern: focus moves among the radios (roving tabindex), not onto the group */}
      <div role="radiogroup" aria-label={coffeesPart.pickLabel} onKeyDown={onRadioKeys}>
        {drawOrder.map((slot) => {
          const s = SLOTS[slot]
          const id = slots[slot]
          const h = (s.w * 440) / 300
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={coffee === id}
              tabIndex={coffee === id ? 0 : -1}
              data-order={STAND.indexOf(id)}
              aria-label={coffeeOf(id).name}
              className="bare"
              onClick={() => {
                choose(id)
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHover(id)
              }}
              onPointerLeave={() => {
                setHover(null)
              }}
              onFocus={() => {
                setHover(id)
              }}
              onBlur={() => {
                setHover(null)
              }}
              style={at(s.x - s.w / 2, hillD(s.x) + 6 - h, s.w, h, {
                zIndex: 3,
                borderRadius: `${u(s.w / 2)} ${u(s.w / 2)} 0 0`,
              })}
            />
          )
        })}
      </div>
      <Card w={card.w} h={card.h} x={56} y={card.y} delay={6 * MOTION.stepMs} />
      <WheelLink x={card.wheel[0]} y={card.wheel[1]} size={17} />
    </>
  )
}

/* ------------------------------------------------------------------ phone: 375 by 1460 */

const ROW: CoffeeId[] = ["plaza", "dawn", "dash", "night"]

function CoffeesPhone() {
  const { coffee, setCoffee } = useOrder()
  const row = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const click = useClick()
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ARCADE_M: [number, number][] = [
    [15, 120],
    [135, 240],
    [255, 360],
  ]
  const centre = (id: CoffeeId, smooth: boolean) => {
    const el = row.current?.querySelector<HTMLElement>(`[data-pack="${id}"]`)
    const r = row.current
    if (!el || !r) return
    r.scrollTo({
      left: el.offsetLeft + el.offsetWidth / 2 - r.clientWidth / 2,
      behavior: smooth ? "smooth" : "instant",
    })
  }
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      centre("dawn", false)
    })
    return () => {
      cancelAnimationFrame(id)
    }
  }, [])
  useEffect(() => {
    const onResize = () => {
      centre(coffee, false)
    }
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
    }
  }, [coffee])
  const onScroll = () => {
    if (settle.current) clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const r = row.current
      if (!r) return
      const mid = r.scrollLeft + r.clientWidth / 2
      let best: CoffeeId = coffee
      let dist = Infinity
      r.querySelectorAll<HTMLElement>("[data-pack]").forEach((el) => {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid)
        if (d < dist) {
          dist = d
          best = el.dataset.pack as CoffeeId
        }
      })
      if (best !== coffee) setCoffee(best)
    }, MOTION.settleMs)
  }
  return (
    <Stage className="mb" stageRef={stage} style={{ position: "relative", height: u(1460) }}>
      <Layer w={375} h={1460} z={1}>
        <defs>
          <clipPath id="hill-top-m">
            <rect x={-100} y={0} width={575} height={1311} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={375} height={1300} fill={C.ink} />
        <g clipPath="url(#hill-top-m)">
          <EnterG from={{ y: 160 }} kind="rise" fade={false}>
            <circle cx={187} cy={1010} r={450} fill={C.accent} />
          </EnterG>
        </g>
        <rect x={0} y={1000} width={375} height={311} fill={C.accent} />
        <path d={arcadeBand(375, 1310, 1460, ARCADE_M)} fill={C.accent} />
      </Layer>
      <Headline size={56} x={16} y={70} anchor={anchor} />
      <RollingStop
        stage={stage}
        anchor={anchor}
        end={{ x: 187, y: 1355 }}
        r={15}
        frame={FRAME.phone}
        z={3}
        delay={4 * MOTION.stepMs}
      />
      <p
        className="txt"
        style={at(16, 210, 300, undefined, {
          fontSize: t(16),
          lineHeight: 1.4,
          color: C.light,
          zIndex: 2,
        })}
      >
        <Rise delay={3 * MOTION.stepMs}>{coffeesPart.aside}</Rise>
      </p>
      <motion.div
        layoutScroll
        ref={row}
        role="radiogroup"
        aria-label={coffeesPart.pickLabel}
        onKeyDown={onRadioKeys}
        onScroll={onScroll}
        style={at(0, 250, 375, 400, {
          zIndex: 3,
          display: "flex",
          alignItems: "flex-end",
          gap: u(12),
          overflowX: "auto",
          overflowY: "hidden",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          paddingInline: u(87.5),
        })}
      >
        {ROW.map((id) => {
          const c = coffeeOf(id)
          const chosen = id === coffee
          const w = chosen ? 200 : 120
          const h = (w * 440) / 300
          return (
            <motion.button
              key={id}
              layout
              transition={click}
              type="button"
              role="radio"
              aria-checked={chosen}
              tabIndex={chosen ? 0 : -1}
              aria-label={c.name}
              data-pack={id}
              className="bare"
              onClick={() => {
                setCoffee(id)
                centre(id, true)
              }}
              style={{
                flex: "none",
                width: u(w),
                height: u(h + 10),
                marginBottom: u(chosen ? 84 : 26),
                scrollSnapAlign: "center",
              }}
            >
              <EnterBox
                as="span"
                from={{ y: 360 }}
                fade={false}
                delay={CHOREO.coffees.stand + STAND.indexOf(id) * MOTION.stepMs}
                style={{ display: "block", width: "100%", height: "100%" }}
              >
                <svg
                  viewBox={`0 0 ${w} ${h + 10}`}
                  aria-hidden="true"
                  style={{ width: "100%", height: "100%", overflow: "visible", display: "block" }}
                >
                  <Pack
                    x={0}
                    base={h}
                    w={w}
                    colour={c.colour}
                    name={c.name}
                    ring={c.ring}
                    totem={c.totem}
                    notes={c.notes}
                  />
                </svg>
              </EnterBox>
            </motion.button>
          )
        })}
      </motion.div>
      <Card w={343} h={500} x={16} y={680} scale={0.94} delay={6 * MOTION.stepMs} />
      <WheelLink x={16} y={1238} size={15} maxW={343} />
    </Stage>
  )
}
