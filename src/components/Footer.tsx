import { SectionLabel, MagneticButton } from "@/components/ui";
import { goHome, goSection, navigate } from "@/lib/router";

export default function Footer() {
  return (
    <footer className="grain relative overflow-hidden bg-ink text-cream">
      <div className="border-y border-cream/10 py-7 text-center">
        <p className="font-display text-2xl italic text-cream/70 sm:text-3xl">
          自律，不是与自己为敌 — <span className="text-clay">而是回到自己。</span>
        </p>
      </div>

      <div className="mx-auto max-w-[1500px] px-5 py-16 sm:px-10 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="FIN" latin="Du·Xing" cnText="笃行" light />
            <h2 className="mt-6 font-cn text-[14vw] font-medium leading-[0.85] sm:text-[7vw]">
              回到<br />
              <span className="text-clay">自己。</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/60">
              一份关于动与静、晨与暮的练习。不为速成，只为长成。
              明天醒来时，愿你还记得今天许下的那件小事。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/40">首页章节</p>
              <ul className="mt-5 space-y-3">
                {[
                  ["节律", "#rhythm"],
                  ["动", "#movement"],
                  ["静", "#stillness"],
                  ["习", "#practice"],
                  ["哲", "#philosophy"],
                ].map(([cn, href]) => (
                  <li key={href}>
                    <button
                      onClick={() => goSection(href)}
                      data-cursor="hover"
                      className="font-cn text-lg text-cream/80 transition-colors hover:text-clay"
                    >
                      {cn}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/40">工具</p>
              <ul className="mt-5 space-y-3">
                {[
                  ["修炼场", "practice"],
                  ["书架", "library"],
                  ["运动记录", "motion"],
                  ["励志视频", "motivate"],
                  ["排行榜", "leaderboard"],
                  ["登录注册", "auth"],
                ].map(([cn, page]) => (
                  <li key={page}>
                    <button
                      onClick={() => navigate(page)}
                      data-cursor="hover"
                      className="font-cn text-lg text-cream/80 transition-colors hover:text-clay"
                    >
                      {cn}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.3em] text-cream/40">练习</p>
              <ul className="mt-5 space-y-3 font-sans text-sm text-cream/60">
                <li>箱式呼吸 · 4-4-4-4</li>
                <li>番茄专注 · 25/5</li>
                <li>冥想钟</li>
                <li>夜思三行</li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/40">出处</p>
              <ul className="mt-5 space-y-3 font-sans text-sm text-cream/60">
                <li>哲学 — Marcus Aurelius, Seneca, Epictetus</li>
                <li>方法 — James Clear《原子习惯》</li>
                <li>方法 — BJ Fogg《微小习惯》</li>
                <li>影像 — Pexels 摄影师</li>
                <li>字体 — Fraunces · Instrument Sans</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-cream/10 pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/40">
            © MMXXVI 笃行 DU·XING — Crafted with intent.
          </p>
          <MagneticButton
            onClick={goHome}
            className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-cream/80 transition-colors hover:border-clay hover:text-clay"
          >
            回到顶部 ↑
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
}
