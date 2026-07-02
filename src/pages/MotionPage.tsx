import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StickySectionNav from "@/components/StickySectionNav";
import Pedometer, { type NewActivity } from "@/components/motion/Pedometer";
import ActivityTracker, { type Activity } from "@/components/motion/ActivityTracker";
import { MagneticButton } from "@/components/ui";
import { navigate } from "@/lib/router";
import { logRecord } from "@/lib/stats";

const KEY = "duxing.motion.v1";
const todayStr = () => new Date().toISOString().slice(0, 10);

const NAV = [
  { cn: "计步", en: "Steps", id: "#pedometer" },
  { cn: "记录", en: "Log", id: "#log" },
];

export default function MotionPage() {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setActivities(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(activities));
    } catch {
      /* ignore */
    }
  }, [activities]);

  const addActivity = (a: NewActivity) => {
    // Each recorded activity enters the real-time leaderboard.
    logRecord({ type: a.type, steps: a.steps, distance: a.distance, duration: a.duration });
    setActivities((p) => [
      {
        id: Math.random().toString(36).slice(2),
        date: todayStr(),
        ts: Date.now(),
        type: a.type,
        distance: a.distance,
        duration: a.duration,
        steps: a.steps,
        note: a.note,
      },
      ...p,
    ]);
  };

  const removeActivity = (id: string) =>
    setActivities((p) => p.filter((x) => x.id !== id));

  return (
    <>
      <PageHeader
        index="运动记录 / Motion"
        latin="Move & Measure"
        cnText="运动记录"
        title="迈出去，"
        accent="再量一量。"
        intro={
          <>
            身体是用来动的。这里有两件趁手的工具——开实时计步陪你走路，
            <span className="text-clay"> 或手动记下一次跑步与散步。</span>
            每一公里、每一步，都会汇成你这周的样子。所有数据只存在本机。
          </>
        }
      />
      <StickySectionNav items={NAV} />

      <Pedometer onCommit={addActivity} />
      <ActivityTracker activities={activities} onAdd={addActivity} onRemove={removeActivity} />

      <section className="bg-paper px-5 py-20 text-center sm:px-10">
        <p className="font-display text-2xl italic text-ink-2">动够了？</p>
        <h2 className="mt-3 font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
          找点 <span className="text-clay">动力</span>
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <MagneticButton
            onClick={() => navigate("motivate")}
            className="rounded-full bg-ink px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
          >
            去看励志视频 →
          </MagneticButton>
          <MagneticButton
            onClick={() => navigate("")}
            className="rounded-full border border-ink/30 px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-clay hover:text-clay"
          >
            返回首页
          </MagneticButton>
        </div>
      </section>
    </>
  );
}
