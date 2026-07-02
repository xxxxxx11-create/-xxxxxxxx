import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/smooth";

/* Fluid entry animation.
   - Decorative "goo" clay blobs morph like a lava lamp during load.
   - A liquid clay panel rises from below (wobbling surface), then the
     whole overlay slides up to reveal the page. */

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);
  const blobWrap = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const liquid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Counter 0 -> 100
    const counterObj = { v: 0 };
    const counterTween = gsap.to(counterObj, {
      v: 100,
      duration: reduce ? 0.6 : 1.9,
      ease: "power1.inOut",
      onUpdate: () => {
        if (counter.current)
          counter.current.textContent = String(Math.round(counterObj.v)).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${counterObj.v / 100})`;
      },
    });

    // 2. Lava-lamp goo blob morph loop
    let blobLoop: gsap.core.Timeline | undefined;
    if (!reduce && blobWrap.current) {
      const blobs = blobWrap.current.querySelectorAll<HTMLElement>(".blob");
      blobLoop = gsap.timeline({ repeat: -1 });
      blobs.forEach((b, i) => {
        const ampx = (i % 2 === 0 ? 1 : -1) * (60 + i * 22);
        const ampy = (i % 2 === 0 ? -1 : 1) * (50 + i * 18);
        blobLoop!.to(
          b,
          {
            x: `+=${ampx}`,
            y: `+=${ampy}`,
            scale: 0.7 + (i % 3) * 0.35,
            duration: 2.6 + i * 0.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: 1,
          },
          i * 0.25
        );
      });
      gsap.fromTo(
        blobWrap.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 1, ease: "power2.out" }
      );
    }

    // 3. Reveal sequence once the counter finishes
    gsap.set(liquid.current, { scaleY: 0, transformOrigin: "bottom" });
    const reveal = gsap.timeline({
      delay: reduce ? 0.2 : 0.25,
      onComplete: () => {
        gsap.set(overlay.current, { display: "none" });
        onComplete();
      },
    });

    reveal
      .to(content.current, { y: -26, autoAlpha: 0, duration: 0.45, ease: "power2.in" })
      .to(
        liquid.current,
        {
          scaleY: 1,
          duration: 0.85,
          ease: "power3.inOut",
        },
        "-=0.12"
      )
      .to(
        liquid.current,
        {
          borderTopLeftRadius: "8% 22%",
          borderTopRightRadius: "26% 8%",
          duration: 0.42,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 1,
        },
        "<"
      )
      .to(overlay.current, {
        yPercent: -100,
        duration: 0.95,
        ease: "power4.inOut",
      });

    // stop the lava lamp once the reveal begins
    const stopBlobs = () => blobLoop?.kill();
    counterTween.eventCallback("onComplete", stopBlobs);

    return () => {
      counterTween.kill();
      blobLoop?.kill();
      reveal.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={overlay}
      className="grain grain-fixed fixed inset-0 z-[100] overflow-hidden bg-ink text-cream"
    >
      {/* goo filter (tiny, single definition) */}
      <svg className="absolute h-0 w-0" aria-hidden>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      {/* lava-lamp blobs */}
      <div
        ref={blobWrap}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-0 w-0 opacity-0"
        style={{ filter: "url(#goo)" }}
      >
        <div className="blob absolute h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay" style={{ left: -60, top: -30 }} />
        <div className="blob absolute h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay-deep" style={{ left: 70, top: 40 }} />
        <div className="blob absolute h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay" style={{ left: 0, top: 90 }} />
        <div className="blob absolute h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/80" style={{ left: -90, top: 70 }} />
        <div className="blob absolute h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay-deep" style={{ left: 90, top: -60 }} />
      </div>

      {/* content */}
      <div
        ref={content}
        className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10"
      >
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.3em] text-cream/55">
          <span>DU·XING</span>
          <span>自律的练习</span>
        </div>

        <div className="flex flex-col items-center text-center">
          <span className="mb-5 font-mono text-[11px] uppercase tracking-[0.4em] text-cream/45">
            A Practice of Becoming
          </span>
          <h1 className="font-cn text-[22vw] leading-[0.8] text-cream sm:text-[16vw]">
            笃行
          </h1>
        </div>

        <div>
          <div className="mb-3 flex items-end justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-cream/45">
              Loading the practice
            </span>
            <span className="font-display text-2xl tracking-tight text-cream tabular-nums">
              <span ref={counter}>000</span>
            </span>
          </div>
          <div className="h-px w-full origin-left scale-x-0 bg-cream/40" ref={bar} />
        </div>
      </div>

      {/* rising liquid panel */}
      <div
        ref={liquid}
        className="absolute inset-x-0 bottom-0 z-20 h-full origin-bottom scale-y-0 bg-clay"
        style={{ borderTopLeftRadius: "50% 12%", borderTopRightRadius: "50% 12%" }}
      />
    </div>
  );
}
