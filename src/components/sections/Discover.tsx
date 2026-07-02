import { Reveal } from "@/components/Reveal";
import { SectionLabel, MagneticButton } from "@/components/ui";
import { navigate } from "@/lib/router";

const CARDS = [
  {
    page: "practice",
    index: "PAGE 02",
    latin: "The Dojo",
    cn: "修炼场",
    title: "四个日常工具，",
    accent: "陪你做到。",
    desc: "把道理变成动作的地方。所有记录只属于你，存在本机——不联网，不上传。",
    tools: [
      { n: "01", cn: "习惯修炼场", s: "七天网格 · 连续打卡" },
      { n: "02", cn: "深度专注", s: "番茄钟 · 25/5 节奏" },
      { n: "03", cn: "冥想钟", s: "间歇钟声 · 心流" },
      { n: "04", cn: "夜思录", s: "斯多葛三行复盘" },
    ],
    dark: false,
  },
  {
    page: "library",
    index: "PAGE 03",
    latin: "The Library",
    cn: "书架",
    title: "一面镜子，",
    accent: "照见失衡与方向。",
    desc: "成长是站在前人肩上往前一步。看清自己，挑一本书，钉一句箴言在心里。",
    tools: [
      { n: "01", cn: "人生平衡轮", s: "八维自评雷达" },
      { n: "02", cn: "真实书单", s: "12 本 · 可标记已读" },
      { n: "03", cn: "箴言库", s: "每日一言" },
    ],
    dark: true,
  },
  {
    page: "motion",
    index: "PAGE 04",
    latin: "Move & Measure",
    cn: "运动记录",
    title: "迈出去，",
    accent: "再量一量。",
    desc: "身体是用来动的。开实时计步陪你走路，或记下一次跑步与散步。每一步，都汇成这一周。",
    tools: [
      { n: "01", cn: "实时计步", s: "DeviceMotion · 实验性" },
      { n: "02", cn: "活动记录", s: "跑 · 走 · 骑 · 力量" },
      { n: "03", cn: "本周里程", s: "近 7 日柱状图" },
    ],
    dark: false,
  },
  {
    page: "motivate",
    index: "PAGE 05",
    latin: "Fuel the Fire",
    cn: "励志视频",
    title: "没电了？",
    accent: "来充一会儿。",
    desc: "动力会耗尽，这不丢人。看一段视频，或让一句老话念给你听——充完，回到该做的事上。",
    tools: [
      { n: "01", cn: "励志视频", s: "精选 · 可播放" },
      { n: "02", cn: "自定义链接", s: "粘贴任意 YouTube" },
      { n: "03", cn: "念出来", s: "语音合成 · 中文" },
    ],
    dark: true,
  },
];

export default function Discover() {
  return (
    <section className="relative overflow-hidden bg-paper px-5 py-24 sm:px-10 sm:py-32">
      <span className="pointer-events-none absolute -left-4 top-10 select-none font-display text-[24vw] leading-none text-ink/[0.04]">
        工具
      </span>
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="MORE" latin="Go Deeper" cnText="更多修炼" />
            <h2 className="mt-6 max-w-2xl font-cn text-[10vw] font-medium leading-[0.95] text-ink sm:text-[5vw]">
              不止是阅读，<br />
              <span className="text-clay">更要动手。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              两个专门的页面，把笃行从「看」变成「练」。先进修炼场动手，再去书架找方向。
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {CARDS.map((c, ci) => (
            <Reveal key={c.page} delay={ci * 0.1}>
              <article
                className={`group flex h-full flex-col p-8 sm:p-10 ${
                  c.dark ? "bg-ink text-cream" : "border border-ink/12 bg-paper-2 text-ink"
                }`}
              >
                <div className="flex items-center justify-between">
                  <SectionLabel
                    index={c.index}
                    latin={c.latin}
                    cnText={c.cn}
                    light={c.dark}
                  />
                  <span
                    className={`font-cn text-6xl leading-none ${
                      c.dark ? "text-cream/15" : "text-ink/10"
                    }`}
                  >
                    {c.cn}
                  </span>
                </div>

                <h3 className={`mt-7 font-cn text-[7vw] font-medium leading-[0.95] sm:text-[3vw] ${c.dark ? "text-cream" : "text-ink"}`}>
                  {c.title} <span className="text-clay">{c.accent}</span>
                </h3>
                <p className={`mt-4 max-w-md text-sm leading-relaxed ${c.dark ? "text-cream/65" : "text-ink-2"}`}>
                  {c.desc}
                </p>

                <ul className="mt-7 flex flex-col gap-px overflow-hidden">
                  {c.tools.map((t) => (
                    <li
                      key={t.n}
                      className={`flex items-baseline gap-4 py-3 ${
                        c.dark ? "border-t border-cream/10" : "border-t border-ink/10"
                      }`}
                    >
                      <span className="font-mono text-xs text-clay">{t.n}</span>
                      <span className={`font-cn text-lg ${c.dark ? "text-cream" : "text-ink"}`}>
                        {t.cn}
                      </span>
                      <span
                        className={`ml-auto font-mono text-[10px] uppercase tracking-[0.15em] ${
                          c.dark ? "text-cream/45" : "text-ink-soft"
                        }`}
                      >
                        {t.s}
                      </span>
                    </li>
                  ))}
                </ul>

                <MagneticButton
                  onClick={() => navigate(c.page)}
                  className={`mt-8 inline-flex w-fit items-center gap-3 rounded-full px-7 py-4 font-mono text-[12px] uppercase tracking-[0.2em] transition-colors ${
                    c.dark
                      ? "bg-cream text-ink hover:bg-clay hover:text-cream"
                      : "bg-ink text-cream hover:bg-clay"
                  }`}
                >
                  进入{c.cn}
                  <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </MagneticButton>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
