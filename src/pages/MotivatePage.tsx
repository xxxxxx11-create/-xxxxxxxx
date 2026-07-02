import { useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StickySectionNav from "@/components/StickySectionNav";
import VideoPlayer from "@/components/motivate/VideoPlayer";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import { MagneticButton } from "@/components/ui";
import { allQuotes, dailyQuoteIndex } from "@/data/library";
import { navigate } from "@/lib/router";

const NAV = [
  { cn: "视频", en: "Watch", id: "#watch" },
  { cn: "箴言", en: "Speak", id: "#speak" },
];

function SpeakQuote() {
  const di = useMemo(() => dailyQuoteIndex(allQuotes.length), []);
  const [idx, setIdx] = useState(di);
  const [speaking, setSpeaking] = useState(false);
  const q = allQuotes[idx];

  const speak = () => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(`${q.cn}。${q.author}。`);
      u.lang = "zh-CN";
      u.rate = 0.9;
      u.pitch = 1;
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
      setSpeaking(true);
    } catch {
      setSpeaking(false);
    }
  };
  const stop = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };
  const next = () => {
    stop();
    setIdx((i) => (i + 1) % allQuotes.length);
  };

  return (
    <section id="speak" className="relative overflow-hidden bg-paper-2 px-5 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-[1100px]">
        <div className="text-center">
          <div className="flex justify-center">
            <SectionLabel index="B / 02" latin="Read Aloud" cnText="念出来" />
          </div>
          <h2 className="mt-6 font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
            让它 <span className="text-clay">念给你听。</span>
          </h2>
        </div>

        <Reveal>
          <div className="relative mx-auto mt-12 max-w-2xl border border-ink/15 bg-paper p-8 text-center sm:p-12">
            <span className="absolute -left-1 -top-10 select-none font-display text-[8rem] leading-none text-clay/20">
              “
            </span>
            <p className="balance font-cn text-[5vw] font-light leading-[1.4] text-ink sm:text-[2.4vw]">
              {q.cn}
            </p>
            <p className="mt-6 font-display text-xl italic text-clay">{q.author}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">{q.source}</p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={speaking ? stop : speak}
                data-cursor="hover"
                className="rounded-full bg-ink px-7 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
              >
                {speaking ? "停止" : "念出来"}
              </button>
              <button
                onClick={next}
                data-cursor="hover"
                className="rounded-full border border-ink/25 px-6 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-ink-2 transition-colors hover:border-clay"
              >
                换一句 →
              </button>
            </div>
          </div>
        </Reveal>
        <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
          使用浏览器内置语音合成 · 中文朗读
        </p>
      </div>
    </section>
  );
}

export default function MotivatePage() {
  return (
    <>
      <PageHeader
        index="励志 / Motivate"
        latin="Fuel the Fire"
        cnText="励志"
        title="没电了？"
        accent="来充一会儿。"
        intro={
          <>
            动力是会耗尽的——这不丢人。这里是一口充电站：看一段能让你起鸡皮疙瘩的视频，
            <span className="text-clay"> 或让一句老话念给你听。</span>
            充完，回到该做的事上。
          </>
        }
      />
      <StickySectionNav items={NAV} />

      <VideoPlayer />
      <SpeakQuote />

      <section className="bg-paper px-5 py-20 text-center sm:px-10">
        <p className="font-display text-2xl italic text-ink-2">充好电了？</p>
        <h2 className="mt-3 font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
          该 <span className="text-clay">动起来</span> 了
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <MagneticButton
            onClick={() => navigate("motion")}
            className="rounded-full bg-ink px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
          >
            去记录一次运动 →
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
