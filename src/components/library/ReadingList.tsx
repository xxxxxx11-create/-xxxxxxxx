import { useEffect, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { books } from "@/data/library";

const KEY = "duxing.read.v1";

export default function ReadingList() {
  const [read, setRead] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setRead(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(read));
    } catch {
      /* ignore */
    }
  }, [read]);

  const toggle = (id: string) =>
    setRead((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const pct = Math.round((read.length / books.length) * 100);

  return (
    <section id="books" className="relative overflow-hidden bg-ink px-5 py-20 text-cream sm:px-10 sm:py-28">
      <span className="pointer-events-none absolute -left-4 top-8 select-none font-display text-[24vw] leading-none text-cream/[0.04]">
        书架
      </span>
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="B / 03" latin="Reading List" cnText="书架" light />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] sm:text-[4vw]">
              读过的，<span className="text-clay">会塑造你。</span>
            </h2>
          </div>
          <Reveal>
            <div className="text-right">
              <div className="font-display text-6xl leading-none text-clay tabular-nums">
                {read.length}
                <span className="text-3xl text-cream/40">/{books.length}</span>
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-cream/50">
                已读 · {pct}%
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b, i) => {
            const isRead = read.includes(b.id);
            return (
              <Reveal key={b.id} delay={(i % 3) * 0.06}>
                <article
                  className={`group flex h-full flex-col border p-6 transition-colors ${
                    isRead ? "border-clay/50 bg-clay/[0.07]" : "border-cream/12 hover:border-cream/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className={`font-cn text-2xl ${isRead ? "text-cream" : "text-cream"}`}>
                        {b.cn}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cream/50">
                        {b.en}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-cream/25 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.15em] text-cream/60">
                      {b.tag}
                    </span>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-cream/65">{b.why}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-cream/10 pt-4">
                    <span className="font-display text-sm italic text-cream/55">
                      {b.author} · {b.year}
                    </span>
                    <button
                      onClick={() => toggle(b.id)}
                      data-cursor="hover"
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors ${
                        isRead
                          ? "border-clay bg-clay text-cream"
                          : "border-cream/25 text-cream/70 hover:border-cream"
                      }`}
                    >
                      {isRead ? "已读 ✓" : "标记已读"}
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
