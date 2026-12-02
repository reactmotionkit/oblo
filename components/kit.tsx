"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react"
import { animate, motion, useMotionTemplate, useMotionValue } from "motion/react"

import { EnterBox, useEnv, useScope } from "@/lib/motion"
import { MOTION, rollDeg } from "@/styles/tokens"

import {
  coffees,
  coffeesPart,
  grinds,
  money,
  plans,
  plansPart,
  type CoffeeId,
  type GrindId,
  type PlanId,
} from "@/content"

/* ---------------------------------------------------------------------------------------------
 * The order: chosen coffee (or the wheel), plan and grind. Part 2 writes the coffee, part 4 the
 * plan and grind, and the order line in part 4 reads all three.
 * ------------------------------------------------------------------------------------------- */

interface Order {
  coffee: CoffeeId
  wheel: boolean
  plan: PlanId
  grind: GrindId
  setCoffee: (id: CoffeeId) => void
  setWheel: () => void
  setPlan: (id: PlanId) => void
  setGrind: (id: GrindId) => void
}

const OrderContext = createContext<Order | null>(null)

export function OrderProvider({ children }: { children: ReactNode }) {
  const [coffee, setCoffeeState] = useState<CoffeeId>("dawn")
  const [wheel, setWheelState] = useState(false)
  const [plan, setPlan] = useState<PlanId>("half")
  const [grind, setGrind] = useState<GrindId>("whole")
  const value = useMemo<Order>(
    () => ({
      coffee,
      wheel,
      plan,
      grind,
      setCoffee: (id) => {
        setCoffeeState(id)
        setWheelState(false)
      },
      setWheel: () => {
        setWheelState(true)
      },
      setPlan,
      setGrind,
    }),
    [coffee, wheel, plan, grind],
  )
  return <OrderContext value={value}>{children}</OrderContext>
}

export function useOrder() {
  const order = useContext(OrderContext)
  if (!order) throw new Error("useOrder outside OrderProvider")
  return order
}

export function coffeeOf(id: CoffeeId) {
  const c = coffees.find((x) => x.id === id)
  if (!c) throw new Error(`unknown coffee ${id}`)
  return c
}

export function planOf(id: PlanId) {
  const p = plans.find((x) => x.id === id)
  if (!p) throw new Error(`unknown plan ${id}`)
  return p
}

/** the order line, split so the changing words can be bold */
export function useOrderLine() {
  const { coffee, wheel, plan, grind } = useOrder()
  const p = planOf(plan)
  const g = grinds.find((x) => x.id === grind)
  return {
    first: wheel ? coffeesPart.wheelOrder : coffeeOf(coffee).name,
    rhythm: p.rhythm,
    grind: g?.order ?? "",
    price: money(p.price),
    tail: plansPart.orderTail,
  }
}

/** a radio group's arrow keys: move to the next or previous choice and choose it (tab stops on the chosen one).
 *  Radios carrying data-order follow it (the packs change places on the hill, their order does not). */
export function onRadioKeys(e: ReactKeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (!step) return
  const radios = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')].sort(
    (a, b) => Number(a.dataset.order ?? 0) - Number(b.dataset.order ?? 0),
  )
  const i = radios.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  e.preventDefault()
  const next = radios[(i + step + radios.length) % radios.length]
  next?.focus()
  next?.click()
}

/* ---------------------------------------------------------------------------------------------
 * The button: a light capsule with an ink circle. Link or button.
 * ------------------------------------------------------------------------------------------- */

export function Cap({
  label,
  href,
  onClick,
  type = "button",
  size = "md",
  full = false,
  className = "",
  style,
  delay = 0,
  on,
  capRef,
  away = false,
}: {
  label: string
  href?: string
  onClick?: () => void
  type?: "button" | "submit"
  size?: "md" | "lg"
  full?: boolean
  className?: string
  style?: CSSProperties
  /** entrance: ms after the stage's trigger; the circle rolls in, then the capsule grows out of it */
  delay?: number
  /** explicit entrance trigger (the fixed nav has no stage) */
  on?: boolean
  capRef?: RefObject<HTMLElement | null>
  /** roll back out and step aside (the fixed button, where the page has its own) */
  away?: boolean
}) {
  const scope = useScope()
  const shown = on ?? scope
  const { reduced } = useEnv()
  const k = useMotionValue(1)
  /* the capsule opens from the centre of its circle: nothing at k = 1, all of it (with room for the drop and the focus ring) at k = 0 */
  const half = size === "lg" ? 39 : 32
  const clipPath = useMotionTemplate`inset(-12px calc((100% - var(--u) * ${half} + 12px) * ${k} - 12px) -16px calc((var(--u) * ${half} + 12px) * ${k} - 12px) round 9999px)`
  /* it opens on its trigger; a button that yields (`away`) closes back into its circle, which rolls out */
  useEffect(() => {
    if (!shown) return
    const c = animate(
      k,
      away ? 1 : 0,
      reduced ? { duration: 0 } : { ...MOTION.click, delay: away ? 0 : delay / 1000 },
    )
    return () => {
      c.stop()
    }
  }, [shown, away, reduced, delay, k])
  /* the hover roll: measure once per hover so the ball travels to the far end and turns the true amount */
  const measure = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    const ball = el.querySelector("i")
    if (!ball) return
    const pad = ball.offsetLeft
    const run = el.offsetWidth - 2 * pad - ball.offsetWidth
    el.style.setProperty("--run", `${run}px`)
    el.style.setProperty("--spin", `${rollDeg(run, ball.offsetWidth)}deg`)
    const span = el.querySelector("span")
    if (span)
      el.style.setProperty(
        "--slide",
        `${-(span.offsetLeft - (el.offsetWidth - span.offsetLeft - span.offsetWidth))}px`,
      )
  }
  const cls = `cap ${size === "lg" ? "cap--lg" : ""} ${full ? "cap--full" : ""} ${className}`
  const inner = (
    <>
      <EnterBox
        as="i"
        from={{ x: -40, rotate: -rollDeg(40, 52) }}
        delay={away ? 0 : delay}
        on={shown && !away}
      >
        <b />
      </EnterBox>
      <span>{label}</span>
    </>
  )
  /* yielded, it is out of reach for pointer, keyboard and screen readers */
  const common = {
    className: cls,
    style: { ...style, clipPath },
    onPointerEnter: measure,
    inert: away || undefined,
  }
  if (href)
    return (
      <motion.a
        ref={capRef as RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        {...common}
      >
        {inner}
      </motion.a>
    )
  return (
    <motion.button
      ref={capRef as RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      {...common}
    >
      {inner}
    </motion.button>
  )
}
