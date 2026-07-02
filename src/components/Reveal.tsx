import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/smooth";

/* ---------------------------------------------------------------
   Reveal — fade + rise on scroll, synced to Lenis via ScrollTrigger
   --------------------------------------------------------------- */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 38,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.1,
          delay,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        }
      );
    });
    return () => ctx.revert();
  }, [delay, y]);

  return (
    <Tag ref={ref as never} className={className} style={{ willChange: "transform, opacity" }}>
      {children}
    </Tag>
  );
}

/* ---------------------------------------------------------------
   RevealText — per-character masked reveal. Handles CJK (no spaces)
   by splitting on characters. Works for display headlines.
   --------------------------------------------------------------- */
export function RevealText({
  text,
  className = "",
  stagger = 0.022,
  delay = 0,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  stagger?: number;
  delay?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  const chars = Array.from(text);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const items = el.querySelectorAll<HTMLElement>(".rt-char");
      gsap.fromTo(
        items,
        { yPercent: 125, rotate: 6, autoAlpha: 0 },
        {
          yPercent: 0,
          rotate: 0,
          autoAlpha: 1,
          duration: 1,
          delay,
          ease: "expo.out",
          stagger,
          scrollTrigger: { trigger: el, start: "top 88%" },
        }
      );
    });
    return () => ctx.revert();
  }, [stagger, delay]);

  return (
    <Tag ref={ref as never} className={className}>
      {chars.map((c, i) => (
        <span
          key={i}
          aria-hidden={i === 0 ? undefined : true}
          className="rt-wrap"
          style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top" }}
        >
          <span
            className="rt-char"
            style={{ display: "inline-block", willChange: "transform" }}
          >
            {c === " " ? "\u00A0" : c}
          </span>
        </span>
      ))}
      <span className="sr-only">{text}</span>
    </Tag>
  );
}

/* ---------------------------------------------------------------
   useParallax — subtle scroll-driven vertical drift on an element
   --------------------------------------------------------------- */
export function useParallax<T extends HTMLElement>(distance = 80) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: -distance / 4 },
        {
          yPercent: distance / 4,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
    return () => ctx.revert();
  }, [distance]);
  return ref;
}

export { gsap, ScrollTrigger };
