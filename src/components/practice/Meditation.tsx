import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { chime, tick } from "@/lib/chime";
import { logRecord } from "@/lib/stats";

const DURATIONS = [5, 10, 15, 20, 30];
const KEY = "duxing.meditate.v1";
const todayKey = () => "duxing.meditate." + new Date().toISOString().slice(0, 10);

export default function Meditation() {
  const [mins, setMins] = useState(10);
  const [left, setLeft] = useState(600);
  const [running, setRunning] = useState(false);
  const [bellEvery, setBellEvery] = useState(0);
  const [finished, setFinished] = useState(false);
  const [count, setCount] = useState(0);

  const runningRef = useRef(running);
  runningRef.current = running;
  const totalRef = useRef(mins * 60);
  totalRef.current = mins * 60;
  const bellRef = useRef(bellEvery);
  bellRef.current = bellEvery;
  const lastBellRef = useRef(-1);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw) as { date: string; count: number };
        if (p.date === todayKey()) setCount(p.count);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const pick = (m: number) => {
    setMins(m);
    setLeft(m * 60);
    setRunning(false);
    setFinished(false);
    lastBellRef.current = -1;
  };

  // countdown
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // reacts to each second: interval bell + completion
  useEffect(() => {
    if (left <= 0) {
      if (!finished) {
        chime([392, 523.25, 659.25, 783.99]);
        setRunning(false);
        setFinished(true);
        const c = count + 1;
        setCount(c);
        logRecord({ type: "meditate", steps: 0, distance: 0, duration: Math.round(totalRef.current / 60) });
        try {
          localStorage.setItem(KEY, JSON.stringify({ date: todayKey(), count: c }));
        } catch {
          /* ignore */
        }
      }
      return;
    }
    if (runningRef.current && bellRef.current > 0) {
      const elapsed = totalRef.current - left;
      const slot = Math.floor(elapsed / (bellRef.current * 60));
      if (elapsed > 0 && elapsed % (bellRef.current * 60) === 0 && slot !== lastBellRef.current) {
        lastBellRef.current = slot;
        tick(740);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const reset = () => {
    setRunning(false);
    setLeft(mins * 60);
    setFinished(false);
    lastBellRef.current = -1;
  };

  const total = mins * 60;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <section id="meditate" className="relative overflow-hidden bg-paper px-5 py-20 sm:px-10 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-0">
        <div className="animate-drift absolute right-[-4rem] top-10 h-72 w-72 rounded-full bg-moss/15 blur-3xl" />
      </div>
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="C / 04" latin="Meditation" cnText="冥想钟" />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
              坐下，<span className="text-clay">世界自然会安静。</span>
            </h2>
          </div>
          <Reveal>
            <div className="text-right">
              <div className="font-display text-6xl leading-none text-clay tabular-nums">{count}</div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
                今日静坐
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
          <div className="flex justify-center">
            <div className="relative grid h-72 w-72 place-items-center sm:h-80 sm:w-80">
              <div className="absolute h-full w-full rounded-full border border-ink/10" />
              <div className="absolute h-[78%] w-[78%] rounded-full border border-ink/[0.07]" />
              <div
                className="relative grid h-[70%] w-[70%] place-items-center rounded-full transition-transform duration-[4000ms] ease-in-out"
                style={{
                  transform: running ? "scale(1.12)" : "scale(0.92)",
                  background:
                    "radial-gradient(circle at 38% 32%, rgba(79,97,73,0.4), rgba(189,74,41,0.18))",
                }}
              >
                <div className="text-center">
                  <div className="font-display text-6xl tabular-nums text-ink">{mm}:{ss}</div>
                  {finished && <div className="mt-1 font-cn text-sm text-clay">做完了，慢慢回来</div>}
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink-soft">时长</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => pick(d)}
                  data-cursor="hover"
                  className={`rounded-full border px-5 py-2.5 font-cn text-sm transition-colors ${
                    mins === d ? "border-clay bg-clay text-cream" : "border-ink/20 text-ink-2 hover:border-clay"
                  }`}
                >
                  {d} 分钟
                </button>
              ))}
            </div>

            <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.3em] text-ink-soft">间歇钟声</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[0, 1, 2, 3].map((b) => (
                <button
                  key={b}
                  onClick={() => setBellEvery(b)}
                  data-cursor="hover"
                  className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors ${
                    bellEvery === b ? "border-ink bg-ink text-cream" : "border-ink/20 text-ink-soft hover:border-ink"
                  }`}
                >
                  {b === 0 ? "关" : `${b} 分`}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setFinished(false);
                  setRunning((r) => !r);
                }}
                data-cursor="hover"
                className="rounded-full bg-ink px-8 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
              >
                {running ? "暂停" : left === total && !finished ? "开始静坐" : "继续"}
              </button>
              <button
                onClick={reset}
                data-cursor="hover"
                className="rounded-full border border-ink/25 px-6 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink-2 transition-colors hover:border-clay"
              >
                重置
              </button>
            </div>
            <p className="mt-7 max-w-md text-sm leading-relaxed text-ink-2">
              不必清空念头。只需把注意力放在呼吸上——走神了，就温柔地回来。
              <span className="text-clay">每回来一次，心就强壮一次。</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
