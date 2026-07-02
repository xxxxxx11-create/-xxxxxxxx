import { useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { Reveal } from "@/components/Reveal";
import { SectionLabel, MagneticButton } from "@/components/ui";
import { useAuth } from "@/lib/useAuth";
import { navigate } from "@/lib/router";
import {
  METRICS,
  TYPES,
  deleteRecord,
  metricOf,
  ranked,
  timeAgo,
  totalFor,
  totals,
  type Metric,
  type Record as Rec,
  type RecordType,
  useRecords,
} from "@/lib/stats";

export default function LeaderboardPage() {
  const session = useAuth();
  useRecords(); // re-render live when records change
  const [metric, setMetric] = useState<Metric>("steps");
  const [confirmClear, setConfirmClear] = useState(false);

  const meta = metricOf(metric);
  const rows = useMemo(() => ranked(metric), [metric]);
  const t = useMemo(() => totals(), []);
  const totalVal = totalFor(metric);

  return (
    <>
      <PageHeader
        index="排行榜 / Leaderboard"
        latin="Real-Time Records"
        cnText="实时排行"
        title="你的一笔笔，"
        accent="皆是排名。"
        intro={
          <>
            每完成一次冥想、走一段路、跑一段里程、专注一个番茄——
            <span className="text-clay"> 它都实时进入这份榜单，</span>
            与你过往的每一次较量。排名，只为让你看见自己在变强。
          </>
        }
      />

      {/* metric tabs */}
      <div className="sticky top-16 z-[55] border-y border-ink/10 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] items-center gap-2 overflow-x-auto px-5 py-3 sm:px-10">
          <span className="mr-1 shrink-0 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">指标</span>
          {METRICS.map((m) => (
            <button
              key={m.v}
              onClick={() => setMetric(m.v)}
              data-cursor="hover"
              className={`group flex shrink-0 items-baseline gap-1.5 rounded-full border px-4 py-1.5 transition-colors ${
                metric === m.v ? "border-clay bg-clay text-cream" : "border-ink/15 hover:border-clay"
              }`}
            >
              <span className={`font-cn text-sm ${metric === m.v ? "text-cream" : "text-ink"}`}>{m.cn}</span>
              <span className={`font-mono text-[9px] uppercase tracking-[0.15em] ${metric === m.v ? "text-cream/70" : "text-ink-soft"}`}>
                {m.en}
              </span>
            </button>
          ))}
        </div>
      </div>

      {!session ? (
        <section className="bg-paper px-5 py-24 text-center sm:px-10">
          <SectionLabel index="GATE" latin="Sign in Required" cnText="需登录" />
          <h2 className="mt-6 font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
            先 <span className="text-clay">登入</span>，<br />再见证你的排名
          </h2>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-ink-2">
            实时排行榜只对登录的修行者开放。登录后，你的每一次记录都会即时汇入榜单。
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <MagneticButton
              onClick={() => navigate("auth")}
              className="rounded-full bg-ink px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
            >
              去登录 / 注册
            </MagneticButton>
            <MagneticButton
              onClick={() => navigate("")}
              className="rounded-full border border-ink/30 px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-clay hover:text-clay"
            >
              返回首页
            </MagneticButton>
          </div>
        </section>
      ) : (
        <section id="board" className="relative overflow-hidden bg-paper px-5 py-16 sm:px-10 sm:py-20">
          <div className="mx-auto max-w-[1100px]">
            {/* summary */}
            <Reveal>
              <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-ink/12 bg-paper-2 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">修行者</p>
                  <p className="mt-1 font-cn text-3xl text-ink">{session.name}</p>
                </div>
                <div className="flex flex-wrap gap-8">
                  <Stat label={`累计${meta.cn}`} value={fmt(totalVal)} unit={meta.unit} accent />
                  <Stat label="记录总数" value={String(t.count)} unit="笔" />
                  <Stat label="累计步数" value={t.steps.toLocaleString()} unit="步" />
                </div>
                <div className="flex gap-2">
                  <MagneticButton
                    onClick={() => navigate("practice")}
                    className="rounded-full bg-ink px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
                  >
                    去记录 →
                  </MagneticButton>
                </div>
              </div>
            </Reveal>

            {rows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/20 py-20 text-center">
                <p className="font-display text-2xl italic text-ink-soft">
                  这份榜单还空着。
                </p>
                <p className="mt-3 text-base text-ink-2">
                  {hintFor(metric)}，回来时它就会出现在这里。
                </p>
                <MagneticButton
                  onClick={() => navigate(metric === "meditation" || metric === "focus" ? "practice" : "motion")}
                  className="mt-7 rounded-full bg-clay px-7 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-cream"
                >
                  开始第一笔记录
                </MagneticButton>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                    {meta.cn}排行 · 共 {rows.length} 笔 · 实时
                  </p>
                  <button
                    onClick={() => setConfirmClear(true)}
                    data-cursor="hover"
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft transition-colors hover:text-clay"
                  >
                    清空记录
                  </button>
                </div>

                {/* top 3 podium */}
                {rows.length >= 3 && (
                  <div className="mb-6 grid grid-cols-3 items-end gap-2 sm:gap-4">
                    {[1, 0, 2].map((idx) => {
                      const row = rows[idx];
                      if (!row) return null;
                      const heights = ["h-28", "h-40", "h-20"];
                      const medals = ["#b08327", "#c9a87c", "#8a6a3a"];
                      return (
                        <div key={row.record.id} className="flex flex-col items-center">
                          <div className="mb-1 font-mono text-[10px] text-ink-soft">{timeAgo(row.record.ts)}</div>
                          <div className="font-display text-lg tabular-nums text-ink">
                            {fmt(row.value)} <span className="font-mono text-[10px] text-ink-soft">{meta.unit}</span>
                          </div>
                          <div
                            className={`mt-2 flex w-full ${heights[idx]} items-start justify-center rounded-t-lg pt-3 ${
                              idx === 1 ? "bg-clay" : "bg-ink"
                            }`}
                          >
                            <span className="font-display text-2xl" style={{ color: medals[idx] }}>
                              {idx === 0 ? "2" : idx === 1 ? "1" : "3"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* full ranked list */}
                <ol className="overflow-hidden rounded-2xl border border-ink/12">
                  {rows.map((row) => (
                    <Row key={row.record.id} row={row} unit={meta.unit} />
                  ))}
                </ol>
                <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                  全部数据来自你的真实记录 · 实时更新 · 仅存本机
                </p>
              </>
            )}

            {confirmClear && (
              <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/60 p-5" onClick={() => setConfirmClear(false)}>
                <div className="w-full max-w-sm rounded-2xl border border-ink/12 bg-paper p-7 text-center" onClick={(e) => e.stopPropagation()}>
                  <p className="font-cn text-xl text-ink">清空所有记录？</p>
                  <p className="mt-2 text-sm text-ink-2">这将移除你在所有指标下的全部记录，无法恢复。</p>
                  <div className="mt-6 flex justify-center gap-3">
                    <button onClick={() => setConfirmClear(false)} data-cursor="hover" className="rounded-full border border-ink/25 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-2 hover:border-ink">
                      取消
                    </button>
                    <button
                      onClick={() => {
                        deleteAll();
                        setConfirmClear(false);
                      }}
                      data-cursor="hover"
                      className="rounded-full bg-clay px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream"
                    >
                      确认清空
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}

function deleteAll() {
  // remove every record
  const ids = (JSON.parse(localStorage.getItem("duxing.records.v1") || "[]") as Rec[]).map((r) => r.id);
  ids.forEach((id) => deleteRecord(id));
}

function fmt(v: number): string {
  if (v >= 1000) return v.toLocaleString();
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

function hintFor(m: Metric): string {
  switch (m) {
    case "steps":
      return "去运动记录走几步";
    case "distance":
      return "去运动记录跑一段";
    case "meditation":
      return "去修炼场坐一会儿";
    case "focus":
      return "去修炼场专注一个番茄";
  }
}

function Stat({ label, value, unit, accent }: { label: string; value: string; unit: string; accent?: boolean }) {
  return (
    <div>
      <div className={`font-display text-4xl tabular-nums sm:text-5xl ${accent ? "text-clay" : "text-ink"}`}>{value}</div>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">{label} · {unit}</p>
    </div>
  );
}

function Row({ row, unit }: { row: { record: Rec; value: number; rank: number }; unit: string }) {
  const rec = row.record;
  const type = TYPES.find((x) => x.v === rec.type) as { v: RecordType; cn: string; ch: string } | undefined;
  const top = row.rank <= 3;
  return (
    <li className={`group flex items-center gap-4 px-5 py-4 sm:px-7 ${row.rank === 1 ? "bg-clay/[0.07]" : row.rank % 2 ? "bg-paper-2/60" : "bg-paper"}`}>
      <span className={`w-8 text-center font-display text-xl tabular-nums ${top ? "text-clay" : "text-ink-soft"}`}>
        {row.rank}
      </span>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-ink/5 font-cn text-xl text-ink">
        {type?.ch ?? "·"}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-cn text-lg text-ink">{type?.cn ?? "记录"}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink-soft">{timeAgo(rec.ts)}</span>
          {row.rank === 1 && (
            <span className="rounded-full bg-clay/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.15em] text-clay">最佳</span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap gap-x-4 font-mono text-xs text-ink-soft">
          {rec.steps > 0 && <span>{rec.steps.toLocaleString()} 步</span>}
          {rec.distance > 0 && <span>{rec.distance.toFixed(2)} km</span>}
          {rec.duration > 0 && <span>{rec.duration} 分</span>}
        </div>
      </div>
      <span className="font-display text-xl tabular-nums text-ink-2 sm:text-2xl">
        {fmt(row.value)} <span className="font-mono text-[10px] text-ink-soft">{unit}</span>
      </span>
      <button
        onClick={() => deleteRecord(rec.id)}
        aria-label="删除"
        className="font-mono text-xs text-ink-soft opacity-0 transition-opacity hover:text-clay group-hover:opacity-100"
      >
        ✕
      </button>
    </li>
  );
}
