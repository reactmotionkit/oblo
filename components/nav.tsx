"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react"

import { nav, site } from "@/content"
import { Cap } from "@/components/kit"
import { BeanClose, EnterBox, Rise, pivot, useEnv } from "@/lib/motion"
import { MarkIcon, at, t, u, um } from "@/lib/shapes"
import { C, CHOREO, FRAME, MOTION, rollDeg } from "@/styles/tokens"

/** the nav enters after the hero's giant circle has started rolling */
export const NAV_DELAY = CHOREO.navDelay
/** from the plans on, the order capsule and the closing button carry the wheel: the fixed one rolls away
 *  (it would otherwise sit over the €22 circle, the steam and the moon) */
const YIELD_TO = new Set(["plans", "questions", "closing"])
/** a 40 px block rolling a quarter turn travels a quarter of its circumference */
const BLOCK_ROLL = (Math.PI * 40) / 4

/** the bean that stays: ink on light grounds, light on dark ones (the section under it decides) */
function useGroundUnder(yDesign: number) {
  const [under, setUnder] = useState({ ground: "light", part: "top" })
  useEffect(() => {
    const read = () => {
      const unit = document.querySelector(".page")?.clientWidth ?? window.innerWidth
      const y =
        (yDesign * unit) / (window.innerWidth < FRAME.breakpoint ? FRAME.phone : FRAME.desktop)
      const parts = document.querySelectorAll<HTMLElement>("[data-ground]")
      let found = false
      parts.forEach((p) => {
        const r = p.getBoundingClientRect()
        if (!found && r.top <= y && r.bottom > y && p.offsetParent !== null) {
          const next = { ground: p.dataset.ground ?? "light", part: p.id }
          setUnder((o) => (o.ground === next.ground && o.part === next.part ? o : next))
          found = true
        }
      })
    }
    read()
    window.addEventListener("scroll", read, { passive: true })
    window.addEventListener("resize", read)
    return () => {
      window.removeEventListener("scroll", read)
      window.removeEventListener("resize", read)
    }
  }, [yDesign])
  return under
}

/** the nav's loose pieces inside the hero (they scroll away with it) */
export function NavDesktopInHero() {
  return (
    <>
      {/* compact desktop: the brand grows a little and steps right of the larger bean */}
      <span
        className="disp"
        style={{
          position: "absolute",
          left: um(118, 150),
          top: um(54, 64),
          fontSize: um(26, 36),
          lineHeight: 1,
          zIndex: 6,
        }}
        aria-hidden="true"
      >
        <Rise delay={NAV_DELAY + MOTION.stepMs}>{site.brand}</Rise>
      </span>
      <nav
        aria-label={nav.mainLabel}
        className="dk-wide"
        style={at(498, 40, undefined, undefined, { display: "flex", zIndex: 6 })}
      >
        {nav.links.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            className="txt blk"
            style={{
              width: u(96),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: u(6),
              fontWeight: 600,
              fontSize: t(14),
              textDecoration: "none",
              color: C.ink,
            }}
          >
            <EnterBox
              as="span"
              from={{ x: BLOCK_ROLL, rotate: 90 }}
              delay={NAV_DELAY + (i + 2) * MOTION.stepMs}
            >
              <MarkIcon kind={l.shape} fill={C.ink} size={u(40)} />
            </EnterBox>
            <Rise delay={NAV_DELAY + (i + 3) * MOTION.stepMs}>{l.label}</Rise>
          </a>
        ))}
      </nav>
    </>
  )
}

/** what stays on screen the whole way down: the bean and the button (desktop), the bean and the menu circle (phone) */
export function FixedNav() {
  const { ground, part } = useGroundUnder(70)
  const dark = ground === "dark"
  const menuButton = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)
  const [open, setOpen] = useState(false)
  const beanFill = dark ? C.light : C.ink
  const { ready, reduced, menu: menuRange } = useEnv()
  /* the menu circle inverts on light, and over the hero's light quarter where the desktop poster shows it (768 to 1023) */
  const ink = !open && (ground === "pale" || (menuRange && part === "top"))
  /* the wheel that stays: the button's dot makes one full turn from the top of the page to the bottom */
  const cap = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll()
  const turn = useTransform(scrollYProgress, (v) => (reduced ? 0 : v * 360))
  useMotionValueEvent(turn, "change", (v) => cap.current?.style.setProperty("--turn", `${v}deg`))
  /* past the hero the button folds onto its wheel; its natural width lets hover open it to the right size */
  useEffect(() => {
    const read = () => {
      const el = cap.current
      const span = el?.querySelector("span")
      if (!el || !span) return
      el.style.setProperty("--cap-w", `${span.offsetLeft + span.offsetWidth}px`)
    }
    read()
    void document.fonts.ready.then(read)
    window.addEventListener("resize", read)
    return () => {
      window.removeEventListener("resize", read)
    }
  }, [])
  useEffect(() => {
    /* the menu takes the focus when it opens and gives it back to the menu circle when it closes */
    if (open) menu.current?.querySelector("a")?.focus()
    else if (wasOpen.current) menuButton.current?.focus()
    wasOpen.current = open
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
    }
  }, [open])
  return (
    <>
      {/* desktop */}
      {/* on dark parts the focus ring turns light */}
      <div className={`dk ${dark ? "on-dark" : ""}`}>
        <a
          href="#top"
          aria-label={nav.topLabel(site.brand)}
          className="hit"
          style={{
            position: "fixed",
            left: u(56),
            top: um(44, 36),
            width: um(56, 84),
            height: um(60, 90),
            zIndex: 40,
            display: "block",
          }}
        >
          <svg
            viewBox="0 0 56 60"
            width="100%"
            height="100%"
            aria-hidden="true"
            style={{ overflow: "visible" }}
          >
            <BeanClose
              cx={26}
              cy={30}
              size={44}
              fill={beanFill}
              ring={dark ? C.ink : C.light}
              drop={false}
              on={ready}
              delay={NAV_DELAY}
            />
          </svg>
        </a>
        <Cap
          label={nav.cta}
          href={nav.ctaHref}
          className={`dk-wide cap--fold ${part !== "top" ? "is-folded" : ""} ${ground === "pale" ? "cap--ink" : ""}`}
          away={YIELD_TO.has(part)}
          style={{ position: "fixed", right: u(56), top: u(40), zIndex: 40 }}
          on={ready}
          delay={NAV_DELAY + 6 * MOTION.stepMs}
          capRef={cap}
        />
      </div>
      {/* phone */}
      <div className={`mb mb-nav ${dark ? "on-dark" : ""}`}>
        <button
          ref={menuButton}
          type="button"
          className="bare hit"
          aria-expanded={open}
          aria-controls="phone-menu"
          aria-label={open ? nav.menuClose : nav.menuOpen}
          onClick={() => {
            setOpen((o) => !o)
          }}
          style={{
            position: "fixed",
            right: u(16),
            top: um(22, 12),
            width: u(48),
            height: u(58),
            zIndex: 60,
          }}
        >
          <EnterBox
            as="span"
            from={{ x: 60, rotate: rollDeg(60, 48) }}
            on={ready}
            delay={NAV_DELAY}
            style={{ display: "block", width: "100%", height: "100%" }}
          >
            <svg
              viewBox="0 0 48 58"
              width="100%"
              height="100%"
              aria-hidden="true"
              style={{ display: "block" }}
            >
              <circle cx={24} cy={34} r={24} fill={C.drop} />
              <circle cx={24} cy={24} r={24} fill={ink ? C.ink : C.light} />
              <motion.g style={{ rotate: turn, ...pivot(24, 24) }}>
                <motion.circle
                  initial={false}
                  animate={{ cx: open ? 24 : 30, cy: open ? 24 : 18, r: open ? 12 : 8 }}
                  transition={reduced ? { duration: 0 } : MOTION.click}
                  fill={ink ? C.light : C.ink}
                />
              </motion.g>
            </svg>
          </EnterBox>
        </button>
        <AnimatePresence>
          {open ? (
            <motion.div
              key="menu"
              ref={menu}
              id="phone-menu"
              role="dialog"
              aria-modal="true"
              aria-label={nav.menuLabel}
              className="on-dark"
              /* the menu opens as a circle growing out of the menu circle, and closes back into it */
              initial={{ clipPath: `circle(0% at calc(100% - ${u(40)}) ${u(46)})` }}
              animate={{ clipPath: `circle(150% at calc(100% - ${u(40)}) ${u(46)})` }}
              exit={{ clipPath: `circle(0% at calc(100% - ${u(40)}) ${u(46)})` }}
              transition={
                reduced ? { duration: 0 } : { duration: MOTION.halfMs / 1000, ease: MOTION.rise }
              }
              style={{
                position: "fixed",
                inset: 0,
                background: C.ink,
                zIndex: 55,
                padding: `${u(120)} ${u(16)} ${u(40)}`,
              }}
            >
              <nav
                aria-label={nav.mainLabel}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  rowGap: u(36),
                  justifyItems: "center",
                }}
              >
                {nav.links.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => {
                      setOpen(false)
                    }}
                    className="txt blk"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: u(12),
                      color: C.light,
                      fontWeight: 600,
                      fontSize: t(17),
                      textDecoration: "none",
                    }}
                  >
                    <EnterBox
                      as="span"
                      from={{ x: 94, rotate: 90 }}
                      on
                      delay={(i + 2) * MOTION.stepMs}
                    >
                      <MarkIcon kind={l.shape} fill={C.light} size={u(120)} />
                    </EnterBox>
                    <Rise on delay={(i + 3) * MOTION.stepMs}>
                      {l.label}
                    </Rise>
                  </a>
                ))}
              </nav>
              <Cap
                label={nav.cta}
                href={nav.ctaHref}
                full
                onClick={() => {
                  setOpen(false)
                }}
                on
                delay={6 * MOTION.stepMs}
                style={{ width: "100%", marginTop: u(56) }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  )
}
