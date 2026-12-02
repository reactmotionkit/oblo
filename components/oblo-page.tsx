"use client"

import { Closing } from "@/components/closing"
import { Coffees } from "@/components/coffees"
import { Hero } from "@/components/hero"
import { OrderProvider } from "@/components/kit"
import { FixedNav } from "@/components/nav"
import { Plans } from "@/components/plans"
import { Questions } from "@/components/questions"
import { Trip } from "@/components/trip"
import { MotionEnv } from "@/lib/motion"

/* OBLO home: one page, six parts. Motion: lib/motion.tsx, numbers in styles/tokens.ts.
 * Landmarks: the nav, <main> with parts 1 to 5, then the closing scene, which holds its own labelled
 * <section> and the <footer> (contentinfo, so it stays outside <main>). */
export function ObloPage() {
  return (
    <MotionEnv>
      <OrderProvider>
        <div className="page">
          <FixedNav />
          <main>
            <Hero />
            <Coffees />
            <Trip />
            <Plans />
            <Questions />
          </main>
          <Closing />
        </div>
      </OrderProvider>
    </MotionEnv>
  )
}
