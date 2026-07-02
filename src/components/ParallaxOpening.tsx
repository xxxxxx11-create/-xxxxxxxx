import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/smooth";
import { scrollTo } from "@/lib/smooth";
import { navigate } from "@/lib/router";
import { MagneticButton } from "@/components/ui";

/* ============================================================
   ParallaxOpening — adapted from the Osmo layered-parallax effect.
   A warm "dawn over mountains" scene: sky, sun glow, and three
   receding mountain ridges that drift at different speeds on scroll,
   with the title sandwiched as a centre layer. Pure CSS + smooth
   SVG ridges (no complex artwork), in the earthy DU·XING palette.
   ============================================================ */

function Ridge({ d, fill, opacity = 1 }: { d: string; fill: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="h-full w-full">
      <path d={d} fill={fill} fillOpacity={opacity} />
    </svg>
  );
}

const FAR = "M0,400 L0,250 C150,215 280,265 420,235 C560,205 690,260 830,230 C970,200 1090,255 1230,225 C1330,205 1390,240 1440,230 L1440,400 Z";
const MID = "M0,400 L0,300 C140,265 270,315 410,285 C550,255 680,315 820,290 C960,265 1080,315 1220,290 C1320,272 1390,300 1440,290 L1440,400 Z";
const NEAR = "M0,400 L0,335 C130,310 250,360 390,335 C530,312 650,362 790,338 C930,315 1050,362 1190,340 C1300,323 1380,355 1440,342 L1440,400 Z";

export default function ParallaxOpening({ entered }: { entered: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  // Layered scroll parallax (Osmo mechanic, scrubbed over the section)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const layers = [
        { sel: '[data-pl="sun"]', y: 8 },
        { sel: '[data-pl="far"]', y: 42 },
        { sel: '[data-pl="mid"]', y: 28 },
        { sel: '[data-pl="near"]', y: 7 },
        { sel: '[data-pl="title"]', y: 12 },
      ];
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current!,
          start: "top top",
          end: "bottom top",
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });
      layers.forEach((l, i) => {
        tl.to(
          l.sel,
          { yPercent: l.y, ease: "none" },
          i === 0 ? undefined : "<"
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Entrance states (revealed after the liquid intro finishes)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(".po-char > span", { yPercent: 120 });
      gsap.set(".po-fade", { y: 24, autoAlpha: 0 });
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    if (!entered) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.15 });
      tl.to(".po-fade", {
        y: 0,
        autoAlpha: 1,
        duration: 1,
        stagger: 0.1,
        ease: "expo.out",
      }).to(
        ".po-char > span",
        { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.04 },
        "-=0.75"
      );
    }, root);
    return () => ctx.revert();
  }, [entered]);

  return (
    <section
      id="top"
      ref={root}
      className="grain relative h-[100svh] w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(to bottom, #13100c 0%, #1b1610 30%, #291e15 52%, #432c18 64%, #2c1f14 80%, #16110d 100%)",
      }}
    >
      {/* sun glow + disk */}
      <div
        data-pl="sun"
        className="pointer-events-none absolute left-1/2 top-[56%] z-0 h-[60vw] w-[60vw] max-h-[680px] max-w-[680px] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(circle, rgba(224,166,74,0.5) 0%, rgba(189,74,41,0.32) 20%, rgba(189,74,41,0.1) 36%, transparent 58%)",
          filter: "blur(6px)",
        }}
      >
        <div
          className="absolute left-1/2 top-1/2 h-[15vw] w-[15vw] max-h-[170px] max-w-[170px] -translate-x-1/2 -translate-y-1/2 rounded-full animate-[sun-glow_6s_ease-in-out_infinite]"
          style={{
            background:
              "radial-gradient(circle at 42% 36%, #f3cf86, #d99a3a 58%, #bd4a29 100%)",
            boxShadow: "0 0 90px rgba(224,166,74,0.55)",
          }}
        />
      </div>

      {/* far mountains (hazy) */}
      <div data-pl="far" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[70%]">
        <Ridge d={FAR} fill="#4a3c2a" opacity={0.5} />
      </div>

      {/* fog band */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[20%] z-0 h-[14%]"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(236,228,211,0.1) 50%, transparent)",
          filter: "blur(7px)",
        }}
      />

      {/* mid mountains */}
      <div data-pl="mid" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[52%]">
        <Ridge d={MID} fill="#2a2218" opacity={0.86} />
      </div>

      {/* fog band */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[10%] z-0 h-[12%]"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(236,228,211,0.08) 50%, transparent)",
          filter: "blur(6px)",
        }}
      />

      {/* vignette for depth/focus */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, transparent 38%, rgba(12,9,7,0.5) 100%)",
          mixBlendMode: "multiply",
        }}
      />

      {/* near mountains (foreground) */}
      <div data-pl="near" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[34%]">
        <Ridge d={NEAR} fill="#14110c" />
      </div>

      {/* vertical side labels */}
      <span className="po-fade vertical-rl pointer-events-none absolute left-5 top-1/2 z-20 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-cream/45 sm:left-8">
        EST. MMXXVI
      </span>
      <span className="po-fade vertical-rl pointer-events-none absolute right-5 top-1/2 z-20 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-cream/45 sm:right-8">
        A Practice of Becoming
      </span>

      {/* title block (centre layer, in front of mountains) */}
      <div
        data-pl="title"
        className="relative z-30 flex h-full flex-col items-center justify-center px-5 pb-[5vh] text-center"
      >
        <span className="po-fade mb-6 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.34em] text-cream/60">
          <span className="h-px w-8 bg-cream/30" />
          DU·XING · 自律的练习
          <span className="h-px w-8 bg-cream/30" />
        </span>

        <h1 className="font-cn font-medium leading-[0.85] text-cream" style={{ textShadow: "0 0 70px rgba(189,74,41,0.28)" }}>
          <span className="block overflow-hidden">
            {"笃行".split("").map((c, i) => (
              <span key={i} className="po-char inline-block overflow-hidden align-top">
                <span className="inline-block will-change-transform text-[30vw] sm:text-[20vw]">{c}</span>
              </span>
            ))}
          </span>
        </h1>

        <p className="po-fade mt-5 font-cn text-base text-cream/85 sm:text-xl">
          动如山 · 静如水 · 行胜于言
        </p>

        <div className="po-fade mt-9 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton
            onClick={() => navigate("practice")}
            className="group inline-flex items-center gap-3 rounded-full bg-cream px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-clay hover:text-cream"
          >
            开始今日练习
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </MagneticButton>
          <MagneticButton
            onClick={() => scrollTo("#movement")}
            className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream/85 transition-colors hover:border-clay hover:text-clay"
          >
            浏览方法
          </MagneticButton>
        </div>
      </div>

      {/* bottom fade → dissolves into the ink MantraBand */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[22%]"
        style={{ background: "linear-gradient(to top, #14110d 10%, transparent)" }}
      />

      {/* scroll hint */}
      <div className="po-fade pointer-events-none absolute bottom-6 left-1/2 z-40 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/55">向下</span>
        <span className="relative h-9 w-px overflow-hidden bg-cream/20">
          <span className="absolute left-0 top-0 h-3 w-px animate-[scroll-hint_1.8s_ease-in-out_infinite] bg-clay" />
        </span>
      </div>
    </section>
  );
}
