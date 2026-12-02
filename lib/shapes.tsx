/*
 * The four marks of Oblo (circle, half, quarter, bean) and the objects built from them.
 * Everything is a flat SVG path; the only depth is the hard drop (a copy moved DROP px down).
 */
import { useId, type CSSProperties, type ReactNode } from "react"
import { motion } from "motion/react"

import type { Shape } from "@/content"
import { useEnv } from "@/lib/motion"
import { BEAN, C, DROP, MOTION, SHEEN } from "@/styles/tokens"

/** a length in design pixels (1440 frame on desktop, 375 on the phone) */
export const u = (n: number) => `calc(var(--u) * ${n})`

/** a font size in design pixels that never renders below TEXT_MIN (--t-min) unless it was designed smaller */
export const t = (n: number) => `max(calc(var(--u) * ${n}), min(${n}px, var(--t-min)))`

/** a length that is `d` design px, and `c` design px on compact desktop (768 to 1279, --cmp = 1) */
export const uc = (d: number, c: number) =>
  d === c ? u(d) : `calc(var(--u) * (${d} + var(--cmp) * ${c - d}))`

/** a length that is `d` design px, and `m` design px where the nav is the menu circle (768 to 1023, --mnu = 1) */
export const um = (d: number, m: number) =>
  d === m ? u(d) : `calc(var(--u) * (${d} + var(--mnu) * ${m - d}))`

/** absolute placement in design pixels */
export function at(
  x: number,
  y: number,
  w?: number,
  h?: number,
  extra?: CSSProperties,
): CSSProperties {
  return {
    position: "absolute",
    left: u(x),
    top: u(y),
    ...(w === undefined ? {} : { width: u(w) }),
    ...(h === undefined ? {} : { height: u(h) }),
    ...extra,
  }
}

export type Flat = "down" | "up" | "left" | "right"

/** half circle of width w whose flat side starts at (x, y) */
export function half(x: number, y: number, w: number, flat: Flat = "down") {
  const r = w / 2
  if (flat === "down") return `M${x} ${y}A${r} ${r} 0 0 1 ${x + w} ${y}Z`
  if (flat === "up") return `M${x} ${y}A${r} ${r} 0 0 0 ${x + w} ${y}Z`
  if (flat === "left") return `M${x} ${y}A${r} ${r} 0 0 1 ${x} ${y + w}Z`
  return `M${x} ${y}A${r} ${r} 0 0 0 ${x} ${y + w}Z`
}

/** quarter circle with its right angle at (cx, cy), radius r, opening toward (sx, sy) */
export function quarter(cx: number, cy: number, r: number, sx: 1 | -1, sy: 1 | -1) {
  return `M${cx} ${cy}L${cx + sx * r} ${cy}A${r} ${r} 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + sy * r}Z`
}

/** arch: a half circle on top of straight sides, box x, y, w, h */
export function arch(x: number, y: number, w: number, h: number) {
  const r = w / 2
  return `M${x} ${y + h}L${x} ${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}L${x + w} ${y + h}Z`
}

export function circ(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`
}

/** y of the top of a circle (cx, cy, r) at x: the crest line of a hill */
export function crest(x: number, cx: number, cy: number, r: number) {
  return cy - Math.sqrt(Math.max(0, r * r - (x - cx) ** 2))
}

/** a shape standing on a table: its drop, then itself */
export function Block({
  d,
  fill,
  dy = DROP,
  drop = C.drop,
}: {
  d: string
  fill: string
  dy?: number
  drop?: string
}) {
  return (
    <>
      <path d={d} fill={drop} transform={`translate(0 ${dy})`} />
      <path d={d} fill={fill} />
    </>
  )
}

/** the bean: two halves facing, slid along their flat side; the one shape allowed at 45 degrees */
export function Bean({
  cx,
  cy,
  size,
  fill,
  rot = 45,
  drop = true,
}: {
  cx: number
  cy: number
  size: number
  fill: string
  rot?: number
  drop?: boolean
}) {
  const m = size / 1.14
  const g = BEAN.gap / 2
  const s = (m * BEAN.slide) / 2
  const d = half(-m / 2 - s, -g, m, "down") + half(-m / 2 + s, g, m, "up")
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {drop ? (
        <path
          d={d}
          fill={C.drop}
          transform={`rotate(${-rot}) translate(0 ${(DROP * size) / 150}) rotate(${rot})`}
        />
      ) : null}
      <path d={d} fill={fill} />
    </g>
  )
}

/** one of the four marks inside an s by s box */
export function Mini({
  kind,
  x,
  y,
  s,
  fill,
  stroke,
}: {
  kind: Shape
  x: number
  y: number
  s: number
  fill: string
  stroke?: string
}) {
  const paint = {
    fill,
    stroke,
    strokeWidth: stroke ? s / 16 : undefined,
    strokeLinejoin: "round" as const,
  }
  if (kind === "circle") return <path d={circ(x + s / 2, y + s / 2, s / 2)} {...paint} />
  if (kind === "half") return <path d={half(x, y + s * 0.75, s, "down")} {...paint} />
  if (kind === "quarter") return <path d={quarter(x, y + s, s, 1, -1)} {...paint} />
  return <path d={arch(x + s * 0.1, y, s * 0.8, s)} {...paint} />
}

/** a mark as a standalone inline svg (nav blocks, grind blocks, footer) */
export function MarkIcon({
  kind,
  fill,
  stroke,
  size,
  style,
}: {
  kind: Shape
  fill: string
  stroke?: string
  size: number | string
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: "block", overflow: "visible", ...style }}
    >
      <Mini kind={kind} x={0} y={0} s={40} fill={fill} stroke={stroke} />
    </svg>
  )
}

/** text that runs along a circle, starting at `from` degrees (0 = 3 o'clock, clockwise) for `span` degrees */
export function RimText({
  cx,
  cy,
  r,
  from,
  span,
  text,
  size,
  fill,
  spacing = 1.5,
  weight = 600,
}: {
  cx: number
  cy: number
  r: number
  from: number
  span: number
  text: string
  size: number
  fill: string
  spacing?: number
  weight?: number
}) {
  const id = useId()
  const a0 = (from * Math.PI) / 180
  const a1 = ((from + span) * Math.PI) / 180
  const p = (a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`
  const large = span > 180 ? 1 : 0
  return (
    <>
      <path id={id} d={`M${p(a0)}A${r} ${r} 0 ${large} 1 ${p(a1)}`} fill="none" />
      <text
        style={{ fontFamily: "var(--font-text)" }}
        fontWeight={weight}
        fontSize={size}
        letterSpacing={spacing}
        fill={fill}
        aria-hidden="true"
      >
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
    </>
  )
}

const packColour = { pack1: C.pack1, light: C.light, pack2: C.pack2, pack3: C.pack3 } as const

/** the pack: a lacquered arch 300 by 440 in the coffee's colour, label circle with a ring of text, totem of notes */
export function Pack({
  x,
  base,
  w,
  colour,
  name,
  ring,
  totem,
  notes,
  drop = true,
  plain = false,
  lift = false,
  turn = 0,
  dropY,
}: {
  x: number
  base: number
  w: number
  colour: keyof typeof packColour
  name: string
  ring: string
  totem: readonly Shape[]
  notes: readonly string[]
  drop?: boolean
  /** no text (the cart's tiny pack) */
  plain?: boolean
  /** picked up: the pack rises off its drop, which stays on the table */
  lift?: boolean
  /** the label's turn in degrees (a quarter on hover or tap) */
  turn?: number
  /** the drop offset in the pack's own units, when an outer group scales the pack */
  dropY?: number
}) {
  const id = useId()
  const { reduced } = useEnv()
  const tr = reduced ? { duration: 0 } : MOTION.click
  const k = w / 300
  const y = base - 440 * k
  const body = arch(0, 0, 300, 440)
  const rr = 62
  const fill = packColour[colour]
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {drop ? (
        <path d={body} fill={C.drop} transform={`translate(0 ${dropY ?? DROP / k})`} />
      ) : null}
      <motion.g initial={false} animate={{ y: lift ? -MOTION.lift / k : 0 }} transition={tr}>
        <path d={body} fill={fill} />
        <path
          d="M38 150A112 112 0 0 1 120 44"
          fill="none"
          stroke={C.shine}
          strokeOpacity={SHEEN.shine}
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path d="M282 170L282 425" stroke={C.shade} strokeOpacity={SHEEN.shade} strokeWidth={10} />
        <rect x={100} y={-6} width={100} height={25} fill={C.ink} />
        <path d={circ(150, 252, 80)} fill={C.drop} opacity={0.35} />
        <motion.g initial={false} animate={{ rotate: turn }} transition={tr}>
          <path d={circ(150, 242, 80)} fill={C.ink} />
          {plain ? null : (
            <>
              <path
                id={id}
                d={`M${150 - rr} 242A${rr} ${rr} 0 1 1 ${150 + rr} 242A${rr} ${rr} 0 1 1 ${150 - rr} 242`}
                fill="none"
              />
              <text
                style={{ fontFamily: "var(--font-text)" }}
                fontWeight={600}
                fontSize={12.5}
                fill={C.light}
                letterSpacing={1.2}
                aria-hidden="true"
              >
                <textPath href={`#${id}`} textLength={2 * Math.PI * rr - 8} lengthAdjust="spacing">
                  {`${name} · ${ring} · ${name} · ${ring} ·`}
                </textPath>
              </text>
              <text
                x={150}
                y={252}
                textAnchor="middle"
                style={{ fontFamily: "var(--font-display)" }}
                fontWeight={800}
                fontSize={27}
                fill={C.light}
                letterSpacing={-0.5}
                aria-hidden="true"
              >
                {name}.
              </text>
            </>
          )}
        </motion.g>
        {plain ? null : (
          <>
            {totem.map((t, i) => (
              <Mini key={i} kind={t} x={80 + i * 60} y={336} s={40} fill={C.ink} />
            ))}
            {notes.map((n, i) => (
              <text
                key={n}
                x={100 + i * 60}
                y={402}
                textAnchor="middle"
                style={{ fontFamily: "var(--font-text)" }}
                fontWeight={600}
                fontSize={11}
                fill={C.ink}
                aria-hidden="true"
              >
                {n}
              </text>
            ))}
          </>
        )}
      </motion.g>
    </g>
  )
}

/** an svg layer drawn in design pixels that fills its stage */
export function Layer({
  w,
  h,
  z,
  children,
  clip = false,
  style,
}: {
  w: number
  h: number
  z?: number
  children: ReactNode
  clip?: boolean
  style?: CSSProperties
}) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: u(w),
        height: u(h),
        overflow: clip ? "hidden" : "visible",
        zIndex: z,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </svg>
  )
}
