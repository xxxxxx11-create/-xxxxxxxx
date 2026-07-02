import { useEffect, useMemo, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";

type Habit = { id: string; name: string; created: number; checks: string[] };

const KEY = "duxing.habits.v1";
const DAY = 86400000;

const fmt = (d: Date) => d.toISOString().slice(0, 10);
const todayStr = () => fmt(new Date());
const prevDay = (s: string) => fmt(new Date(Date.parse(s) - DAY));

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

const SUGGESTIONS = ["深蹲", "冥想", "阅读", "早睡", "冷水", "复盘", "步行", "拉伸"];

export default function HabitGrid() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setHabits(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(habits));
    } catch {
      /* ignore */
    }
  }, [habits]);

  // rolling 7-day window, oldest → newest
  const days = useMemo(() => {
    const out: { date: string; wd: string; d: number; today: boolean }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(today.getTime() - i * DAY);
      out.push({
        date: fmt(dt),
        wd: ["日", "一", "二", "三", "四", "五", "六"][dt.getDay()],
        d: dt.getDate(),
        today: i === 0,
      });
    }
    return out;
  }, []);

  const add = (n: string) => {
    const t = n.trim();
    if (!t) return;
    setHabits((p) => [
      ...p,
      { id: Math.random().toString(36).slice(2), name: t, created: Date.now(), checks: [] },
    ]);
    setName("");
  };

  const toggle = (id: string, date: string) =>
    setHabits((p) =>
      p.map((h) =>
        h.id === id
          ? {
              ...h,
              checks: h.checks.includes(date)
                ? h.checks.filter((d) => d !== date)
                : [...h.checks, date],
            }
          : h
      )
    );

  const remove = (id: string) => setHabits((p) => p.filter((h) => h.id !== id));

  const today = todayStr();
  const doneToday = habits.filter((h) => h.checks.includes(today)).length;
  const pct = habits.length ? Math.round((doneToday / habits.length) * 100) : 0;

  return (
    <section id="habits" className="relative overflow-hidden bg-paper-2 px-5 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="A / 04" latin="Habit Grid" cnText="习惯修炼" />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
              每天，<span className="text-clay">点亮一格。</span>
            </h2>
          </div>
          <Reveal>
            <div className="text-right">
              <div className="font-display text-6xl leading-none text-clay tabular-nums">{pct}%</div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                今日完成 · {doneToday}/{habits.length}
              </div>
            </div>
          </Reveal>
        </div>

        {/* add row */}
        <Reveal>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add(name)}
              placeholder="添加一个习惯，越小越好…"
              className="min-w-[14rem] flex-1 border-b border-ink/30 bg-transparent py-2 font-cn text-lg text-ink placeholder:text-ink-soft/60 focus:border-clay focus:outline-none"
            />
            <button
              onClick={() => add(name)}
              data-cursor="hover"
              className="rounded-full bg-ink px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
            >
              添加 +
            </button>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.filter((s) => !habits.some((h) => h.name === s)).slice(0, 4).map((s) => (
                <button
                  key={s}
                  onClick={() => add(s)}
                  data-cursor="hover"
                  className="rounded-full border border-ink/20 px-3 py-1.5 font-cn text-sm text-ink-soft transition-colors hover:border-clay hover:text-clay"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {/* grid */}
        <div className="mt-8 overflow-x-auto">
          {habits.length === 0 ? (
            <p className="py-12 text-center font-display text-xl italic text-ink-soft">
              还没有习惯。从一件两分钟能完成的事开始——点上面的建议词即可。
            </p>
          ) : (
            <div className="min-w-[640px]">
              {/* header */}
              <div className="grid grid-cols-[1.6fr_repeat(7,1fr)_0.7fr] items-center gap-1 border-b border-ink/15 pb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">习惯</span>
                {days.map((d) => (
                  <div
                    key={d.date}
                    className={`text-center ${d.today ? "text-clay" : "text-ink-soft"}`}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-[0.15em]">周{d.wd}</div>
                    <div className="font-display text-sm">{d.d}</div>
                  </div>
                ))}
                <span className="text-right font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">连</span>
              </div>

              {/* rows */}
              {habits.map((h) => {
                const streak = streakOf(h.checks);
                return (
                  <div
                    key={h.id}
                    className="group grid grid-cols-[1.6fr_repeat(7,1fr)_0.7fr] items-center gap-1 border-b border-ink/8 py-2.5"
                  >
                    <div className="flex items-center gap-2 pr-2">
                      <span className="truncate font-cn text-lg text-ink">{h.name}</span>
                      <button
                        onClick={() => remove(h.id)}
                        aria-label="删除"
                        className="font-mono text-xs text-ink-soft opacity-0 transition-opacity hover:text-clay group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                    {days.map((d) => {
                      const on = h.checks.includes(d.date);
                      return (
                        <button
                          key={d.date}
                          onClick={() => toggle(h.id, d.date)}
                          data-cursor="hover"
                          aria-label={`${h.name} ${d.date}`}
                          className={`mx-auto grid h-8 w-8 place-items-center rounded-md border transition-all ${
                            on
                              ? "border-clay bg-clay text-cream"
                              : "border-ink/15 text-transparent hover:border-clay hover:bg-clay/10"
                          }`}
                        >
                          <span className="text-xs">✓</span>
                        </button>
                      );
                    })}
                    <span
                      className={`text-right font-display text-xl tabular-nums ${
                        streak > 0 ? "text-clay" : "text-ink-soft/50"
                      }`}
                    >
                      {streak}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
          所有数据仅存于本设备 · 不上传，不联网
        </p>
      </div>
    </section>
  );
}
