"use client"

import { useId, useRef, useState, type RefObject } from "react"
import { motion, useInView, useScroll, useTransform } from "motion/react"

import { faqPart } from "@/content"
import { EnterG, Rise, Stage, Words, pivot, useClick, useEnv, useScope } from "@/lib/motion"
import { Layer, at, half, quarter, t, u, uc } from "@/lib/shapes"
import { C, CHOREO, MOTION } from "@/styles/tokens"

/** the entrance of the questions, ms after the part comes into view: styles/tokens.ts CHOREO.questions */
const T = CHOREO.questions.t

/** the cup's steam: quarters stacked alternately left and right; each time a question opens they flip sides, one after another */
function Steam({
  quarters,
  axis,
  flips,
  rise,
}: {
  quarters: { d: string; cy: number }[]
  axis: number
  flips: number
  rise?: { stage: RefObject<HTMLDivElement | null>; px: number }
}) {
  const click = useClick()
  return (
    <>
      {quarters.map((q, i) => (
        <EnterG
          key={i}
          from={{ rotate: i % 2 ? 90 : -90, scale: 0.4 }}
          delay={T.steam + i * MOTION.stepMs}
        >
          <SteamRise stage={rise?.stage} px={i === quarters.length - 1 ? (rise?.px ?? 0) : 0}>
            <motion.g
              initial={false}
              animate={{ scaleX: flips % 2 ? -1 : 1 }}
              transition={{ ...click, delay: (i * MOTION.stepMs) / 1000 }}
              style={pivot(axis, q.cy)}
            >
              <path d={q.d} fill={C.ink} />
            </motion.g>
          </SteamRise>
        </EnterG>
      ))}
    </>
  )
}

/** the top steam quarter rises into the light of part 4 as the page scrolls past the cut */
function SteamRise({
  stage,
  px,
  children,
}: {
  stage?: RefObject<HTMLDivElement | null>
  px: number
  children: React.ReactNode
}) {
  const { reduced } = useEnv()
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "start start"] })
  const y = useTransform(scrollYProgress, (v) => (reduced || !px ? 0 : (0.5 - v) * 2 * px))
  return <motion.g style={{ y }}>{children}</motion.g>
}

/** the table line under the cup draws on toward the right as you scroll toward the closing */
function TableLine({
  x,
  y,
  w,
  h,
  stage,
}: {
  x: number
  y: number
  w: number
  h: number
  stage: RefObject<HTMLDivElement | null>
}) {
  const { reduced } = useEnv()
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start 0.8", "end end"] })
  const scaleX = useTransform(scrollYProgress, (v) =>
    reduced ? 1 : 0.5 + 0.5 * Math.min(1, Math.max(0, v)),
  )
  return (
    <motion.g style={{ scaleX, originX: 0 }}>
      <rect x={x} y={y} width={w} height={h} fill={C.ink} />
    </motion.g>
  )
}

/* Part 5. Protagonist object: one giant light cup on a table line, the questions beside it.
 * A question's half closes into a full light circle when it opens. */

export function Questions() {
  const [open, setOpen] = useState(0)
  /* every change of the open question flips the steam once */
  const [flips, setFlips] = useState(0)
  const choose = (i: number) => {
    setOpen(i)
    setFlips((f) => f + 1)
  }
  const dk = useRef<HTMLDivElement>(null)
  const mb = useRef<HTMLDivElement>(null)
  return (
    <section id="questions" className="part" data-ground="light" aria-labelledby="questions-title">
      <Stage
        className="dk"
        stageRef={dk}
        style={{ position: "relative", minHeight: u(900), background: C.accent }}
      >
        <Layer w={1440} h={900} z={7}>
          {/* steam: the quarters stack up; the top one rises into the light of part 4 */}
          <Steam
            axis={1210}
            flips={flips}
            quarters={[
              { d: quarter(1150, 436, 120, 1, -1), cy: 376 },
              { d: quarter(1270, 316, 120, -1, -1), cy: 256 },
              { d: quarter(1150, 196, 120, 1, -1), cy: 136 },
            ]}
          />
        </Layer>
        <Layer w={1440} h={900} z={2}>
          <Cup bowlX={830} flatY={440} w={560} />
          <TableLine x={760} y={720} w={680} h={20} stage={dk} />
        </Layer>
        {/* compact desktop: the order capsule above wraps to two rows, so the title and the list start lower */}
        <h2
          id="questions-title"
          className="disp"
          style={{
            position: "absolute",
            left: u(56),
            top: uc(120, 230),
            fontSize: t(60),
            lineHeight: 1.08,
            color: C.ink,
            zIndex: 3,
          }}
        >
          <Words lines={faqPart.headline} delay={T.title} />
        </h2>
        <div
          style={{
            position: "relative",
            zIndex: 3,
            padding: `${uc(300, 410)} 0 ${u(70)} ${u(56)}`,
            width: u(800),
          }}
        >
          <List
            open={open}
            setOpen={choose}
            qSize={22}
            aSize={18}
            mark={40}
            rowGap={34}
            answerW={560}
            curve={[0, 28, 48, 60, 64, 60]}
          />
        </div>
      </Stage>
      <Stage className="mb" stageRef={mb} style={{ position: "relative", background: C.accent }}>
        <Layer w={375} h={600} z={7}>
          <Steam
            axis={294}
            flips={flips}
            quarters={[
              { d: quarter(262, 250, 64, 1, -1), cy: 218 },
              { d: quarter(326, 186, 64, -1, -1), cy: 154 },
              { d: quarter(262, 122, 64, 1, -1), cy: 90 },
            ]}
          />
        </Layer>
        <Layer w={375} h={600} z={2}>
          <Cup bowlX={135} flatY={262} w={300} handleLeft />
          <TableLine x={80} y={412} w={295} h={14} stage={mb} />
        </Layer>
        <h2
          className="disp"
          style={at(16, 470, undefined, undefined, {
            fontSize: t(30),
            lineHeight: 1.08,
            color: C.ink,
            zIndex: 3,
          })}
        >
          <Words lines={faqPart.headlinePhone} delay={T.title} self />
        </h2>
        <div style={{ position: "relative", zIndex: 3, padding: `${u(600)} ${u(16)} ${u(60)}` }}>
          <List
            open={open}
            setOpen={choose}
            qSize={18}
            aSize={16}
            mark={32}
            rowGap={22}
            answerW={343}
            self
          />
        </div>
      </Stage>
    </section>
  )
}

function Cup({
  bowlX,
  flatY,
  w,
  handleLeft = false,
}: {
  bowlX: number
  flatY: number
  w: number
  handleLeft?: boolean
}) {
  const id = useId()
  const r = w / 2
  const cx = bowlX + r
  const ring = w * 0.2
  const hx = handleLeft ? bowlX + 8 : bowlX + w + 12
  const hy = flatY + r * 0.42
  const tr = r - w * 0.07
  return (
    <g>
      <EnterG
        from={{ x: handleLeft ? -w * 0.5 : w * 0.5, rotate: handleLeft ? -180 : 180 }}
        delay={T.handle}
      >
        <circle
          cx={hx}
          cy={hy}
          r={ring - w * 0.042}
          fill="none"
          stroke={C.light}
          strokeWidth={w * 0.083}
        />
      </EnterG>
      <EnterG from={{ rotate: -16, y: 30 }} delay={T.bowl} style={pivot(cx, flatY + r)}>
        <path d={half(bowlX, flatY, w, "up")} fill={C.light} />
        <rect
          x={bowlX + w * 0.058}
          y={flatY}
          width={w - w * 0.117}
          height={w * 0.05}
          fill={C.ink}
        />
        <path
          id={id}
          d={`M${cx - tr} ${flatY + 6}A${tr} ${tr} 0 0 0 ${cx + tr} ${flatY + 6}`}
          fill="none"
        />
        <text
          style={{ fontFamily: "var(--font-text)" }}
          fontWeight={600}
          fontSize={w * 0.027}
          letterSpacing={1.4}
          fill={C.ink}
        >
          <textPath href={`#${id}`} startOffset="22%">
            {faqPart.bowl}
          </textPath>
        </text>
      </EnterG>
    </g>
  )
}

function List({
  open,
  setOpen,
  qSize,
  aSize,
  mark,
  rowGap,
  answerW,
  curve,
  self = false,
}: {
  open: number
  setOpen: (i: number) => void
  qSize: number
  aSize: number
  mark: number
  rowGap: number
  answerW: number
  /** desktop only: rows step along the curve of the cup beside them */
  curve?: readonly number[]
  /** each row enters on its own view (the phone list is taller than a screen) */
  self?: boolean
}) {
  const base = useId()
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: u(rowGap),
      }}
    >
      {faqPart.items.map((item, i) => {
        const isOpen = open === i
        const aid = `${base}-a${i}`
        return (
          <Row key={item.q} i={i} self={self} style={{ marginLeft: u(curve?.[i] ?? 0) }}>
            <h3 style={{ margin: 0 }}>
              <button
                type="button"
                className="bare qrow hit"
                aria-expanded={isOpen}
                aria-controls={aid}
                onClick={() => {
                  setOpen(isOpen ? -1 : i)
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: u(20),
                  minHeight: u(48),
                  color: C.ink,
                }}
              >
                {/* a half; open, its other half slides in and closes the circle, which turns light */}
                <svg
                  className={`qmark ${isOpen ? "" : "qmark--shut"}`}
                  viewBox="0 0 40 40"
                  aria-hidden="true"
                  style={{ width: u(mark), height: u(mark), flex: "none", overflow: "visible" }}
                >
                  <path d={half(20, 0, 40, "right")} style={{ fill: isOpen ? C.light : C.ink }} />
                  <path
                    d={half(20, 0, 40, "left")}
                    style={{
                      fill: C.light,
                      opacity: isOpen ? 1 : 0,
                      transform: isOpen ? "none" : "translateX(var(--qmark-slide))",
                    }}
                  />
                </svg>
                <span
                  className="disp"
                  style={{ fontSize: t(qSize), whiteSpace: "normal", lineHeight: 1.15 }}
                >
                  {item.q}
                </span>
              </button>
            </h3>
            <div id={aid} hidden={!isOpen}>
              <p
                className="txt"
                style={{
                  marginTop: u(8),
                  marginLeft: u(mark + 20),
                  maxWidth: u(answerW),
                  fontSize: t(aSize),
                  lineHeight: 1.45,
                  color: C.ink,
                }}
              >
                <Rise on={isOpen} delay={2 * MOTION.stepMs}>
                  {item.a}
                </Rise>
              </p>
            </div>
          </Row>
        )
      })}
    </ul>
  )
}

/** a question row: it comes up in a short cascade, and slides (by transform) when a row above opens or closes */
function Row({
  i,
  self,
  style,
  children,
}: {
  i: number
  self: boolean
  style: React.CSSProperties
  children: React.ReactNode
}) {
  const ref = useRef<HTMLLIElement>(null)
  const scope = useScope()
  const { reduced, ready } = useEnv()
  const own = useInView(ref, { once: true, margin: MOTION.enterMargin })
  const shown = self ? ready && (own || reduced) : scope
  const click = useClick()
  const enter = reduced
    ? { duration: MOTION.reducedMs / 1000 }
    : {
        ...MOTION.click,
        delay: (T.rows + i * MOTION.stepMs) / 1000,
        opacity: { duration: MOTION.appearMs / 1000, delay: (T.rows + i * MOTION.stepMs) / 1000 },
      }
  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ y: reduced ? 0 : MOTION.riseFrom, opacity: 0 }}
      animate={shown ? { y: 0, opacity: 1 } : { y: reduced ? 0 : MOTION.riseFrom, opacity: 0 }}
      transition={{ ...enter, layout: click }}
      style={style}
    >
      {children}
    </motion.li>
  )
}
