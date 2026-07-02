import PageHeader from "@/components/PageHeader";
import StickySectionNav from "@/components/StickySectionNav";
import HabitGrid from "@/components/practice/HabitGrid";
import Pomodoro from "@/components/practice/Pomodoro";
import Meditation from "@/components/practice/Meditation";
import Journal from "@/components/practice/Journal";
import { MagneticButton } from "@/components/ui";
import { goHome } from "@/lib/router";

const NAV = [
  { cn: "习惯", en: "Habits", id: "#habits" },
  { cn: "专注", en: "Focus", id: "#focus" },
  { cn: "冥想", en: "Meditate", id: "#meditate" },
  { cn: "夜思", en: "Journal", id: "#journal" },
];

export default function PracticePage() {
  return (
    <>
      <PageHeader
        index="修炼场 / The Dojo"
        latin="Daily Practice"
        cnText="修炼场"
        title="把方法，"
        accent="变成日常。"
        intro={
          <>
            这里是笃行的练功房——四个真实可用的工具，陪你把「知道」变成「做到」。
            <span className="text-clay"> 点亮习惯、守住专注、坐进冥想、写下夜思。</span>
            所有记录都只属于你自己，存在这台设备上。
          </>
        }
      />
      <StickySectionNav items={NAV} />

      <HabitGrid />
      <Pomodoro />
      <Meditation />
      <Journal />

      <section className="bg-paper px-5 py-20 text-center sm:px-10">
        <p className="font-display text-2xl italic text-ink-2">练完了吗？</p>
        <h2 className="mt-3 font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
          回到 <span className="text-clay">道理</span> 本身
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <MagneticButton
            onClick={goHome}
            className="rounded-full bg-ink px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
          >
            返回首页 →
          </MagneticButton>
          <MagneticButton
            onClick={() => (window.location.hash = "#/library")}
            className="rounded-full border border-ink/30 px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-clay hover:text-clay"
          >
            去书架
          </MagneticButton>
        </div>
      </section>
    </>
  );
}
