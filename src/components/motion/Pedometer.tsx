import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { Pedometer as Engine, type StepStats } from "@/lib/pedometer";

export type NewActivity = {
  type: "walk" | "run" | "bike" | "strength";
  distance: number;
  duration: number;
  steps: number;
  note?: string;
};

const fmtMs = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/* Live pedometer using the dynamic-threshold engine in lib/pedometer.
   Works on iOS (with permission) and Android via DeviceMotion. */
export default function Pedometer({ onCommit }: { onCommit: (a: NewActivity) => void }) {
  const [stats, setStats] = useState<StepStats>({
    steps: 0, walkSteps: 0, runSteps: 0, distance: 0, calories: 0, cadence: 0, pace: 0, activity: "idle", durationMs: 0,
  });
  const [running, setRunning] = useState(false);
  const [supported, setSupported] = useState(true);
  const [msg, setMsg] = useState("");
  const engineRef = useRef<Engine | null>(null);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (typeof DeviceMotionEvent === "undefined") {
      setSupported(false);
      setMsg("此浏览器不支持运动传感器，请在下方手动记录活动。");
    }
  }, []);

  const handleMotion = useCallback((e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null || a.y == null || a.z == null) return;
    engineRef.current?.feed(a.x, a.y, a.z, Date.now());
  }, []);

  const start = async () => {
    const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DME.requestPermission === "function") {
      try {
        const res = await DME.requestPermission();
        if (res !== "granted") {
          setMsg("未授权动作传感器，无法实时计步。可手动记录。");
          return;
        }
      } catch {
        setMsg("请求权限失败，可手动记录。");
        return;
      }
    }
    const engine = new Engine({ heightCm: 170 });
    let lastUi = 0;
    engine.onChange = (s) => {
      const now = s.durationMs;
      // throttle React updates to ~8fps to avoid mobile jank
      if (now - lastUi > 120) {
        lastUi = now;
        setStats({ ...s });
      }
    };
    engineRef.current = engine;
    startTimeRef.current = Date.now();
    setMsg("计步中… 把手机带上身，开始行走或慢跑。");
    window.addEventListener("devicemotion", handleMotion as EventListener);
    setRunning(true);
  };

  const stop = () => {
    window.removeEventListener("devicemotion", handleMotion as EventListener);
    setRunning(false);
    setMsg("");
  };

  useEffect(
    () => () => window.removeEventListener("devicemotion", handleMotion as EventListener),
    [handleMotion]
  );

  const reset = () => {
    stop();
    engineRef.current?.reset();
    setStats({
      steps: 0, walkSteps: 0, runSteps: 0, distance: 0, calories: 0, cadence: 0, pace: 0, activity: "idle", durationMs: 0,
    });
  };

  const commit = () => {
    if (stats.steps < 3) return;
    const type = stats.runSteps > stats.walkSteps ? "run" : "walk";
    const activity: NewActivity = {
      type,
      distance: +(stats.distance / 1000).toFixed(2),
      duration: Math.round(stats.durationMs / 60000),
      steps: stats.steps,
      note: type === "run" ? "实时跑步" : "实时计步",
    };
    // Stats are accumulated centrally in onCommit (addActivity) to avoid
    // double-counting when logging from the pedometer vs manual form.
    onCommit(activity);
    reset();
  };

  const actLabel = stats.activity === "run" ? "跑步中" : stats.activity === "walk" ? "步行中" : "静止";
  const actColor = stats.activity === "run" ? "text-clay" : stats.activity === "walk" ? "text-gold" : "text-cream/40";

  return (
    <section id="pedometer" className="relative overflow-hidden bg-ink px-5 py-20 text-cream sm:px-10 sm:py-28">
      <span className="pointer-events-none absolute -left-4 top-8 select-none font-display text-[24vw] leading-none text-cream/[0.04]">
        计步
      </span>
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="A / 02" latin="Live Step Counter" cnText="实时计步" light />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] sm:text-[4vw]">
              每一步，<span className="text-clay">都算数。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-cream/60">
              开启传感器，把手机带上身。算法会自动分辨步行与慢跑，实时算出步频、里程与配速。
              <span className="text-cream/40"> · 走完点「记入」</span>
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
          <div className="flex justify-center">
            <div className="relative grid h-72 w-72 place-items-center rounded-full border border-cream/15 sm:h-80 sm:w-80">
              <div className="absolute h-[78%] w-[78%] rounded-full border border-cream/[0.07]" />
              {running && (
                <span
                  className="absolute h-[92%] w-[92%] animate-ping rounded-full border"
                  style={{ borderColor: stats.activity === "run" ? "rgba(189,74,41,0.5)" : "rgba(243,237,223,0.18)" }}
                />
              )}
              <div className="text-center">
                <div className={`font-mono text-[10px] uppercase tracking-[0.3em] ${actColor}`}>{actLabel}</div>
                <div className="font-display text-7xl tabular-nums text-cream sm:text-8xl">{stats.steps}</div>
                <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-cream/45">
                  步 · {fmtMs(stats.durationMs)}
                </div>
              </div>
            </div>
          </div>

          <div>
            {!supported && (
              <p className="mb-5 rounded-md border border-cream/15 bg-cream/[0.04] p-4 text-sm leading-relaxed text-cream/70">
                {msg}
              </p>
            )}
            {/* live readouts */}
            <div className="grid grid-cols-2 gap-px overflow-hidden border border-cream/10 sm:grid-cols-4">
              {[
                { v: (stats.distance / 1000).toFixed(2), u: "公里" },
                { v: String(stats.cadence), u: "步/分" },
                { v: stats.pace > 0 ? stats.pace.toFixed(1) : "—", u: "分/公里" },
                { v: stats.calories.toFixed(0), u: "千卡" },
              ].map((s, i) => (
                <div key={i} className="bg-ink p-4 text-center">
                  <div className="font-display text-2xl text-clay tabular-nums sm:text-3xl">{s.v}</div>
                  <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-cream/45">{s.u}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/55">
              <span>步行 {stats.walkSteps} 步</span>
              <span>慢跑 {stats.runSteps} 步</span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={running ? stop : start}
                disabled={!supported}
                data-cursor="hover"
                className="rounded-full bg-cream px-8 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-clay hover:text-cream disabled:opacity-40"
              >
                {running ? "停止" : "开始计步"}
              </button>
              <button
                onClick={reset}
                data-cursor="hover"
                className="rounded-full border border-cream/25 px-6 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream/70 transition-colors hover:border-cream"
              >
                清零
              </button>
              <button
                onClick={commit}
                disabled={stats.steps < 3}
                data-cursor="hover"
                className="rounded-full border border-clay/60 px-6 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-clay transition-colors hover:bg-clay hover:text-cream disabled:opacity-30"
              >
                记入今日
              </button>
            </div>
            {msg && supported && (
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-cream/45">{msg}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
