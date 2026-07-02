import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/smooth";
import { SectionLabel } from "@/components/ui";
import { galleryImages } from "@/data/images";

const CAPTIONS = [
  "Balanced stones at dawn",
  "Mist upon the lake",
  "A figure, first light",
  "Winter swim",
  "Dock to nowhere",
  "Stillness of water",
];

function Tile({ src, caption, i }: { src: string; caption: string; i: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".g-img",
        { yPercent: -14 },
        {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: wrap.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    }, wrap);
    return () => ctx.revert();
  }, []);
  return (
    <figure ref={wrap} className="group relative aspect-[3/4] overflow-hidden bg-ink-3">
      <div className="g-img absolute -inset-y-8 left-0 h-[128%] w-full">
        <img
          src={src}
          alt={caption}
          loading="lazy"
          className="h-full w-full object-cover grayscale-[25%] sepia-[28%] contrast-105 transition-transform duration-700"
        />
      </div>
      <div className="absolute inset-0 bg-clay/20 mix-blend-multiply" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
      <figcaption className="absolute bottom-0 left-0 flex w-full items-end justify-between p-4 text-cream">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/80">
          {caption}
        </span>
        <span className="font-display text-xl">0{i + 1}</span>
      </figcaption>
    </figure>
  );
}

export default function Gallery() {
  return (
    <section className="relative overflow-hidden bg-ink px-5 py-24 text-cream sm:px-10 sm:py-32">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="INTERLUDE" latin="Field Notes" cnText="田野笔记" light />
            <h2 className="mt-6 max-w-xl font-cn text-[9vw] font-medium leading-[0.98] sm:text-[4.2vw]">
              动与静之间，<br />
              <span className="text-clay">是世界本身。</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-cream/60">
            偶尔，把目光交给远处。山、水、晨光——它们不催促，却总能让人重新站直。
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {galleryImages.map((src, i) => (
            <Tile key={src} src={src} caption={CAPTIONS[i]} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
