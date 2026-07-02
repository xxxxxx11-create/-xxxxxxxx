import { useEffect, useState } from "react";
import { consumePendingSection } from "@/lib/router";
import { scrollTo } from "@/lib/smooth";
import ParallaxOpening from "@/components/ParallaxOpening";
import Intro from "@/components/sections/Intro";
import Rhythm from "@/components/sections/Rhythm";
import Movement from "@/components/sections/Movement";
import Stillness from "@/components/sections/Stillness";
import Gallery from "@/components/sections/Gallery";
import Principles from "@/components/sections/Principles";
import Philosophy from "@/components/sections/Philosophy";
import Commit from "@/components/sections/Commit";
import Discover from "@/components/sections/Discover";

const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

function TodayStrip() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);
  const dateStr = `${now.getFullYear()} · ${now.getMonth() + 1}月${now.getDate()}日`;
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return (
    <div className="border-b border-ink/10 bg-paper px-5 py-3.5 sm:px-10">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">
        <span>{dateStr} · {WEEKDAYS[now.getDay()]}</span>
        <span className="text-clay">{hh}:{mm} — 此刻，就是练习</span>
        <span className="hidden sm:inline">动 · 静 · 行</span>
      </div>
    </div>
  );
}

export default function Home({ entered }: { entered: boolean }) {
  useEffect(() => {
    const s = consumePendingSection();
    if (s) {
      const t = window.setTimeout(() => scrollTo(s), 90);
      return () => window.clearTimeout(t);
    }
  }, []);

  return (
    <>
      <ParallaxOpening entered={entered} />
      <TodayStrip />
      <Intro />
      <Rhythm />
      <Movement />
      <Stillness />
      <Gallery />
      <Principles />
      <Philosophy />
      <Commit />
      <Discover />
    </>
  );
}
