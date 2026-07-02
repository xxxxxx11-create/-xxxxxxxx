import { useEffect, useMemo, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { wheelDomains } from "@/data/library";

const KEY = "duxing.wheel.v1";
const N = wheelDomains.length;
const CX = 220;
const CY = 220;
const R = 150;

const pt = (i: number, radius: number) => {
  const angle = (-90 + (360 / N) * i) * (Math.PI / 180);
  return [CX + radius * Math.cos(angle), CY + radius * Math.sin(angle)];
};

export default function WheelOfLife() {
  const [scores, setScores] = useState<number[]>(() => new Array(N).fill(5));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (Array.isArray(p) && p.length === N) setScores(p);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(scores));
    } catch {
      /* ignore */
    }
  }, [scores]);

  const setScore = (i: number, v: number) =>
    setScores((p) => p.map((s, idx) => (idx === i ? v : s)));

  const polygon = useMemo(
    () => scores.map((s, i) => pt(i, (s / 10) * R).join(",")).join(" "),
    [scores]
  );

  const rings = [0.25, 0.5, 0.75, 1];
  const avg = (scores.reduce((a, b) => a + b, 0) / N).toFixed(1);
  const lowestIdx = scores.indexOf(Math.min(...scores));

  return (
    <section id="wheel" className="relative overflow-hidden bg-paper px-5 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="A / 03" latin="Wheel of Life" cnText="人生平衡轮" />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
              看清，<span className="text-clay">你在哪里失衡。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              给生活八个维度打分。圆满之处不必骄傲，凹陷之处，才是该用力的方向。
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
          {/* radar */}
          <Reveal>
            <div className="flex justify-center">
              <svg viewBox="0 0 440 440" className="h-auto w-full max-w-[420px] px-4" style={{ overflow: "visible" }}>
                {/* rings */}
                {rings.map((r, i) => (
                  <polygon
                    key={i}
                    points={wheelDomains
                      .map((_, idx) => pt(idx, R * r).join(","))
                      .join(" ")}
                    fill="none"
                    stroke="#17140f"
                    strokeOpacity={i === rings.length - 1 ? 0.18 : 0.07}
                    strokeWidth={1}
                  />
                ))}
                {/* axes */}
                {wheelDomains.map((_, i) => {
                  const [x, y] = pt(i, R);
                  return (
                    <line
                      key={i}
                      x1={CX}
                      y1={CY}
                      x2={x}
                      y2={y}
                      stroke="#17140f"
                      strokeOpacity={0.07}
                    />
                  );
                })}
                {/* score polygon */}
                <polygon
                  points={polygon}
                  fill="rgba(189,74,41,0.22)"
                  stroke="#bd4a29"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                {scores.map((s, i) => {
                  const [x, y] = pt(i, (s / 10) * R);
                  return <circle key={i} cx={x} cy={y} r={4} fill="#bd4a29" />;
                })}
                {/* labels */}
                {wheelDomains.map((d, i) => {
                  const [x, y] = pt(i, R * 1.18);
                  const anchor = Math.abs(x - CX) < 12 ? "middle" : x > CX ? "start" : "end";
                  return (
                    <text
                      key={d.key}
                      x={x}
                      y={y}
                      textAnchor={anchor as "middle" | "start" | "end"}
                      dominantBaseline="middle"
                      className="font-cn"
                      style={{ fontSize: 17, fill: "#242019" }}
                    >
                      {d.cn}
                    </text>
                  );
                })}
              </svg>
            </div>
          </Reveal>

          {/* sliders + insight */}
          <div>
            <div className="mb-6 flex items-baseline gap-4 border-b border-ink/12 pb-4">
              <div>
                <div className="font-display text-5xl text-clay tabular-nums">{avg}</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                  综合满意度 / 10
                </div>
              </div>
            </div>
            <p className="mb-6 font-display text-lg italic leading-relaxed text-ink-2">
              最凹陷的是 <span className="text-clay">{wheelDomains[lowestIdx].cn}</span>。
              {wheelDomains[lowestIdx].nudge}
            </p>

            <ul className="flex flex-col gap-3">
              {wheelDomains.map((d, i) => (
                <li key={d.key} className="flex items-center gap-4">
                  <span className="w-16 shrink-0 font-cn text-base text-ink">{d.cn}</span>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={scores[i]}
                    onChange={(e) => setScore(i, Number(e.target.value))}
                    data-cursor="hover"
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-ink/15"
                    style={{ accentColor: "#bd4a29" }}
                  />
                  <span className="w-6 text-right font-display text-lg tabular-nums text-clay">
                    {scores[i]}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
              拖动滑块 · 你的评分仅存于本设备
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
