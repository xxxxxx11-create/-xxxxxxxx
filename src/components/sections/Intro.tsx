import { Reveal, RevealText } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";

const INDEX = [
  { n: "03", t: "一日三节律", s: "晨 · 午 · 暮" },
  { n: "08", t: "动的方法", s: "深蹲至引体" },
  { n: "06", t: "静的方法", s: "冥想至睡眠" },
  { n: "08", t: "习的法则", s: "行为科学" },
  { n: "01", t: "唯一的起点", s: "就是现在" },
];

export default function Intro() {
  return (
    <section className="relative overflow-hidden bg-paper-2 px-5 py-24 sm:px-10 sm:py-36">
      <div className="mx-auto max-w-[1500px]">
        <SectionLabel index="01 / 05" latin="Manifesto" cnText="自白" />

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <h2 className="font-cn text-[7.5vw] font-medium leading-[1.08] text-ink lg:col-span-8 lg:text-[3.6vw]">
            <RevealText text="所谓自律，" className="block" />
            <RevealText text="就是你在没人" delay={0.05} className="block" />
            <RevealText text="看见的时候，" delay={0.1} className="block" />
            <RevealText text="仍然选择" delay={0.15} className="block text-clay" />
            <RevealText text="做对的事。" delay={0.2} className="block" />
          </h2>

          <div className="lg:col-span-4 lg:pt-2">
            <Reveal>
              <p className="pretty max-w-md text-base leading-relaxed text-ink-2">
                没有特效药，没有速成法。笃行相信的是一件朴素的事——
                <span className="text-ink">每天，比昨天清醒一点点。</span>
                动起来，让身体记住力量；静下来，让心灵找回秩序。
                这两件事，循环往复，便是一个人全部的修行。
              </p>
              <p className="mt-6 font-display text-xl italic leading-relaxed text-clay">
                “Discipline is choosing between what you want now
                <br className="hidden sm:block" /> and what you want most.”
              </p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                — A. Robbins
              </p>
            </Reveal>
          </div>
        </div>

        {/* truthful index */}
        <Reveal>
          <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-5">
            {INDEX.map((it) => (
              <div key={it.n} className="bg-paper-2 p-6">
                <div className="font-display text-5xl text-clay">{it.n}</div>
                <div className="mt-4 font-cn text-lg text-ink">{it.t}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                  {it.s}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
