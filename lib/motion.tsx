"use client"

/*
 * OBLO motion: wooden blocks on a table. Things roll a quarter or half turn into place, halves
 * close into circles, everything settles with the one "click" spring from styles/tokens.ts.
 * Entrances run once. Reduced motion: every end state, reached by a short opacity change.
 */
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react"
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  type MotionStyle,
  type MotionValue,
  type Transition,
} from "motion/react"

import { BEAN, C, DROP, MEDIA, MOTION } from "@/styles/tokens"
import { half } from "@/lib/shapes"

/* ------------------------------------------------------------------ environment */

interface Env {
  /** false on the server and during hydration: everything waits in its "before" pose */
  ready: boolean
  reduced: boolean
  /** a mouse or trackpad: cursor-follow pieces only run then */
  fine: boolean
  /** 768 to 1279: the desktop poster with roomier text boxes */
  compact: boolean
  /** 768 to 1023: the nav shows the menu circle */
  menu: boolean
}

const START: Env = { ready: false, reduced: false, fine: false, compact: false, menu: false }
const EnvCtx = createContext<Env>(START)

export function MotionEnv({ children }: { children: ReactNode }) {
  const [env, setEnv] = useState<Env>(START)
  useEffect(() => {
    const qs = {
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)"),
      fine: window.matchMedia("(hover: hover) and (pointer: fine)"),
      compact: window.matchMedia(MEDIA.compact),
      menu: window.matchMedia(MEDIA.menu),
    }
    const read = () => {
      setEnv({
        ready: true,
        reduced: qs.reduced.matches,
        fine: qs.fine.matches,
        compact: qs.compact.matches,
        menu: qs.menu.matches,
      })
    }
    read()
    const all = Object.values(qs)
    all.forEach((q) => {
      q.addEventListener("change", read)
    })
    return () => {
      all.forEach((q) => {
        q.removeEventListener("change", read)
      })
    }
  }, [])
  return <EnvCtx value={env}>{children}</EnvCtx>
}

export const useEnv = () => useContext(EnvCtx)

/** a spring or the instant jump of reduced motion */
export function useClick(): Transition {
  const { reduced } = useEnv()
  return reduced ? { duration: 0 } : MOTION.click
}

/* ------------------------------------------------------------------ entrance scopes */

const ScopeCtx = createContext<boolean>(false)

/** true once the element has come into view (or at once with `now`), after hydration.
 *  Reduced motion: everything is in its end state at once, wherever it is on the page. */
function useShown(ref: RefObject<Element | null>, now = false, edge = false) {
  const inView = useInView(ref, { once: true, margin: edge ? "0px" : MOTION.enterMargin })
  const { ready, reduced } = useEnv()
  return ready && (now || reduced || inView)
}

/** a frame whose children enter together when it comes into view */
export function Stage({
  children,
  className,
  style,
  now = false,
  stageRef,
  edge = false,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  /** enter on load (the hero) instead of on view */
  now?: boolean
  /** the frame element, for cursor and scroll hooks */
  stageRef?: RefObject<HTMLDivElement | null>
  /** at the very end of the page: enter as soon as any of it shows */
  edge?: boolean
}) {
  const own = useRef<HTMLDivElement>(null)
  const ref = stageRef ?? own
  const shown = useShown(ref, now, edge)
  return (
    <div ref={ref} className={className} style={style}>
      <ScopeCtx value={shown}>{children}</ScopeCtx>
    </div>
  )
}

export const useScope = () => useContext(ScopeCtx)

/** the scope's trigger, or the element's own view trigger when `self` */
function useTrigger(ref: RefObject<Element | null>, self: boolean) {
  const scope = useScope()
  const own = useShown(ref)
  return self ? own : scope
}

/* ------------------------------------------------------------------ Enter: one object arriving */

export interface From {
  x?: number | string
  y?: number | string
  rotate?: number
  scale?: number
  scaleX?: number
  scaleY?: number
}

type Kind = "click" | "rise" | "sun"

const REST = { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 } as const

function poses(from: From, kind: Kind, delayMs: number, reduced: boolean, fade: boolean) {
  const rest: Record<string, number> = {}
  for (const k of Object.keys(from) as (keyof From)[]) rest[k] = REST[k]
  const delay = delayMs / 1000
  if (reduced) {
    return {
      hidden: { ...rest, opacity: 0 },
      show: { ...rest, opacity: 1 },
      transition: { duration: 0, opacity: { duration: MOTION.reducedMs / 1000 } } as Transition,
    }
  }
  const appear = { duration: MOTION.appearMs / 1000, delay, ease: "linear" as const }
  const base: Transition =
    kind === "click"
      ? { ...MOTION.click, delay }
      : {
          duration: (kind === "sun" ? MOTION.sunMs : MOTION.riseMs) / 1000,
          ease: MOTION.rise,
          delay,
        }
  return {
    hidden: { ...from, opacity: fade ? 0 : 1 },
    show: { ...rest, opacity: 1 },
    transition: { ...base, opacity: fade ? appear : { duration: 0 } } as Transition,
  }
}

interface EnterProps {
  from: From
  /** ms after the trigger */
  delay?: number
  kind?: Kind
  /** small objects that no mask hides appear during the first part of their move */
  fade?: boolean
  /** use its own view trigger instead of the stage's */
  self?: boolean
  /** an explicit trigger (overrides the stage) */
  on?: boolean
  style?: MotionStyle
  className?: string
  children?: ReactNode
}

/** turn an svg group about a point of the drawing (design px), not about its own box */
export const pivot = (x: number, y: number): MotionStyle => ({
  transformBox: "view-box",
  originX: `${x}px`,
  originY: `${y}px`,
})

/** an svg group that enters once; turn it about a point with `pivot()` in its style when needed */
export function EnterG({
  from,
  delay = 0,
  kind = "click",
  fade = true,
  self = false,
  on,
  style,
  className,
  children,
}: EnterProps) {
  const ref = useRef<SVGGElement>(null)
  const trig = useTrigger(ref, self)
  const shown = on ?? trig
  const { reduced } = useEnv()
  const p = poses(from, kind, delay, reduced, fade)
  return (
    <motion.g
      ref={ref}
      className={className}
      style={style}
      initial={p.hidden}
      animate={shown ? p.show : p.hidden}
      transition={p.transition}
    >
      {children}
    </motion.g>
  )
}

const BOX = { div: motion.div, span: motion.span, li: motion.li, i: motion.i } as const

/** an html box that enters once */
export function EnterBox({
  as = "div",
  from,
  delay = 0,
  kind = "click",
  fade = true,
  self = false,
  on,
  style,
  className,
  children,
}: EnterProps & { as?: keyof typeof BOX }) {
  const ref = useRef<HTMLDivElement>(null)
  const trig = useTrigger(ref, self)
  const shown = on ?? trig
  const { reduced } = useEnv()
  const p = poses(from, kind, delay, reduced, fade)
  const Tag = BOX[as] as typeof motion.div
  return (
    <Tag
      ref={ref}
      className={className}
      style={style}
      initial={p.hidden}
      animate={shown ? p.show : p.hidden}
      transition={p.transition}
    >
      {children}
    </Tag>
  )
}

/* ------------------------------------------------------------------ type rising behind a mask */

/** the mask: a clip with room for ascents and descents; a clip-path changes nothing in the layout */
const maskBlock: CSSProperties = {
  display: "block",
  clipPath: "inset(-0.2em -0.15em -0.3em -0.15em)",
}
const maskInline: CSSProperties = {
  display: "inline-block",
  clipPath: "inset(-0.2em -0.12em -0.3em -0.12em)",
}

/** a paragraph (or any block of text) rising from behind its own lower edge */
export function Rise({
  children,
  delay = 0,
  self = false,
  on,
}: {
  children: ReactNode
  delay?: number
  self?: boolean
  on?: boolean
}) {
  /* its own trigger watches the mask, not the text: the text starts below the mask's clip, where
     an IntersectionObserver never sees it */
  const mask = useRef<HTMLSpanElement>(null)
  const own = useShown(mask)
  const scope = useScope()
  return (
    <span ref={mask} style={maskBlock}>
      <EnterBox
        as="span"
        from={{ y: "135%" }}
        kind="rise"
        fade={false}
        delay={delay}
        on={on ?? (self ? own : scope)}
        style={{ display: "block" }}
      >
        {children}
      </EnterBox>
    </span>
  )
}

/** a headline whose words come up one by one, step 70 ms; lines are blocks, layout unchanged */
export function Words({
  lines,
  delay = 0,
  self = false,
  on,
  keepLast = true,
  after,
}: {
  lines: readonly string[]
  delay?: number
  self?: boolean
  on?: boolean
  /** the space at the end of a line (phone headlines rely on it for copy-paste) */
  keepLast?: boolean
  /** something that sits at the end of the last line (a marker, a full stop) */
  after?: ReactNode
}) {
  let n = 0
  /* its own trigger watches the first line (the words start below their masks, out of an observer's sight) */
  const first = useRef<HTMLSpanElement>(null)
  const own = useShown(first)
  const scope = useScope()
  const trig = on ?? (self ? own : scope)
  return (
    <>
      {lines.map((line, li) => {
        const words = line.split(" ").filter(Boolean)
        return (
          <span
            key={`${li}${line}`}
            ref={li === 0 ? first : undefined}
            style={{ display: "block" }}
          >
            {words.map((w, wi) => {
              const i = n++
              return (
                <span key={`${wi}${w}`}>
                  <span style={maskInline}>
                    <EnterBox
                      as="span"
                      from={{ y: "140%" }}
                      kind="rise"
                      fade={false}
                      delay={delay + i * MOTION.stepMs}
                      on={trig}
                      style={{ display: "inline-block" }}
                    >
                      {w}
                    </EnterBox>
                  </span>
                  {wi < words.length - 1 || (keepLast && li < lines.length - 1) ? " " : ""}
                </span>
              )
            })}
            {li === lines.length - 1 ? after : null}
          </span>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ the bean closing */

/** the bean drawn as two halves that slide together (28 px gap down to 8) once */
export function BeanClose({
  cx,
  cy,
  size,
  fill,
  rot = 45,
  drop = true,
  delay = 0,
  on,
  ring,
}: {
  cx: number
  cy: number
  size: number
  fill: string
  /** a rim in the opposite colour, so the bean never melts into a shape of its own colour */
  ring?: string
  rot?: number
  drop?: boolean
  delay?: number
  on?: boolean
}) {
  const scope = useScope()
  const shown = on ?? scope
  const { reduced } = useEnv()
  const m = size / 1.14
  const g = BEAN.gap / 2
  const s = (m * BEAN.slide) / 2
  /* the gap closes from 28 px to 8 on the 120 px module; drawn at 2.2 times that travel so it reads at logo size */
  const open = ((28 - BEAN.gap) / 2) * (size / 120) * 2.2
  const halves = [half(-m / 2 - s, -g, m, "down"), half(-m / 2 + s, g, m, "up")]
  const t: Transition = reduced
    ? { duration: 0, opacity: { duration: MOTION.reducedMs / 1000 } }
    : {
        ...MOTION.click,
        delay: delay / 1000,
        opacity: { duration: MOTION.appearMs / 1000, delay: delay / 1000 },
      }
  /* both drops first, then both halves: a drop never lands on the other half (no light slivers in the gap) */
  const layer = (kind: "drop" | "fill") =>
    halves.map((d, i) => {
      const dir = i === 0 ? -1 : 1
      return (
        <motion.g
          key={`${kind}${i}`}
          initial={{ y: dir * open, opacity: 0 }}
          animate={shown ? { y: 0, opacity: 1 } : { y: dir * open, opacity: 0 }}
          transition={t}
        >
          {kind === "drop" ? (
            <path
              d={d}
              fill={C.drop}
              transform={`rotate(${-rot}) translate(0 ${(DROP * size) / 150}) rotate(${rot})`}
            />
          ) : (
            <path
              d={d}
              fill={fill}
              stroke={ring}
              strokeWidth={ring ? Math.max(3, size * 0.07) : undefined}
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{
                transition: `fill ${MOTION.quarterMs}ms linear, stroke ${MOTION.quarterMs}ms linear`,
              }}
            />
          )}
        </motion.g>
      )
    })
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {drop ? layer("drop") : null}
      {/* the floor of the slit: what lies under the bean (the rim's words) never shows through it */}
      {drop ? (
        <motion.rect
          x={-m / 2 + s}
          y={-g - 0.5}
          width={m - 2 * s}
          height={2 * g + 1}
          fill={C.drop}
          initial={{ opacity: 0 }}
          animate={{ opacity: shown ? 1 : 0 }}
          transition={t}
        />
      ) : null}
      {layer("fill")}
    </g>
  )
}

/* ------------------------------------------------------------------ cursor and touch */

/**
 * the cursor's position over an element, -1..1 on each axis, through the follow spring.
 * Only with a fine pointer and full motion, only while the element is on screen.
 */
export function useCursor(ref: RefObject<Element | null>): {
  x: MotionValue<number>
  y: MotionValue<number>
} {
  const { fine, reduced } = useEnv()
  const visible = useInView(ref)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const x = useSpring(rx, MOTION.follow)
  const y = useSpring(ry, MOTION.follow)
  useEffect(() => {
    if (!fine || reduced || !visible) return
    const onMove = (e: PointerEvent) => {
      const el = ref.current
      if (!el || e.pointerType !== "mouse") return
      const r = el.getBoundingClientRect()
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      rx.set(clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2)))
      ry.set(clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2)))
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onMove)
    }
  }, [fine, reduced, visible, ref, rx, ry])
  return { x, y }
}

/** hover with the mouse, tap to toggle with a finger: one state for both */
export function useTouchHover() {
  const [on, setOn] = useState(false)
  const kind = useRef("mouse")
  const bind = {
    onPointerDown: (e: ReactPointerEvent) => {
      kind.current = e.pointerType
    },
    onPointerEnter: (e: ReactPointerEvent) => {
      if (e.pointerType === "mouse") setOn(true)
    },
    onPointerLeave: (e: ReactPointerEvent) => {
      if (e.pointerType === "mouse") setOn(false)
    },
    onClick: () => {
      if (kind.current !== "mouse") setOn((v) => !v)
      kind.current = "mouse"
    },
  }
  return { on, setOn, bind }
}

/** a value that goes from `from` to `to` with the click spring once `on` becomes true */
export function useSettle(on: boolean, from: number, to = 0, delay = 0) {
  const { reduced } = useEnv()
  const v = useMotionValue(from)
  useEffect(() => {
    if (!on) return
    const c = animate(v, to, reduced ? { duration: 0 } : { ...MOTION.click, delay: delay / 1000 })
    return () => {
      c.stop()
    }
  }, [on, reduced, to, delay, v])
  return v
}
