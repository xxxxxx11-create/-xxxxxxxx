import { useMemo } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { allQuotes, dailyQuoteIndex } from "@/data/library";

export default function QuoteArchive() {
  const di = useMemo(() => dailyQuoteIndex(allQuotes.length), []);
  const dq = allQuotes[di];

  return (
    <section id="quotes" className="relative overflow-hidden bg-paper-2 px-5 py-20 sm:px-10 sm:py-28">
      <span className="pointer-events-none absolute -right-4 top-8 select-none font-display text-[24vw] leading-none text-ink/[0.04]">
        箴言
      </span>
      <div className="mx-auto max-w-[1500px]">
        {/* daily quote */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <SectionLabel index="C / 03" latin="Quote Archive" cnText="箴言库" />
            <h2 className="mt-5 max-w-md font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
              借古人的眼，<br />
              <span className="text-clay">看自己的路。</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-2">
              两千年前的智慧，今天依然有效。把它们念出来，写在显眼处——
              箴言，是最好的「环境设计」。
            </p>
          </div>

          <Reveal>
            <div className="relative border border-ink/15 bg-paper p-8 sm:p-12 lg:col-span-7">
              <span className="absolute -left-1 -top-10 select-none font-display text-[9rem] leading-none text-clay/20">
                “
              </span>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-clay">
                今日箴言 · No.{di + 1}
              </p>
              <p className="mt-5 balance font-cn text-[5vw] font-light leading-[1.35] text-ink sm:text-[2.4vw]">
                {dq.cn}
              </p>
              <p className="mt-6 font-display text-xl italic text-clay">{dq.author}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                {dq.source}
              </p>
            </div>
          </Reveal>
        </div>

        {/* grid */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allQuotes.map((q, i) => (
            <Reveal key={i} delay={(i % 3) * 0.05}>
              <figure
                className={`flex h-full flex-col justify-between border p-6 ${
                  i === di ? "border-clay bg-clay/[0.05]" : "border-ink/12 bg-paper"
                }`}
              >
                <blockquote className="font-cn text-lg leading-relaxed text-ink-2">
                  “{q.cn}”
                </blockquote>
                <figcaption className="mt-5 flex items-center justify-between">
                  <span className="font-display text-sm italic text-clay">{q.author}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft">
                    {q.source}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
