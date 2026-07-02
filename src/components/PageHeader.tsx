import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";

/* Consistent editorial header for sub-pages. */
export default function PageHeader({
  index,
  latin,
  cnText,
  title,
  accent,
  intro,
}: {
  index: string;
  latin: string;
  cnText: string;
  title: string;
  accent: string;
  intro: ReactNode;
}) {
  return (
    <section className="grain relative overflow-hidden bg-paper px-5 pb-12 pt-28 sm:px-10 sm:pb-16 sm:pt-40">
      {/* ambient blobs */}
      <div className="pointer-events-none absolute inset-0 -z-0">
        <div className="animate-drift absolute -left-20 top-24 h-72 w-72 rounded-full bg-clay/15 blur-3xl" />
        <div className="animate-floaty absolute right-[-5rem] top-10 h-72 w-72 rounded-full bg-moss/15 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1500px]">
        <SectionLabel index={index} latin={latin} cnText={cnText} />
        <h1 className="mt-7 font-cn text-[13vw] font-medium leading-[0.92] text-ink sm:text-[7vw]">
          {title} <span className="text-clay">{accent}</span>
        </h1>
        <Reveal>
          <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">
            {intro}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
