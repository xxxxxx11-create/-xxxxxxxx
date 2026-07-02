import PageHeader from "@/components/PageHeader";
import StickySectionNav from "@/components/StickySectionNav";
import WheelOfLife from "@/components/library/WheelOfLife";
import ReadingList from "@/components/library/ReadingList";
import QuoteArchive from "@/components/library/QuoteArchive";
import { MagneticButton } from "@/components/ui";
import { goHome } from "@/lib/router";

const NAV = [
  { cn: "平衡", en: "Wheel", id: "#wheel" },
  { cn: "书架", en: "Books", id: "#books" },
  { cn: "箴言", en: "Quotes", id: "#quotes" },
];

export default function LibraryPage() {
  return (
    <>
      <PageHeader
        index="书架 / The Library"
        latin="Wisdom & Maps"
        cnText="书架"
        title="读古人，"
        accent="量自己。"
        intro={
          <>
            一面照见自己的镜子：用「人生平衡轮」看看你在何处凹陷，
            从真实的书单里挑一本，再把一句箴言钉在心里。
            <span className="text-clay"> 成长，是站在巨人的肩上往前一步。</span>
          </>
        }
      />
      <StickySectionNav items={NAV} />

      <WheelOfLife />
      <ReadingList />
      <QuoteArchive />

      <section className="bg-paper px-5 py-20 text-center sm:px-10">
        <p className="font-display text-2xl italic text-ink-2">找到方向了？</p>
        <h2 className="mt-3 font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
          该 <span className="text-clay">动手</span> 了
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <MagneticButton
            onClick={() => (window.location.hash = "#/practice")}
            className="rounded-full bg-ink px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
          >
            进入修炼场 →
          </MagneticButton>
          <MagneticButton
            onClick={goHome}
            className="rounded-full border border-ink/30 px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-clay hover:text-clay"
          >
            返回首页
          </MagneticButton>
        </div>
      </section>
    </>
  );
}
