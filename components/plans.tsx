"use client"

import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue } from "motion/react"

import { grinds, money, plansPart, type PlanId } from "@/content"
import { Cap, onRadioKeys, planOf, useOrder, useOrderLine } from "@/components/kit"
import {
  BeanClose,
  EnterBox,
  EnterG,
  Rise,
  Stage,
  Words,
  useClick,
  useEnv,
  useScope,
} from "@/lib/motion"
import { Layer, MarkIcon, arch, at, circ, half, quarter, t, u, uc } from "@/lib/shapes"
import { C, CHOREO, DROP, MOTION } from "@/styles/tokens"

/** the entrance of the plans, ms after the part comes into view: styles/tokens.ts CHOREO.plans */
const T = CHOREO.plans.t
/** each shape rolls in along the table; the distance is the arc its turn covers (radius 240 on desktop) */
const ROLL = {
  quarter: (r: number) => ({ x: -(Math.PI * r) / 2, rotate: -90 }),
  half: (r: number) => ({ x: -(Math.PI * r) / 2, rotate: -90 }),
  whole: (r: number) => ({ x: Math.PI * r, rotate: 180 }),
} as const
const ORDER: PlanId[] = ["quarter", "half", "whole"]

/* Part 4. Colour ground: light, the near hill of the scene. Three shapes cut from the same circle
 * stand on a table line: more circle, more coffee. The order capsule sits across the cut to part 5. */

export function Plans() {
  return (
    <section id="plans" className="part" data-ground="pale" aria-labelledby="plans-title">
      <PlansDesktop />
      <PlansPhone />
    </section>
  )
}

/** one plan shape: a button drawn as a quarter, half or full circle; the chosen one turns accent and lifts onto its drop */
function PlanShapeInner({
  id,
  d,
  w,
  h,
  children,
  r,
}: {
  id: PlanId
  d: string
  w: number
  h: number
  x: number
  y: number
  children: ReactNode
  /** the radius of the circle the three shapes are cut from */
  r: number
}) {
  const { plan, setPlan } = useOrder()
  const shown = useScope()
  const { reduced } = useEnv()
  const click = useClick()
  /* the default choice is shown as an action: half lifts and turns accent once the shapes have rolled in */
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (!shown) return
    const timer = window.setTimeout(
      () => {
        setSettled(true)
      },
      reduced ? 0 : T.choose,
    )
    return () => {
      window.clearTimeout(timer)
    }
  }, [shown, reduced])
  const [hover, setHover] = useState(false)
  const chosen = plan === id && settled
  const up = chosen || hover
  const p = planOf(id)
  const ink = chosen ? C.ink : C.light
  return (
    <EnterBox
      from={ROLL[id](r)}
      delay={T.shapes + ORDER.indexOf(id) * 2 * MOTION.stepMs}
      style={{ position: "absolute", inset: 0 }}
    >
      <button
        type="button"
        role="radio"
        aria-checked={plan === id}
        tabIndex={plan === id ? 0 : -1}
        aria-label={plansPart.planName(p)}
        className="bare"
        onClick={() => {
          setPlan(id)
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHover(true)
        }}
        onPointerLeave={() => {
          setHover(false)
        }}
        onFocus={() => {
          setHover(true)
        }}
        onBlur={() => {
          setHover(false)
        }}
        /* the focus ring follows the shape: a quarter, a half, a full circle */
        style={{ position: "absolute", inset: 0, borderRadius: RING[id] }}
      >
        <svg
          viewBox={`0 0 ${w} ${h}`}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            overflow: "visible",
          }}
        >
          <path d={d} fill={C.drop} />
          <motion.path
            d={d}
            fill={chosen ? C.accent : C.ink}
            initial={false}
            animate={{ y: up ? -DROP : 0 }}
            transition={click}
            style={{ transition: `fill ${MOTION.quarterMs}ms linear` }}
          />
        </svg>
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ y: up ? -DROP : 0 }}
          transition={click}
          style={{
            position: "absolute",
            inset: 0,
            color: ink,
            transition: `color ${MOTION.quarterMs}ms linear`,
          }}
        >
          {children}
        </motion.span>
      </button>
    </EnterBox>
  )
}

/** each shape has its own view trigger (on the phone they are a screen apart) */
function PlanSlot(props: Parameters<typeof PlanShapeInner>[0]) {
  return (
    <Stage style={{ ...at(props.x, props.y, props.w, props.h), zIndex: 2 }}>
      <PlanShapeInner {...props} />
    </Stage>
  )
}
const PlanShape = PlanSlot

const RING: Record<PlanId, string> = {
  quarter: "0 100% 0 0",
  half: "9999px 9999px 0 0",
  whole: "50%",
}

function Label({
  id,
  nameSize,
  priceSize,
  style,
}: {
  id: PlanId
  nameSize: number
  priceSize: number
  style: CSSProperties
}) {
  const { name, price } = planOf(id)
  return (
    <span
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        color: "inherit",
        ...style,
      }}
    >
      <span className="disp" style={{ fontSize: t(priceSize), lineHeight: 0.9 }}>
        {money(price)}
      </span>
      <span className="disp" style={{ fontSize: t(nameSize), lineHeight: 1.1 }}>
        {name}
      </span>
    </span>
  )
}

function PlanText({
  id,
  x,
  y,
  w,
  size,
}: {
  id: PlanId
  x: number
  y: number
  w: number
  size: number
}) {
  const p = planOf(id)
  return (
    <Stage style={{ ...at(x, y, w), zIndex: 2 }}>
      <p className="txt" style={{ fontSize: t(size), lineHeight: 1.4, color: C.ink }}>
        <Rise delay={T.texts + ORDER.indexOf(id) * MOTION.stepMs}>
          <strong style={{ fontWeight: 600 }}>{p.lead}</strong> {p.text}
        </Rise>
      </p>
    </Stage>
  )
}

/** the order: bean, the sentence that rewrites itself, the grind blocks, the button */
/** one word of the order line: when it changes, the old word goes up and out and the new one comes up from below */
function Roll({ word }: { word: string }) {
  const click = useClick()
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        clipPath: "inset(-0.1em -0.1em -0.25em -0.1em)",
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          style={{ display: "inline-block" }}
          initial={{ y: "130%" }}
          animate={{ y: 0 }}
          exit={{ y: "-130%" }}
          transition={click}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** a phrase whose changed words roll; it still wraps between words like plain text */
function RollText({ text }: { text: string }) {
  const words = text.split(" ")
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <Roll word={w} />
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  )
}

function OrderLine({ size }: { size: number }) {
  const o = useOrderLine()
  const bold: CSSProperties = {
    fontWeight: 800,
    fontFamily: "var(--font-display)",
    letterSpacing: "-0.01em",
  }
  return (
    <p
      className="txt"
      aria-live="polite"
      style={{ fontSize: t(size), fontWeight: 600, lineHeight: 1.35, color: C.light }}
    >
      <strong style={bold}>
        <RollText text={o.first} />
      </strong>
      , <RollText text={o.rhythm} />, <RollText text={o.grind} />.{" "}
      <strong style={bold}>
        <Roll word={o.price} />
      </strong>{" "}
      {o.tail}
    </p>
  )
}

function Grinds({ gap }: { gap: number }) {
  const { grind, setGrind } = useOrder()
  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- radio pattern: focus moves among the radios (roving tabindex), not onto the group
    <div
      role="radiogroup"
      aria-label={plansPart.grindLabel}
      onKeyDown={onRadioKeys}
      style={{ display: "flex", gap: u(gap) }}
    >
      {grinds.map((g) => {
        const on = g.id === grind
        return (
          <button
            key={g.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className="bare txt grind hit"
            onClick={() => {
              setGrind(g.id)
            }}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: u(6),
              minWidth: u(56),
              minHeight: u(48),
              color: C.light,
              textDecoration: on ? "underline" : "none",
              textUnderlineOffset: "3px",
              fontSize: t(13),
              fontWeight: 600,
            }}
          >
            {/* unchosen grinds are light outlines: raised ink on the ink capsule was nearly invisible */}
            <MarkIcon kind={g.shape} fill={on ? C.light : C.ink} stroke={C.light} size={u(28)} />
            {g.label}
          </button>
        )
      })}
    </div>
  )
}

function startHref(coffee: string, wheel: boolean, plan: string, grind: string) {
  if (plansPart.startPath.startsWith("#")) return plansPart.startPath
  return `${plansPart.startPath}?coffee=${wheel ? plansPart.wheelParam : coffee}&plan=${plan}&grind=${grind}`
}

function StartButton({
  full = false,
  style,
  delay,
}: {
  full?: boolean
  style?: CSSProperties
  delay: number
}) {
  const { coffee, wheel, plan, grind } = useOrder()
  return (
    <Cap
      label={plansPart.button}
      href={startHref(coffee, wheel, plan, grind)}
      full={full}
      style={style}
      delay={delay}
    />
  )
}

/** the order capsule grows out of its bean, left to right, when it comes into view */
function OrderCapsule({
  children,
  style,
  id,
}: {
  children: ReactNode
  style: CSSProperties
  id: string
}) {
  const shown = useScope()
  const { reduced } = useEnv()
  const k = useMotionValue(1)
  useEffect(() => {
    if (!shown) return
    const c = animate(
      k,
      0,
      reduced
        ? { duration: 0 }
        : { duration: MOTION.halfMs / 1000, ease: MOTION.rise, delay: T.capsule / 1000 },
    )
    return () => {
      c.stop()
    }
  }, [shown, reduced, k])
  const clipPath = useMotionTemplate`inset(-12px calc((100% - var(--u) * 110 + 12px) * ${k} - 12px) -12px -12px round var(--order-r, 9999px))`
  return (
    <motion.div id={id} className="on-dark order" style={{ ...style, clipPath }}>
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ desktop 1440 by 1000 */

/** compact desktop (768 to 1279): the plan texts run wider, the part grows 100 px and the capsule wraps to two rows */
const TEXTS = {
  wide: { quarter: [96, 746, 290], half: [420, 746, 300], whole: [1010, 746, 330], small: 884 },
  compact: { quarter: [96, 746, 300], half: [420, 746, 380], whole: [960, 746, 420], small: 950 },
} as const

function PlansDesktop() {
  const tx = TEXTS[useEnv().compact ? "compact" : "wide"]
  return (
    <Stage
      className="dk"
      style={{ position: "relative", height: uc(1000, 1100), background: C.light }}
    >
      <Layer w={1440} h={1000} z={1}>
        <rect width={1440} height={1000} fill={C.light} />
        <EnterG
          from={{ scaleX: 0 }}
          kind="rise"
          fade={false}
          delay={T.table}
          style={{ originX: 0 }}
        >
          <rect x={0} y={700} width={1440} height={20} fill={C.ink} />
        </EnterG>
      </Layer>
      <h2
        id="plans-title"
        className="disp"
        style={at(56, 120, undefined, undefined, {
          fontSize: t(84),
          lineHeight: 1.0,
          color: C.ink,
          zIndex: 2,
        })}
      >
        <Words lines={plansPart.headline} />
      </h2>
      <p
        className="txt"
        style={at(56, 316, 400, undefined, {
          fontSize: t(18),
          lineHeight: 1.4,
          color: C.ink,
          zIndex: 2,
        })}
      >
        <Rise delay={4 * MOTION.stepMs}>{plansPart.body}</Rise>
      </p>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- radio pattern: focus moves among the radios (roving tabindex), not onto the group */}
      <div role="radiogroup" aria-label={plansPart.planLabel} onKeyDown={onRadioKeys}>
        <PlanShape
          id="quarter"
          d={quarter(0, 240, 240, 1, -1)}
          w={240}
          h={240}
          x={96}
          y={460}
          r={240}
        >
          <Label id="quarter" nameSize={28} priceSize={64} style={{ left: u(22), bottom: u(18) }} />
        </PlanShape>
        <PlanShape id="half" d={half(0, 240, 480, "down")} w={480} h={240} x={396} y={460} r={240}>
          <Label
            id="half"
            nameSize={40}
            priceSize={96}
            style={{ left: 0, right: 0, bottom: u(26), alignItems: "center" }}
          />
        </PlanShape>
        <PlanShape id="whole" d={circ(240, 240, 240)} w={480} h={480} x={936} y={220} r={240}>
          <Label
            id="whole"
            nameSize={52}
            priceSize={132}
            style={{ left: 0, right: 0, top: u(150), alignItems: "center" }}
          />
        </PlanShape>
      </div>
      {(["quarter", "half", "whole"] as const).map((id) => (
        <PlanText key={id} id={id} x={tx[id][0]} y={tx[id][1]} w={tx[id][2]} size={17} />
      ))}
      <p
        className="txt"
        style={at(56, tx.small, 700, undefined, { fontSize: t(15), color: C.ink, zIndex: 2 })}
      >
        <Rise self>{plansPart.small}</Rise>
      </p>
      {/* the order capsule, across the cut: half on light, half on the accent of part 5 */}
      <OrderCapsule
        id="order"
        style={{
          position: "absolute",
          left: u(56),
          top: uc(948, 1050),
          width: uc(1160, 1100),
          height: u(104),
          zIndex: 8,
          background: C.ink,
          borderRadius: 9999,
          display: "flex",
          alignItems: "center",
          gap: u(24),
          padding: `0 ${u(20)} 0 ${u(30)}`,
        }}
      >
        <svg
          viewBox="0 0 60 60"
          aria-hidden="true"
          style={{ width: u(56), height: u(56), flex: "none", overflow: "visible" }}
        >
          <BeanClose cx={30} cy={30} size={56} fill={C.light} drop={false} delay={T.capsule} />
        </svg>
        <div className="order-line" style={{ width: u(470), flex: "none" }}>
          <OrderLine size={19} />
        </div>
        <Grinds gap={6} />
        <StartButton style={{ marginLeft: "auto" }} delay={T.capsule + 4 * MOTION.stepMs} />
      </OrderCapsule>
    </Stage>
  )
}

/* ------------------------------------------------------------------ phone 375 by 1600 */

function PlansPhone() {
  return (
    <div className="mb" style={{ position: "relative", height: u(1600) }}>
      <Layer w={375} h={1600} z={1}>
        <rect width={375} height={1600} fill={C.light} />
        {[510, 740, 1170].map((y) => (
          <EnterG key={y} from={{ scaleX: 0 }} kind="rise" fade={false} self style={{ originX: 0 }}>
            <rect x={0} y={y} width={375} height={14} fill={C.ink} />
          </EnterG>
        ))}
      </Layer>
      <Stage style={{ ...at(16, 60, 343, 280), zIndex: 2 }}>
        <h2 className="disp" style={{ fontSize: t(36), lineHeight: 1.02, color: C.ink }}>
          <Words lines={plansPart.headlinePhone} />
        </h2>
      </Stage>
      <p
        className="txt"
        style={at(16, 192, 343, undefined, {
          fontSize: t(16),
          lineHeight: 1.4,
          color: C.ink,
          zIndex: 2,
        })}
      >
        <Rise self>{plansPart.body}</Rise>
      </p>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- radio pattern: focus moves among the radios (roving tabindex), not onto the group */}
      <div role="radiogroup" aria-label={plansPart.planLabel} onKeyDown={onRadioKeys}>
        <PlanShape
          r={150}
          id="quarter"
          d={quarter(0, 150, 150, 1, -1)}
          w={150}
          h={150}
          x={16}
          y={360}
        >
          <Label id="quarter" nameSize={17} priceSize={40} style={{ left: u(12), bottom: u(12) }} />
        </PlanShape>
        <PlanShape r={150} id="half" d={half(0, 150, 300, "down")} w={300} h={150} x={16} y={590}>
          <Label
            id="half"
            nameSize={24}
            priceSize={58}
            style={{ left: 0, right: 0, bottom: u(16), alignItems: "center" }}
          />
        </PlanShape>
        <PlanShape r={150} id="whole" d={circ(150, 150, 150)} w={300} h={300} x={105} y={870}>
          <Label
            id="whole"
            nameSize={30}
            priceSize={80}
            style={{ left: 0, right: 0, top: u(92), alignItems: "center" }}
          />
        </PlanShape>
      </div>
      <PlanText id="quarter" x={182} y={382} w={177} size={15} />
      <PlanText id="half" x={16} y={770} w={343} size={15} />
      <PlanText id="whole" x={16} y={1200} w={343} size={15} />
      <p
        className="txt"
        style={at(16, 1286, 343, undefined, {
          fontSize: t(14),
          lineHeight: 1.4,
          color: C.ink,
          zIndex: 2,
        })}
      >
        <Rise self>{plansPart.small}</Rise>
      </p>
      {/* the order block: an upright ink arch across the light to accent cut; it comes up onto the cut */}
      <Stage style={{ ...at(16, 1350, 343, 400), zIndex: 8 }}>
        <EnterBox
          from={{ y: 80 }}
          kind="rise"
          className="on-dark"
          style={{ position: "absolute", inset: 0 }}
        >
          <div id="order-m" style={{ position: "absolute", inset: 0 }}>
            <svg
              viewBox="0 0 343 400"
              aria-hidden="true"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            >
              <path d={arch(0, 0, 343, 400)} fill={C.ink} />
              <BeanClose
                cx={171.5}
                cy={70}
                size={48}
                fill={C.light}
                drop={false}
                delay={T.capsule}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: u(30),
                right: u(30),
                top: u(120),
                textAlign: "center",
              }}
            >
              <OrderLine size={18} />
              <div style={{ display: "flex", justifyContent: "center", marginTop: u(22) }}>
                <Grinds gap={4} />
              </div>
            </div>
            <StartButton
              full
              style={{ position: "absolute", left: 0, right: 0, top: u(400 - 32) }}
              delay={T.capsule + 4 * MOTION.stepMs}
            />
          </div>
        </EnterBox>
      </Stage>
    </div>
  )
}
