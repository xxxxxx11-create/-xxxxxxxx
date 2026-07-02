import { useEffect, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";

type Commitment = {
  id: string;
  text: string;
  created: number;
  checks: string[]; // YYYY-MM-DD
};

const KEY = "duxing.commitments.v1";
const DAY = 86400000;

const todayStr = () => new Date().toISOString().slice(0, 10);
const prevDay = (s: string) => new Date(Date.parse(s) - DAY).toISOString().slice(0, 10);
const daysSince = (t: number) => Math.floor((Date.now() - t) / DAY);

function streakOf(checks: string[]): number {
  const set = new Set(checks);
  let cursor = set.has(todayStr()) ? todayStr() : prevDay(todayStr());
  let n = 0;
  while (set.has(cursor)) {
    n++;
    cursor = prevDay(cursor);
  }
  return n;
}

export default function Commit() {
  const [items, setItems] = useState<Commitment[]>([]);
  const [val, setVal] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const add = () => {
    const text = val.trim();
    if (!text) return;
    setItems((prev) => [
      { id: Math.random().toString(36).slice(2), text, created: Date.now(), checks: [todayStr()] },
      ...prev,
    ]);
    setVal("");
  };

  const toggle = (id: string) => {
    const t = todayStr();
    setItems((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              checks: c.checks.includes(t)
                ? c.checks.filter((d) => d !== t)
                : [...c.checks, t],
            }
          : c
      )
    );
  };

  const remove = (id: string) => setItems((prev) => prev.filter((c) => c.id !== id));

  const t = todayStr();

  return (
    <section id="commit" className="relative overflow-hidden bg-paper-3 px-5 py-24 sm:px-10 sm:py-36">
      <div className="mx-auto max-w-[1100px]">
        <div className="text-center">
          <div className="flex justify-center">
            <SectionLabel index="07 / 07" latin="Commit" cnText="承诺" />
          </div>
          <h2 className="mt-7 font-cn text-[12vw] font-medium leading-[0.95] text-ink sm:text-[6vw]">
            签下你的 <span className="text-clay">承诺</span>
          </h2>
          <Reveal>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-2">
              写下一件你今天就想开始的小事——越小越好。它会保存在你自己的设备上，
              <span className="text-clay">每天来打个卡，看着它一点点变长。</span>
            </p>
          </Reveal>
        </div>

        <Reveal>
          <div className="mx-auto mt-10 flex max-w-xl flex-col gap-3 sm:flex-row">
            <input
              value={val}
              onChange={(e) => setVal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
              placeholder="例如：每天早起读两页书"
              className="flex-1 border-b border-ink/30 bg-transparent px-1 py-3 font-cn text-lg text-ink placeholder:text-ink-soft/60 focus:border-clay focus:outline-none"
            />
            <button
              onClick={add}
              data-cursor="hover"
              className="rounded-full bg-ink px-7 py-3 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
            >
              落笔 +
            </button>
          </div>
        </Reveal>

        <div className="mx-auto mt-10 max-w-2xl">
          {items.length === 0 ? (
            <p className="py-10 text-center font-display text-xl italic text-ink-soft">
              还没有承诺。从一件两分钟能做的事开始。
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((c) => {
                const streak = streakOf(c.checks);
                const checkedToday = c.checks.includes(t);
                return (
                  <li
                    key={c.id}
                    className="group flex flex-wrap items-center gap-4 border border-ink/12 bg-paper p-5"
                  >
                    <div className="flex-1 basis-[60%]">
                      <p className="font-cn text-xl text-ink">{c.text}</p>
                      <div className="mt-1 flex flex-wrap gap-x-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                        <span>已坚持 {daysSince(c.created) + 1} 天</span>
                        <span className={streak > 0 ? "text-clay" : ""}>
                          连续 {streak} 天
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggle(c.id)}
                      data-cursor="hover"
                      className={`rounded-full border px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                        checkedToday
                          ? "border-clay bg-clay text-cream"
                          : "border-ink/25 text-ink-2 hover:border-clay hover:text-clay"
                      }`}
                    >
                      {checkedToday ? "今日已打卡 ✓" : "今日打卡"}
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      aria-label="删除"
                      className="font-mono text-xs text-ink-soft transition-colors hover:text-clay"
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
          数据仅存于本设备 · 不上传，不联网
        </p>
      </div>
    </section>
  );
}
