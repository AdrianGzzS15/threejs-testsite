"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { labState, requestLabFrame } from "@/lib/motion/labState";
import { prefersReducedMotion } from "@/lib/motion/usePrefersReducedMotion";

const SpinScene = dynamic(() => import("./SpinScene"), { ssr: false });

export function SpinMotion({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: requestLabFrame,
        scrollTrigger: { trigger: el, pin: true, start: "top top", end: "+=150%", scrub: 0.8 },
      })
        .to(labState, { rotation: Math.PI * 2, duration: 1 }, 0)
        .to(labState, { zoom: 3, duration: 0.6 }, 0.2)
        .from("[data-spin-copy]", { opacity: 0, y: 40, duration: 0.3 }, 0.1);
    }, el); // scope: the "[data-spin-copy]" selector only searches inside el

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative h-svh overflow-hidden bg-ink-950 text-white">
      <div className="absolute inset-0"><SpinScene /></div>
      {children}
    </section>
  );
}
