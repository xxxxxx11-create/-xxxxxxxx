import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/smooth";
import { SectionLabel } from "@/components/ui";
import { movements } from "@/data/content";
import { movementImages } from "@/data/images";

export default function Movement() {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      // Desktop: pinned horizontal scroll
      mm.add("(min-width: 1024px)", () => {
        const el = track.current!;
        const getDistance = () => el.scrollWidth - window.innerWidth + 32;

        const tween = gsap.to(el, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current!,
            start: "top top",
            end: () => "+=" + getDistance(),
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self: ScrollTrigger) => {
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
              if (count.current)
                count.current.textContent = String(
                  Math.min(8, Math.floor(self.progress * 8) + 1)
                ).padStart(2, "0");
            },
          },
        });

        gsap.utils.toArray<HTMLElement>(".m-img").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: img,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        });
      });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={section}
      id="movement"
      className="relative w-full overflow-hidden bg-ink text-cream lg:h-[100svh]"
    >
      {/* header (static on mobile, overlay on desktop) */}
      <div className="z-20 flex items-start justify-between p-5 pt-28 sm:p-10 lg:absolute lg:inset-x-0 lg:top-0 lg:pt-10">
        <div>
          <SectionLabel index="03 / 05" latin="Movement" cnText="动" light />
          <h2 className="mt-4 font-cn text-[12vw] font-medium leading-none sm:text-[6vw]">
            身体先于 <span className="text-clay">念头</span>
          </h2>
        </div>
        <span className="mt-2 hidden font-mono text-[10px] uppercase tracking-[0.3em] text-cream/50 lg:block">
          scroll →
        </span>
      </div>

      {/* track */}
      <div ref={track} className="flex flex-col gap-5 px-5 pb-16 pt-8 sm:px-10 lg:h-full lg:flex-row lg:items-center lg:gap-5 lg:pb-0 lg:pt-0">
        {/* intro panel */}
        <div className="flex w-full flex-col justify-end lg:h-[68vh] lg:w-[360px] lg:shrink-0">
          <p className="max-w-[16rem] text-base leading-relaxed text-cream/70">
            运动不是惩罚身体，而是与它和解。每周选三到四样，轮换着来——
            <span className="text-cream">力量、心肺、柔韧、意志</span>，各取所需。
          </p>
          <p className="mt-6 font-display text-2xl italic text-clay">“Move a mountain by moving daily.”</p>
        </div>

        {/* exercise panels */}
        {movements.map((m, i) => (
          <article
            key={m.en}
            className="group flex w-full flex-col overflow-hidden border border-cream/10 bg-ink-2 lg:h-[68vh] lg:w-[380px] lg:shrink-0"
          >
            <div className="relative h-56 overflow-hidden bg-ink-3 lg:h-[56%]">
              <div className="m-img absolute inset-0 h-full w-[116%]">
                <img
                  src={movementImages[i]}
                  alt={m.en}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale-[35%] sepia-[30%] contrast-110"
                />
              </div>
              <div className="absolute inset-0 bg-clay/25 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <span className="absolute left-4 top-4 font-display text-4xl text-cream/90">{m.no}</span>
              <span className="absolute right-4 top-4 rounded-full border border-cream/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/80">
                {m.tag}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-cn text-3xl text-cream">{m.cn}</h3>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/50">
                    {m.en}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-cream/60">{m.builds}</p>
              </div>
              <p className="mt-4 border-t border-cream/10 pt-4 text-sm leading-relaxed text-cream/80">
                {m.protocol}
              </p>
            </div>
          </article>
        ))}

        {/* outro panel */}
        <div className="flex h-[62vh] w-[70vw] shrink-0 flex-col justify-center sm:h-[68vh] sm:w-[320px]">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/40">next</p>
          <h3 className="mt-3 font-cn text-5xl leading-tight text-cream">
            动够了，<br />
            <span className="text-clay">就该静了。</span>
          </h3>
          <a
            href="#stillness"
            data-cursor="hover"
            className="mt-6 inline-flex w-fit items-center gap-2 border-b border-cream/40 pb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-cream/80 transition-colors hover:border-clay hover:text-clay"
          >
            去 静 →
          </a>
        </div>
      </div>

      {/* progress overlay (desktop only) */}
      <div className="absolute inset-x-0 bottom-0 z-20 hidden items-center justify-between gap-6 p-5 sm:p-10 lg:flex">
        <div className="h-px flex-1 origin-left scale-x-0 bg-cream/30" ref={bar} />
        <span className="font-mono text-xs tracking-[0.2em] text-cream/70">
          <span ref={count}>01</span> — 08
        </span>
      </div>
    </section>
  );
}
