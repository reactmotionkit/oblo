"use client"

import { useRef, useState, type CSSProperties, type SubmitEvent, type ReactNode } from "react"
import { motion, useMotionTemplate, useTransform, type MotionValue } from "motion/react"

import { closing, nav, site } from "@/content"
import { Cap } from "@/components/kit"
import {
  BeanClose,
  EnterBox,
  EnterG,
  Rise,
  Stage,
  Words,
  pivot,
  useClick,
  useEnv,
  useScope,
  useSettle,
  useTouchHover,
} from "@/lib/motion"
import { Layer, MarkIcon, arch, at, crest, half, t, u, uc } from "@/lib/shapes"
import { C, CHOREO, MOTION, rollDeg } from "@/styles/tokens"

/** the entrance of the closing, ms after it comes into view: styles/tokens.ts CHOREO.closing.
 *  The moon's halves close once its half-turn roll is done. */
const T = { ...CHOREO.closing.t, close: CHOREO.closing.t.moon + MOTION.halfMs }
/** the giant circle comes up 160 px; the moon rolls a half turn along its rim to its place */
const { rise: RISE, moonArc: MOON_ARC } = CHOREO.closing

/** the giant circle: rises into place; the headline's colour cut and the moon go with it */
function useCircleRise() {
  const shown = useScope()
  return useSettle(shown, RISE, 0, T.circle)
}

/* Part 6. Full-bleed night scene: the giant ink circle again, rising from below and the left,
 * with the landscape of part 3 at night inside it and the footer standing in that landscape. */

export function Closing() {
  return (
    <div id="closing" className="part on-dark" data-ground="dark">
      <ClosingDesktop />
      <ClosingPhone />
    </div>
  )
}

/** the moon: two light halves with an 8 px gap, closed into a full circle. It rolls along the
 *  giant circle's rim to its place and its halves close; hover or tap turns it a quarter. */
function Moon({
  cx,
  cy,
  r,
  pivotAt,
  gy,
}: {
  cx: number
  cy: number
  r: number
  pivotAt: [number, number]
  gy: MotionValue<number>
}) {
  const shown = useScope()
  const click = useClick()
  const hover = useTouchHover()
  const arc = useSettle(shown, MOON_ARC, 0, T.moon)
  const spin = useTransform(arc, (v) => (v / MOON_ARC) * -180)
  const open = r * 0.18
  return (
    <motion.g style={{ y: gy, rotate: arc, ...pivot(pivotAt[0], pivotAt[1]) }}>
      <EnterG from={{ scale: 0.6 }} delay={T.moon}>
        <motion.g style={{ rotate: spin, ...pivot(cx, cy) }}>
          <g {...hover.bind} style={{ pointerEvents: "visiblePainted", cursor: "pointer" }}>
            <motion.g
              initial={false}
              animate={{ rotate: hover.on ? 90 : 0 }}
              transition={click}
              style={pivot(cx, cy)}
            >
              <EnterG from={{ x: -open }} delay={T.close} fade={false}>
                <path d={half(cx - 4, cy - r, 2 * r, "right")} fill={C.light} />
              </EnterG>
              <EnterG from={{ x: open }} delay={T.close} fade={false}>
                <path d={half(cx + 4, cy - r, 2 * r, "left")} fill={C.light} />
              </EnterG>
            </motion.g>
          </g>
        </motion.g>
      </EnterG>
    </motion.g>
  )
}

/** the landscape of part 3 at night: raised ink silhouettes, three pack-1 windows, a pack-1 knob */
function Night({
  k,
  ox,
  oy,
  hills,
  roastX,
  treesX,
  doorX,
}: {
  k: number
  ox: number
  oy: number
  hills: [[number, number, number], [number, number, number]]
  roastX: number
  treesX: number[]
  doorX: number
}) {
  const [h1, h2] = hills
  const y1 = (x: number) => crest(x, h1[0], h1[1], h1[2])
  const y2 = (x: number) => crest(x, h2[0], h2[1], h2[2])
  const arches = [
    { x: roastX, w: 120 * k, h: 200 * k },
    { x: roastX + 130 * k, w: 150 * k, h: 270 * k },
    { x: roastX + 290 * k, w: 90 * k, h: 160 * k },
  ]
  const doorBase = y2(doorX + 50 * k) + 6
  const lit = (cx: number, cy: number, r: number, i: number) => (
    <EnterG key={`w${i}`} from={{ scale: 0 }} delay={T.windows + i * 2 * MOTION.stepMs}>
      <circle cx={cx} cy={cy} r={r} fill={C.pack1} />
    </EnterG>
  )
  return (
    <EnterG from={{ y: 120 }} kind="rise" fade={false} delay={T.night}>
      <g transform={`translate(${ox} ${oy})`}>
        {treesX.map((x) => {
          const base = y2(x) + 6
          return (
            <g key={x}>
              <rect
                x={x - 4 * k}
                y={base - 70 * k}
                width={8 * k}
                height={70 * k}
                fill={C.inkRaised}
              />
              <circle cx={x} cy={base - 96 * k} r={32 * k} fill={C.inkRaised} />
            </g>
          )
        })}
        <circle cx={h2[0]} cy={h2[1]} r={h2[2]} fill={C.inkRaised} />
        {arches.map((a, i) => {
          const base = y1(a.x + a.w / 2) + 14 * k
          return (
            <g key={a.x}>
              <path d={arch(a.x, base - a.h, a.w, a.h)} fill={C.inkRaised} />
              {lit(a.x + a.w / 2, base - a.h + a.w / 2, 18 * k, i)}
            </g>
          )
        })}
        <circle cx={h1[0]} cy={h1[1]} r={h1[2]} fill={C.inkRaised} />
        <path d={arch(doorX, doorBase - 260 * k, 160 * k, 260 * k)} fill={C.inkRaised} />
        {lit(doorX + 122 * k, doorBase - 110 * k, 10 * k, 3)}
        <g>
          <rect
            x={doorX - 150 * k}
            y={doorBase - 60 * k}
            width={110 * k}
            height={16 * k}
            fill={C.inkRaised}
          />
          <path d={arch(doorX - 130 * k, doorBase - 160 * k, 70 * k, 100 * k)} fill={C.inkRaised} />
          <circle cx={doorX - 126 * k} cy={doorBase - 22 * k} r={22 * k} fill={C.inkRaised} />
          <circle cx={doorX - 64 * k} cy={doorBase - 22 * k} r={22 * k} fill={C.inkRaised} />
        </g>
      </g>
    </EnterG>
  )
}

/** the send circle: 44 design px, never under 32 px so the field (at least --tap tall) keeps a real target */
const SEND = `max(${u(44)}, calc(var(--tap) - 12px))`

function NoteForm({ w }: { w: number }) {
  const [done, setDone] = useState(false)
  const [run, setRun] = useState(0)
  const form = useRef<HTMLFormElement>(null)
  const { reduced } = useEnv()
  const click = useClick()
  const onSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!e.currentTarget.checkValidity()) return
    /* the send circle rolls to the left end of the field, then the field says it is noted */
    const btn = e.currentTarget.querySelector("button")
    const dist = btn ? btn.offsetLeft - btn.offsetWidth * 0.14 : 0
    if (reduced || !dist) setDone(true)
    else setRun(dist)
  }
  return (
    <form
      ref={form}
      onSubmit={onSubmit}
      style={{
        position: "relative",
        width: "100%",
        height: `max(${u(56)}, var(--tap))`,
        marginTop: u(14),
      }}
    >
      <label className="sr-only" htmlFor={`note-${w}`}>
        {closing.noteLabel}
      </label>
      {done ? (
        <p
          className="txt"
          role="status"
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            paddingLeft: u(24),
            borderRadius: 9999,
            background: C.ink,
            color: C.light,
            fontWeight: 600,
            fontSize: t(16),
          }}
        >
          <Rise on>{closing.noteDone}</Rise>
        </p>
      ) : (
        <>
          <input
            id={`note-${w}`}
            type="email"
            required
            placeholder={closing.notePlaceholder}
            className="txt"
            style={{
              width: "100%",
              height: "100%",
              border: 0,
              borderRadius: 9999,
              background: C.ink,
              boxShadow: `inset 0 0 0 2px ${C.inkRaised}`,
              color: C.light,
              padding: `0 ${u(64)} 0 ${u(24)}`,
              fontSize: t(16),
            }}
          />
          <motion.button
            type="submit"
            className="bare hit"
            aria-label={closing.noteSend}
            initial={false}
            animate={{ x: -run, rotate: -rollDeg(run, 44) }}
            transition={click}
            onAnimationComplete={() => {
              if (run) setDone(true)
            }}
            style={{
              position: "absolute",
              right: u(6),
              top: `calc((100% - ${SEND}) / 2)`,
              width: SEND,
              height: SEND,
              borderRadius: "50%",
              background: C.light,
            }}
          >
            <svg viewBox="0 0 44 44" aria-hidden="true" style={{ width: "100%", height: "100%" }}>
              <circle cx={29} cy={15} r={5} fill={C.ink} />
            </svg>
          </motion.button>
        </>
      )}
    </form>
  )
}

function FooterBlocks({
  size,
  columns,
  gap,
  font,
}: {
  size: number
  columns: number
  gap: number
  font: number
}) {
  return (
    <nav
      aria-label={nav.footerLabel}
      style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, rowGap: u(gap) }}
    >
      {nav.links.map((l, i) => (
        <a
          key={l.href}
          href={l.href}
          className="txt blk"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: u(8),
            color: C.light,
            fontWeight: 600,
            fontSize: t(font),
            textDecoration: "none",
          }}
        >
          <EnterBox
            as="span"
            from={{ x: (Math.PI * size) / 4, rotate: 90 }}
            delay={i * MOTION.stepMs}
          >
            <MarkIcon kind={l.shape} fill={C.light} size={u(size)} />
          </EnterBox>
          <Rise delay={(i + 1) * MOTION.stepMs}>{l.label}</Rise>
        </a>
      ))}
    </nav>
  )
}

function BottomLine({ size, stacked }: { size: number; stacked: boolean }) {
  return (
    <div
      className="txt"
      style={{
        display: "flex",
        flexDirection: stacked ? "column" : "row",
        justifyContent: "space-between",
        gap: u(10),
        fontSize: t(size),
        color: C.light,
      }}
    >
      <span>{closing.copyright}</span>
      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: u(10) }}>
        {closing.links.map((l, i) => (
          <span key={l.label} style={{ display: "inline-flex", alignItems: "center", gap: u(10) }}>
            {i > 0 ? (
              <i
                aria-hidden="true"
                style={{
                  width: u(4),
                  height: u(4),
                  borderRadius: "50%",
                  background: C.light,
                  display: "inline-block",
                }}
              />
            ) : null}
            <a href={l.href} className="hit" style={{ textDecoration: "none" }}>
              {l.label}
            </a>
          </span>
        ))}
      </span>
    </div>
  )
}

function Logo({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: u(12), color: C.light }}>
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        style={{ width: u(size), height: u(size), overflow: "visible" }}
      >
        <BeanClose cx={20} cy={20} size={36} fill={C.light} drop={false} />
      </svg>
      <span className="disp" style={{ fontSize: t(size * 0.62) }}>
        <Rise delay={MOTION.stepMs}>{site.brand}</Rise>
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ desktop 1440 by 1040 */

function ClosingDesktop() {
  return (
    <Stage className="dk" style={{ position: "relative", height: u(1040) }}>
      <ClosingDesktopScene />
    </Stage>
  )
}

function ClosingDesktopScene() {
  const cx = 760
  const cy = 1020
  const R = 960
  const head = { left: 56, top: 150 }
  const headStyle = at(head.left, head.top, undefined, undefined, {
    fontSize: t(150),
    lineHeight: 0.95,
    zIndex: 3,
  })
  const gy = useCircleRise()
  const clipShape = useMotionTemplate`circle(${u(R)} at ${u(cx - head.left)} calc(var(--u) * (${cy - head.top} + ${gy})))`
  return (
    <>
      {/* the closing part: a labelled section laid over the whole scene; the footer stands beside it */}
      <section aria-labelledby="closing-title" style={{ position: "absolute", inset: 0 }}>
        <Layer w={1440} h={1040} z={1} clip>
          <rect width={1440} height={1040} fill={C.accent} />
          <motion.g style={{ y: gy }}>
            <circle cx={cx} cy={cy} r={R} fill={C.ink} />
          </motion.g>
          <rect x={0} y={960} width={1440} height={80} fill={C.ink} />
          <Night
            k={0.5}
            ox={0}
            oy={0}
            hills={[
              [300, 1700, 800],
              [1160, 1760, 840],
            ]}
            roastX={330}
            treesX={[1408, 1432]}
            doorX={968}
          />
        </Layer>
        <h2 id="closing-title" className="disp" style={{ ...headStyle, color: C.ink }}>
          <Words lines={closing.headline} delay={T.words} />
        </h2>
        <motion.p
          className="disp"
          aria-hidden="true"
          style={{ ...headStyle, color: C.light, clipPath: clipShape }}
        >
          <Words lines={closing.headline} delay={T.words} />
        </motion.p>
        <Layer w={1440} h={1040} z={4}>
          <Moon cx={1200} cy={170} r={120} pivotAt={[cx, cy]} gy={gy} />
        </Layer>
        {/* compact desktop (768 to 1279): the body runs wider and the footer columns spread, so the larger type keeps clear */}
        <p
          className="txt"
          style={{
            position: "absolute",
            left: u(56),
            top: uc(480, 460),
            width: uc(420, 560),
            fontSize: t(19),
            lineHeight: 1.4,
            color: C.light,
            zIndex: 4,
          }}
        >
          <Rise delay={T.body}>{closing.body}</Rise>
        </p>
        <Cap
          label={closing.button}
          href={closing.buttonHref}
          size="lg"
          delay={T.button}
          style={at(56, 570, undefined, undefined, { zIndex: 4 })}
        />
      </section>
      <footer style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
        <Col style={{ position: "absolute", left: u(56), top: u(790), width: uc(250, 300) }}>
          <Logo size={36} />
          <p
            className="txt"
            style={{ marginTop: u(10), fontSize: t(15), lineHeight: 1.4, color: C.light }}
          >
            <Rise delay={2 * MOTION.stepMs}>{closing.footerLine}</Rise>
          </p>
        </Col>
        <Col style={{ position: "absolute", left: u(560), top: u(800), width: uc(320, 440) }}>
          <FooterBlocks size={32} columns={4} gap={0} font={14} />
        </Col>
        <Col
          style={{ position: "absolute", left: uc(1070, 1030), top: u(780), width: uc(314, 354) }}
        >
          <p className="txt" style={{ fontSize: t(15), color: C.light }}>
            <Rise>{closing.noteLabel}</Rise>
          </p>
          <NoteForm w={314} />
        </Col>
        <Col style={at(56, 984, 1328)}>
          <EnterBox from={{ y: 24 }} kind="rise" delay={MOTION.stepMs}>
            <BottomLine size={13} stacked={false} />
          </EnterBox>
        </Col>
      </footer>
    </>
  )
}

/* ------------------------------------------------------------------ phone 375 by 1150 */

function ClosingPhone() {
  return (
    <Stage className="mb" style={{ position: "relative", height: u(1150) }}>
      <ClosingPhoneScene />
    </Stage>
  )
}

function ClosingPhoneScene() {
  const cx = 260
  const cy = 760
  const R = 650
  const head = { left: 16, top: 92 }
  const headStyle = at(head.left, head.top, undefined, undefined, {
    fontSize: t(62),
    lineHeight: 0.95,
    zIndex: 3,
  })
  const gy = useCircleRise()
  const clipShape = useMotionTemplate`circle(${u(R)} at ${u(cx - head.left)} calc(var(--u) * (${cy - head.top} + ${gy})))`
  return (
    <>
      <section aria-labelledby="closing-title-m" style={{ position: "absolute", inset: 0 }}>
        <Layer w={375} h={1150} z={1} clip>
          <rect width={375} height={1150} fill={C.accent} />
          <motion.g style={{ y: gy }}>
            <circle cx={cx} cy={cy} r={R} fill={C.ink} />
            <rect x={0} y={760} width={375} height={430} fill={C.ink} />
          </motion.g>
          {/* raised 40 px (and the part shortened by 40) so no empty band sits under the email field */}
          <Night
            k={0.34}
            ox={0}
            oy={-40}
            hills={[
              [90, 1330, 330],
              [330, 1340, 320],
            ]}
            roastX={180}
            treesX={[24, 60]}
            doorX={300}
          />
        </Layer>
        <h2 id="closing-title-m" className="disp" style={{ ...headStyle, color: C.ink }}>
          <Words lines={closing.headlinePhone} delay={T.words} />
        </h2>
        <motion.p
          className="disp"
          aria-hidden="true"
          style={{ ...headStyle, color: C.light, clipPath: clipShape }}
        >
          <Words lines={closing.headlinePhone} delay={T.words} />
        </motion.p>
        <Layer w={375} h={1150} z={4}>
          <Moon cx={318} cy={118} r={60} pivotAt={[cx, cy]} gy={gy} />
        </Layer>
        <p
          className="txt"
          style={at(16, 300, 300, undefined, {
            fontSize: t(16),
            lineHeight: 1.4,
            color: C.light,
            zIndex: 4,
          })}
        >
          <Rise delay={T.body}>{closing.body}</Rise>
        </p>
        <Cap
          label={closing.button}
          href={closing.buttonHrefPhone}
          full
          delay={T.button}
          style={at(16, 398, 343, undefined, { zIndex: 4 })}
        />
      </section>
      <footer style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
        <Col style={at(16, 510, 343)}>
          <FooterBlocks size={64} columns={2} gap={26} font={15} />
        </Col>
        <Col style={at(16, 770, 343)}>
          <p className="txt" style={{ fontSize: t(15), color: C.light }}>
            <Rise>{closing.noteLabel}</Rise>
          </p>
          <NoteForm w={343} />
        </Col>
        <Col style={at(16, 990, 343)}>
          <Logo size={30} />
          <p className="txt" style={{ marginTop: u(8), fontSize: t(14), color: C.light }}>
            <Rise delay={2 * MOTION.stepMs}>{closing.footerLine}</Rise>
          </p>
          <div style={{ marginTop: u(14) }}>
            <EnterBox from={{ y: 24 }} kind="rise" delay={3 * MOTION.stepMs}>
              <BottomLine size={13} stacked />
            </EnterBox>
          </div>
        </Col>
      </footer>
    </>
  )
}

/** a footer column: it has its own view trigger, since the footer arrives after the headline */
function Col({ style, children }: { style: CSSProperties; children: ReactNode }) {
  return (
    <Stage edge style={{ ...style, pointerEvents: "auto" }}>
      {children}
    </Stage>
  )
}
