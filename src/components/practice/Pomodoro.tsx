import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { chime } from "@/lib/chime";
import { logRecord } from "@/lib/stats";

type Mode = "focus" | "short" | "long";

const PRESETS: Record<Mode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const MODE_META: Record<Mode, { cn: string; en: string }> = {
  focus: { cn: "深度专注", en: "Focus" },
  short: { cn: "短休", en: "Short Break" },
  long: { cn: "长休", en: "Long Break" },
};

const KEY = "duxing.focus.v1";
const todayKey = () => "duxing.focus." + new Date().toISOString().slice(0, 10);

type FocusLog = { date: string; sessions: number; minutes: number };
function readLog(): FocusLog {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FocusLog;
      if (parsed.date === todayKey()) return parsed;
    }
  } catch {
    /* ignore */
  }
  return { date: todayKey(), sessions: 0, minutes: 0 };
}

export default function Pomodoro() {
  const [mode, setMode] = useState<Mode>("focus");
  const [left, setLeft] = useState(PRESETS.focus);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<FocusLog>({ date: "", sessions: 0, minutes: 0 });
  const [cycle, setCycle] = useState(0);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const cycleRef = useRef(cycle);
  cycleRef.current = cycle;

  useEffect(() => setLog(readLog()), []);

  const switchMode = (m: Mode) => {
    setMode(m);
    setLeft(PRESETS[m]);
    setRunning(false);
  };

  // countdown
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // completion (fires exactly once when the clock hits 0)
  useEffect(() => {
    if (left !== 0) return;
    chime();
    setRunning(false);
    if (modeRef.current === "focus") {
      const next = readLog();
      next.sessions += 1;
      next.minutes += PRESETS.focus / 60;
      setLog(next);
      logRecord({ type: "focus", steps: 0, distance: 0, duration: PRESETS.focus / 60 });
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      const newCycle = cycleRef.current + 1;
      setCycle(newCycle);
      const nextMode: Mode = newCycle % 4 === 0 ? "long" : "short";
      setMode(nextMode);
      setLeft(PRESETS[nextMode]);
    } else {
      setMode("focus");
      setLeft(PRESETS.focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const reset = () => {
    setRunning(false);
    setLeft(PRESETS[mode]);
  };
  const skip = () => setLeft(0);

  const pct = ((PRESETS[mode] - left) / PRESETS[mode]) * 100;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <section id="focus" className="relative overflow-hidden bg-ink px-5 py-20 text-cream sm:px-10 sm:py-28">
      <span className="pointer-events-none absolute -left-4 top-8 select-none font-display text-[24vw] leading-none text-cream/[0.04]">
        专注
      </span>
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="B / 04" latin="Deep Work" cnText="深度专注" light />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] sm:text-[4vw]">
              二十五分钟，<span className="text-clay">只做一件事。</span>
            </h2>
          </div>
          <Reveal>
            <div className="text-right">
              <div className="font-display text-6xl leading-none text-clay tabular-nums">{log.sessions}</div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-cream/50">
                今日专注 · {log.minutes} 分钟
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
          <div className="flex justify-center">
            <div
              className="relative grid h-72 w-72 place-items-center rounded-full sm:h-80 sm:w-80"
              style={{ background: `conic-gradient(var(--color-clay) ${pct}%, rgba(243,237,223,0.08) 0)` }}
            >
              <div className="grid h-[86%] w-[86%] place-items-center rounded-full bg-ink">
                <div className="text-center">
                  <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-clay">
                    {MODE_META[mode].en}
                  </div>
                  <div className="mt-2 font-display text-7xl tabular-nums">{mm}:{ss}</div>
                  <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-cream/40">
                    {running ? "进行中" : "待开始"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PRESETS) as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  data-cursor="hover"
                  className={`rounded-full border px-5 py-2.5 font-cn text-sm transition-colors ${
                    mode === m
                      ? "border-clay bg-clay text-cream"
                      : "border-cream/20 text-cream/70 hover:border-cream"
                  }`}
                >
                  {MODE_META[m].cn}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setRunning((r) => !r)}
                data-cursor="hover"
                className="rounded-full bg-cream px-8 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-clay hover:text-cream"
              >
                {running ? "暂停" : "开始"}
              </button>
              <button
                onClick={reset}
                data-cursor="hover"
                className="rounded-full border border-cream/25 px-6 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream/70 transition-colors hover:border-cream"
              >
                重置
              </button>
              <button
                onClick={skip}
                data-cursor="hover"
                className="rounded-full border border-cream/25 px-6 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream/70 transition-colors hover:border-cream"
              >
                跳过 →
              </button>
            </div>

            <p className="mt-8 max-w-md text-sm leading-relaxed text-cream/60">
              专注一块，短暂休息，再专注。每完成四个专注，奖励自己一段长休。
              <span className="text-cream"> 心流，是被节奏带出来的，不是逼出来的。</span>
            </p>
            <div className="mt-4 flex gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-1.5 w-8 rounded-full ${
                    i < (cycle % 4 === 0 && cycle > 0 ? 4 : cycle % 4) ? "bg-clay" : "bg-cream/15"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
