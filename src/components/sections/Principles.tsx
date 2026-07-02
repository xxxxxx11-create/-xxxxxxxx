import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { principles } from "@/data/content";

export default function Principles() {
  return (
    <section id="practice" className="relative overflow-hidden bg-paper px-5 py-24 sm:px-10 sm:py-36">
      <span className="pointer-events-none absolute -right-6 top-10 select-none font-display text-[26vw] leading-none text-ink/[0.04]">
        习
      </span>

      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="05 / 05" latin="Practice" cnText="习" />
            <h2 className="mt-6 max-w-2xl font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
              把决定，<br />
              <span className="text-clay">变成默认。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              靠意志力撑不过一周。真正长久的人，改造的是环境、身份与系统。
              这是八条被反复验证的法则。
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-2">
          {principles.map((p, i) => (
            <Reveal key={p.en} delay={(i % 2) * 0.08}>
              <article className="group flex h-full gap-6 bg-paper p-7 transition-colors hover:bg-paper-2 sm:p-9">
                <span className="font-display text-4xl leading-none text-clay/70 transition-colors group-hover:text-clay sm:text-5xl">
                  {p.no}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-cn text-2xl text-ink sm:text-3xl">{p.cn}</h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                      {p.en}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-2">{p.body}</p>
                  <span className="mt-4 inline-block font-display text-sm italic text-clay">
                    — {p.source}
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
