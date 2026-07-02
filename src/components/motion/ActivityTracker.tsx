import { useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import type { NewActivity } from "@/components/motion/Pedometer";

export type Activity = {
  id: string;
  date: string; // YYYY-MM-DD
  ts: number;
  type: NewActivity["type"];
  distance: number; // km
  duration: number; // min
  steps: number;
  note?: string;
};

const DAY = 86400000;
const fmt = (d: Date) => d.toISOString().slice(0, 10);
const todayStr = () => fmt(new Date());
const SHORT = ["日", "一", "二", "三", "四", "五", "六"];

const TYPES: { v: NewActivity["type"]; cn: string; ch: string }[] = [
  { v: "walk", cn: "步行", ch: "走" },
  { v: "run", cn: "跑步", ch: "跑" },
  { v: "bike", cn: "骑行", ch: "骑" },
  { v: "strength", cn: "力量", ch: "力" },
];

const typeOf = (t: NewActivity["type"]) => TYPES.find((x) => x.v === t)!;

export default function ActivityTracker({
  activities,
  onAdd,
  onRemove,
}: {
  activities: Activity[];
  onAdd: (a: NewActivity) => void;
  onRemove: (id: string) => void;
}) {
  const [type, setType] = useState<NewActivity["type"]>("run");
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");
  const [steps, setSteps] = useState("");
  const [note, setNote] = useState("");

  const submit = () => {
    onAdd({
      type,
      distance: Number(distance) || 0,
      duration: Number(duration) || 0,
      steps: Number(steps) || 0,
      note: note.trim() || undefined,
    });
    setDistance("");
    setDuration("");
    setSteps("");
    setNote("");
  };

  // today's totals
  const today = todayStr();
  const todays = activities.filter((a) => a.date === today);
  const tSteps = todays.reduce((s, a) => s + a.steps, 0);
  const tDist = todays.reduce((s, a) => s + a.distance, 0);
  const tMin = todays.reduce((s, a) => s + a.duration, 0);
  // running specifically — distance is always recorded for runs
  const tRunDist = todays.filter((a) => a.type === "run").reduce((s, a) => s + a.distance, 0);

  // last 7 days distance (split walk / run)
  const week = (() => {
    const out: { date: string; label: string; wd: string; dist: number; run: number }[] = [];
    const t = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(t.getTime() - i * DAY);
      out.push({
        date: fmt(d),
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        wd: SHORT[d.getDay()],
        dist: 0,
        run: 0,
      });
    }
    const map = new Map(out.map((o) => [o.date, o]));
    activities.forEach((a) => {
      const o = map.get(a.date);
      if (o) {
        o.dist += a.distance;
        if (a.type === "run") o.run += a.distance;
      }
    });
    return out;
  })();
  const maxDist = Math.max(1, ...week.map((w) => w.dist));
  const weekTotal = week.reduce((s, w) => s + w.dist, 0).toFixed(1);
  const weekRun = week.reduce((s, w) => s + w.run, 0).toFixed(1);

  return (
    <section id="log" className="relative overflow-hidden bg-paper px-5 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="B / 02" latin="Activity Log" cnText="活动记录" />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
              记下里程，<span className="text-clay">看着它变长。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              一次跑步、一段散步、一组力量——记下来。数据会汇成你这一周的样子。
            </p>
          </Reveal>
        </div>

        {/* today stats */}
        <Reveal>
          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-ink/10 bg-ink/10 sm:grid-cols-4">
            {[
              { v: tSteps.toLocaleString(), l: "今日步数", u: "步" },
              { v: tDist.toFixed(1), l: "今日里程", u: "公里" },
              { v: tRunDist.toFixed(2), l: "今日跑步", u: "公里" },
              { v: String(tMin), l: "今日时长", u: "分钟" },
            ].map((s, i) => (
              <div key={i} className="bg-paper p-5 text-center sm:p-7">
                <div className="font-display text-4xl text-clay tabular-nums sm:text-6xl">{s.v}</div>
                <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                  {s.l} · {s.u}
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* weekly chart */}
        <Reveal>
          <div className="mt-5 border border-ink/10 bg-paper-2 p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                本周里程 · 近 7 日
              </span>
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="flex items-baseline gap-1.5 font-display text-2xl text-ink tabular-nums">
                  {weekTotal} <span className="text-sm text-ink-soft">km 总里程</span>
                </span>
                <span className="flex items-baseline gap-1.5 font-display text-xl text-clay tabular-nums">
                  {weekRun} <span className="text-xs text-clay/70">km 跑步</span>
                </span>
              </div>
            </div>
            <div className="flex h-40 items-end justify-between gap-2 sm:gap-3">
              {week.map((w) => {
                const totalPct = Math.max(3, (w.dist / maxDist) * 100);
                const runPct = w.dist > 0 ? (w.run / w.dist) * totalPct : 0;
                const walkPct = totalPct - runPct;
                return (
                  <div key={w.date} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-1 flex-col justify-end overflow-hidden rounded-t-md">
                      {runPct > 0 && (
                        <div
                          className="w-full bg-clay transition-all duration-700"
                          style={{ height: `${runPct}%` }}
                          title={`跑步 ${w.run.toFixed(2)} km`}
                        />
                      )}
                      <div
                        className="w-full bg-ink/70 transition-all duration-700"
                        style={{ height: `${walkPct}%` }}
                        title={`步行 ${(w.dist - w.run).toFixed(2)} km`}
                      />
                    </div>
                    <div className="text-center">
                      <div className="font-mono text-[10px] text-ink-soft">{w.label}</div>
                      <div className={`font-cn text-xs ${w.date === today ? "text-clay" : "text-ink-2"}`}>周{w.wd}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-clay" />跑步里程</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ink/70" />步行里程</span>
            </div>
          </div>
        </Reveal>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {/* form */}
          <Reveal>
            <div className="border border-ink/12 bg-paper p-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-clay">记录一次活动</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {TYPES.map((t) => (
                  <button
                    key={t.v}
                    onClick={() => setType(t.v)}
                    data-cursor="hover"
                    className={`flex items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors ${
                      type === t.v ? "border-clay bg-clay/10" : "border-ink/15 hover:border-ink/30"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-sm font-cn text-lg ${
                        type === t.v ? "bg-clay text-cream" : "bg-ink/5 text-ink"
                      }`}
                    >
                      {t.ch}
                    </span>
                    <span className="font-cn text-base text-ink">{t.cn}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                  <label className="block">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft">距离 km</span>
                    <input value={distance} onChange={(e) => setDistance(e.target.value)} inputMode="decimal" placeholder="5.0" className="mt-1 w-full border-b border-ink/20 bg-transparent py-1.5 font-display text-xl text-ink focus:border-clay focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft">时长 分</span>
                    <input value={duration} onChange={(e) => setDuration(e.target.value)} inputMode="numeric" placeholder="30" className="mt-1 w-full border-b border-ink/20 bg-transparent py-1.5 font-display text-xl text-ink focus:border-clay focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft">步数</span>
                    <input value={steps} onChange={(e) => setSteps(e.target.value)} inputMode="numeric" placeholder="6000" className="mt-1 w-full border-b border-ink/20 bg-transparent py-1.5 font-display text-xl text-ink focus:border-clay focus:outline-none" />
                  </label>
              </div>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="一句备注（可选）…"
                className="mt-4 w-full border-b border-ink/20 bg-transparent py-1.5 font-cn text-base text-ink placeholder:text-ink-soft/50 focus:border-clay focus:outline-none"
              />
              <button
                onClick={submit}
                data-cursor="hover"
                className="mt-5 w-full rounded-full bg-ink py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
              >
                记入 ↑
              </button>
            </div>
          </Reveal>

          {/* history */}
          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
              历史 · {activities.length} 次
            </p>
            {activities.length === 0 ? (
              <p className="py-10 text-center font-display text-xl italic text-ink-soft">
                还没有记录。出去走走，回来填上第一笔。
              </p>
            ) : (
              <ul className="flex max-h-[26rem] flex-col gap-2 overflow-y-auto pr-1">
                {activities.map((a) => (
                  <li
                    key={a.id}
                    className="group flex items-center gap-4 border border-ink/10 bg-paper p-4"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-ink/5 font-cn text-xl text-ink">
                      {typeOf(a.type).ch}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-cn text-lg text-ink">{typeOf(a.type).cn}</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink-soft">{a.date}</span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-x-4 font-mono text-xs text-ink-2">
                        {a.distance > 0 && <span>{a.distance.toFixed(1)} km</span>}
                        {a.duration > 0 && <span>{a.duration} 分</span>}
                        {a.steps > 0 && <span>{a.steps.toLocaleString()} 步</span>}
                      </div>
                      {a.note && <div className="mt-0.5 font-cn text-sm text-ink-soft">{a.note}</div>}
                    </div>
                    <button
                      onClick={() => onRemove(a.id)}
                      aria-label="删除"
                      className="font-mono text-xs text-ink-soft opacity-0 transition-opacity hover:text-clay group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
          所有记录仅存于本设备 · 不上传，不联网
        </p>
      </div>
    </section>
  );
}
