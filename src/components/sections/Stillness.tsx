import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/smooth";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { stillness } from "@/data/content";
import { stillnessImage } from "@/data/images";

const PHASES = [
  { label: "吸气", en: "Inhale", scale: 1 },
  { label: "屏息", en: "Hold", scale: 1 },
  { label: "呼气", en: "Exhale", scale: 0.52 },
  { label: "屏息", en: "Hold", scale: 0.52 },
];
const PHASE_TIME = 4;

function BreathingWidget() {
  const circle = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [sec, setSec] = useState(PHASE_TIME);
  const [cycles, setCycles] = useState(0);

  useLayoutEffect(() => {
    gsap.set(circle.current, { scale: 0.55 });
  }, []);

  useEffect(() => {
    gsap.to(circle.current, {
      scale: PHASES[phase].scale,
      duration: running ? PHASE_TIME : 0.7,
      ease: "sine.inOut",
    });
  }, [phase, running]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSec((s) => {
        if (s > 1) return s - 1;
        setPhase((p) => {
          const next = (p + 1) % PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          return next;
        });
        return PHASE_TIME;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const reset = () => {
    setRunning(false);
    setPhase(0);
    setSec(PHASE_TIME);
    setCycles(0);
  };

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-none bg-ink p-7 text-cream sm:p-9">
      <div className="flex items-center justify-between">
        <SectionLabel index="04·A" latin="Box Breath" cnText="箱式呼吸" light />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/50">
          4 — 4 — 4 — 4
        </span>
      </div>

      <div className="relative grid place-items-center py-8">
        <div className="absolute h-56 w-56 rounded-full border border-cream/15" />
        <div className="absolute h-72 w-72 rounded-full border border-cream/[0.07]" />
        <div
          ref={circle}
          className="relative grid h-44 w-44 place-items-center rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgba(189,74,41,0.55), rgba(189,74,41,0.12))",
          }}
        >
          <div className="text-center">
            <div className="font-cn text-3xl">{PHASES[phase].label}</div>
            <div className="font-display text-5xl tabular-nums">{sec}</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/60">
          {PHASES[phase].en} · {cycles} 圈
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            data-cursor="hover"
            className="rounded-full bg-clay px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay-deep"
          >
            {running ? "暂停" : "开始"}
          </button>
          <button
            onClick={reset}
            data-cursor="hover"
            className="rounded-full border border-cream/25 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream/70 transition-colors hover:border-cream"
          >
            重置
          </button>
        </div>
      </div>
    </div>
  );
}

const TIMER_DURATION = 120;

function FocusTimer() {
  const [left, setLeft] = useState(TIMER_DURATION);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          setRunning(false);
          setDone((d) => d + 1);
          return TIMER_DURATION;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const pct = ((TIMER_DURATION - left) / TIMER_DURATION) * 100;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
      <div
        className="relative grid h-44 w-44 shrink-0 place-items-center rounded-full"
        style={{ background: `conic-gradient(var(--color-clay) ${pct}%, rgba(23,20,15,0.08) 0)` }}
      >
        <div className="grid h-[88%] w-[88%] place-items-center rounded-full bg-paper">
          <div className="text-center">
            <div className="font-display text-4xl tabular-nums text-ink">
              {mm}:{ss}
            </div>
            <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-ink-soft">
              {running ? "专注中" : "待开始"}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 text-center sm:text-left">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-clay">
          The 2-Minute Rule · 两分钟法则
        </p>
        <h3 className="mt-3 font-cn text-3xl leading-tight text-ink sm:text-4xl">
          只需两分钟，<br />
          <span className="text-clay">就开始那件事。</span>
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-2">
          阻力来自「开始」。把计时器按下，两分钟内只做这一件事——
          多半你会发现，停不下来的，是动力本身。
        </p>
        <div className="mt-5 flex items-center justify-center gap-3 sm:justify-start">
          <button
            onClick={() => setRunning((r) => !r)}
            data-cursor="hover"
            className="rounded-full bg-ink px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
          >
            {running ? "暂停" : left === TIMER_DURATION ? "开始两分钟" : "继续"}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setLeft(TIMER_DURATION);
            }}
            data-cursor="hover"
            className="rounded-full border border-ink/25 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-2 transition-colors hover:border-clay"
          >
            重置
          </button>
          <span className="font-mono text-[11px] text-ink-soft">已完成 {done} 次</span>
        </div>
      </div>
    </div>
  );
}

export default function Stillness() {
  const imgRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".s-parallax",
        { yPercent: -12 },
        {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: imgRef.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="stillness" className="relative overflow-hidden bg-paper px-5 py-24 sm:px-10 sm:py-36">
      <span className="pointer-events-none absolute -left-4 top-12 select-none font-display text-[24vw] leading-none text-ink/[0.04]">
        静
      </span>

      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="04 / 05" latin="Stillness" cnText="静" />
            <h2 className="mt-6 max-w-2xl font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
              心若止水，<br />
              <span className="text-clay">倒影自明。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              静，不是什么都不做，而是把注意力，从一千件事，收回一件事上。
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BreathingWidget />
          </div>

          <div className="relative h-64 overflow-hidden rounded-none bg-ink-3 lg:col-span-3 lg:h-auto">
            <div className="s-parallax absolute -inset-y-8 left-0 h-[130%] w-full">
              <img
                src={stillnessImage}
                alt="宁静的清晨湖面"
                loading="lazy"
                className="h-full w-full object-cover grayscale-[20%] sepia-[25%]"
              />
            </div>
            <div className="absolute inset-0 bg-clay/15 mix-blend-multiply" />
            <div className="absolute bottom-0 left-0 p-5 font-mono text-[10px] uppercase tracking-[0.25em] text-cream/80">
              Lake at dawn
            </div>
            <div ref={imgRef} className="absolute inset-0" />
          </div>

          <div className="lg:col-span-4">
            <ul className="flex flex-col divide-y divide-ink/10 border-y border-ink/10">
              {stillness.map((s, i) => (
                <Reveal key={s.en} delay={i * 0.06}>
                  <li className="group flex gap-5 py-5">
                    <span className="font-display text-xl text-clay">{s.no}</span>
                    <div>
                      <div className="flex items-baseline gap-2">
                        <h3 className="font-cn text-xl text-ink">{s.cn}</h3>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                          {s.en}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.body}</p>
                      <span className="mt-2 inline-block rounded-full border border-ink/15 px-3 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft">
                        {s.tag}
                      </span>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        {/* focus timer band */}
        <Reveal>
          <div className="mt-5 border border-ink/10 bg-paper-2 p-7 sm:p-12">
            <FocusTimer />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
