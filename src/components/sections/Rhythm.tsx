import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { rhythm } from "@/data/content";

export default function Rhythm() {
  return (
    <section id="rhythm" className="relative overflow-hidden bg-paper px-5 py-24 sm:px-10 sm:py-36">
      {/* watermark */}
      <span className="pointer-events-none absolute -right-4 top-10 select-none font-display text-[24vw] leading-none text-ink/[0.04]">
        节律
      </span>

      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="02 / 05" latin="Daily Rhythm" cnText="一日之节律" />
            <h2 className="mt-6 max-w-2xl font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
              把一天，<br />
              <span className="text-clay">活成三个呼吸。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              不是把每分钟排满，而是让身体知道——何时醒来、何时专注、何时放下。
              节奏，比冲刺更能走远。
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden border border-ink/10 bg-ink/10 md:grid-cols-3">
          {rhythm.map((phase, i) => (
            <Reveal key={phase.phase} delay={i * 0.1}>
              <div className="flex h-full flex-col bg-paper p-8 sm:p-10">
                <div className="flex items-baseline justify-between">
                  <span className="font-cn text-7xl leading-none text-ink">{phase.phase}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink-soft">
                    {phase.latin}
                  </span>
                </div>
                <p className="mt-4 font-display text-lg italic text-clay">{phase.tone}</p>
                <div className="my-6 h-px w-full bg-ink/10" />
                <ul className="flex flex-col gap-6">
                  {phase.steps.map((s) => (
                    <li key={s.time} className="flex gap-4">
                      <span className="w-12 shrink-0 font-mono text-xs text-clay">{s.time}</span>
                      <div>
                        <h3 className="font-cn text-xl leading-tight text-ink">{s.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-ink-2">{s.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
