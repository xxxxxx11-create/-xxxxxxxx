import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/smooth";
import { SectionLabel } from "@/components/ui";
import { quotes } from "@/data/content";

export default function Philosophy() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop only: pinned crossfade of stacked quotes
      mm.add("(min-width: 1024px)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".q-item");
        const authors = gsap.utils.toArray<HTMLElement>(".q-author");
        gsap.set(items, { autoAlpha: 0 });
        gsap.set(items[0], { autoAlpha: 1 });
        gsap.set(authors[0], { opacity: 1, color: "#f3eddf" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => "+=" + items.length * 75 + "%",
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(items.length - 1, Math.round(self.progress * (items.length - 1)));
              if (counter.current)
                counter.current.textContent = String(idx + 1).padStart(2, "0");
              authors.forEach((el, i) => {
                el.style.opacity = i === idx ? "1" : "0.4";
              });
            },
          },
        });

        for (let i = 1; i < items.length; i++) {
          tl.to(items[i - 1], { autoAlpha: 0, duration: 1, ease: "power2.inOut" }).to(
            items[i],
            { autoAlpha: 1, duration: 1, ease: "power2.inOut" },
            "<"
          );
        }
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="philosophy"
      className="relative flex w-full flex-col overflow-hidden bg-ink text-cream lg:h-[100svh]"
    >
      <div className="grain absolute inset-0" />

      <div className="relative z-10 flex items-center justify-between p-5 sm:p-10">
        <SectionLabel index="06 / 06" latin="Stoic Wisdom" cnText="哲" light />
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/40">
          Memento Mori
        </span>
      </div>

      {/* quotes: stacked (mobile) / overlapped crossfade (desktop) */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-6 py-10 lg:items-center lg:justify-center">
        <div className="relative w-full max-w-4xl">
          <span className="pointer-events-none absolute -left-2 -top-16 hidden select-none font-display text-[16rem] leading-none text-clay/25 lg:block">
            “
          </span>
          {quotes.map((q) => (
            <div
              key={q.cn}
              className="q-item flex flex-col items-center justify-center border-b border-cream/10 py-10 text-center lg:absolute lg:inset-0 lg:border-0"
            >
              <p className="balance font-cn text-2xl font-light leading-[1.4] text-cream sm:text-[3.4vw]">
                {q.cn}
              </p>
              <div className="mt-6">
                <div className="font-display text-2xl italic text-clay">{q.author}</div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.3em] text-cream/50">
                  {q.source}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* author rail (desktop) */}
      <div className="relative z-10 hidden items-center justify-between gap-6 p-5 sm:p-10 lg:flex">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {quotes.map((q, i) => (
            <span
              key={i}
              className="q-author font-mono text-[11px] uppercase tracking-[0.2em] text-cream/40 transition-opacity duration-300"
            >
              {String(i + 1).padStart(2, "0")} · {q.author}
            </span>
          ))}
        </div>
        <span className="font-mono text-xs tracking-[0.2em] text-cream/60">
          <span ref={counter}>01</span> / 0{quotes.length}
        </span>
      </div>
    </section>
  );
}
