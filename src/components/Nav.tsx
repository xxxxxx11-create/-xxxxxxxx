import { useEffect, useRef, useState } from "react";
import { goHome, goSection, navigate, useRoute } from "@/lib/router";
import { MagneticButton } from "@/components/ui";
import { useAuth } from "@/lib/useAuth";
import { logout } from "@/lib/auth";

const SECTIONS = [
  { cn: "节律", en: "Rhythm", id: "#rhythm" },
  { cn: "动", en: "Move", id: "#movement" },
  { cn: "静", en: "Still", id: "#stillness" },
  { cn: "习", en: "Practice", id: "#practice" },
  { cn: "哲", en: "Stoic", id: "#philosophy" },
];

const ROUTES = [
  { cn: "修炼场", en: "Dojo", page: "practice" },
  { cn: "书架", en: "Library", page: "library" },
  { cn: "运动", en: "Motion", page: "motion" },
  { cn: "励志", en: "Motivate", page: "motivate" },
  { cn: "榜单", en: "Ranks", page: "leaderboard" },
];

export default function Nav({ entered }: { entered: boolean }) {
  const page = useRoute();
  const session = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const acctMenu = useRef<HTMLDivElement>(null);
  const acctBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close account menu on outside click
  useEffect(() => {
    if (!acctOpen) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (acctMenu.current && !acctMenu.current.contains(t) && acctBtn.current && !acctBtn.current.contains(t)) {
        setAcctOpen(false);
      }
    };
    window.addEventListener("mousedown", onDoc);
    return () => window.removeEventListener("mousedown", onDoc);
  }, [acctOpen]);

  const goRoute = (p: string) => {
    setOpen(false);
    navigate(p);
  };
  const goSec = (id: string) => {
    setOpen(false);
    goSection(id);
  };

  // Light text when over a dark background (Home hero, or the auth page).
  const lightMode = (page === "" && !scrolled) || page === "auth";
  const tx = lightMode ? "text-cream" : "text-ink";
  const txSoft = lightMode ? "text-cream/60" : "text-ink-soft";
  const txSoftHov = lightMode ? "text-cream/75 group-hover:text-clay" : "text-ink-soft group-hover:text-clay";
  const divider = lightMode ? "bg-cream/20" : "bg-ink/15";
  const ctaCls = lightMode
    ? "hidden overflow-hidden rounded-full border border-cream/40 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay hover:text-cream sm:inline-block"
    : "hidden overflow-hidden rounded-full border border-ink/30 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-clay hover:bg-clay hover:text-cream sm:inline-block";
  const burger = lightMode || open ? "bg-cream" : "bg-ink";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-all duration-700 ${
          entered ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0"
        } ${scrolled ? "bg-paper/80 backdrop-blur-md paper-edge" : ""}`}
      >
        <div className="flex items-center justify-between px-5 py-4 sm:px-10">
          <button onClick={goHome} className="group flex items-baseline gap-2" data-cursor="hover">
            <span className={`font-cn text-2xl leading-none ${tx}`}>笃行</span>
            <span className={`font-mono text-[10px] uppercase tracking-[0.3em] transition-colors group-hover:text-clay ${txSoft}`}>
              DU·XING
            </span>
          </button>

          {/* page links — always visible on large screens */}
          <nav className="hidden items-center gap-6 lg:flex">
            {ROUTES.map((r) => (
              <button
                key={r.page}
                onClick={() => goRoute(r.page)}
                className="group flex items-baseline gap-1.5"
                data-cursor="hover"
              >
                <span
                  className={`font-cn text-lg leading-none transition-colors ${
                    page === r.page ? "text-clay" : `${tx} group-hover:text-clay`
                  }`}
                >
                  {r.cn}
                </span>
                <span
                  className={`font-mono text-[9px] uppercase tracking-[0.2em] transition-opacity ${
                    page === r.page ? "text-clay opacity-100" : `${txSoft} opacity-0 group-hover:opacity-100`
                  }`}
                >
                  {r.en}
                </span>
              </button>
            ))}
          </nav>

          {/* home section anchors — only on home + extra-large */}
          <nav className={`hidden items-center gap-5 ${page === "" ? "xl:flex" : ""}`}>
            <span className={`h-4 w-px ${divider}`} />
            {SECTIONS.map((l) => (
              <button
                key={l.id}
                onClick={() => goSec(l.id)}
                className="group flex items-baseline gap-1.5"
                data-cursor="hover"
              >
                <span className={`font-cn text-base leading-none transition-colors ${txSoftHov}`}>
                  {l.cn}
                </span>
                <span className={`font-mono text-[9px] uppercase tracking-[0.2em] opacity-0 transition-opacity group-hover:opacity-100 ${txSoft}`}>
                  {l.en}
                </span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {/* account widget */}
            {session ? (
              <div className="relative hidden sm:block">
                <button
                  ref={acctBtn}
                  onClick={() => setAcctOpen((o) => !o)}
                  data-cursor="hover"
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-cn text-sm transition-colors ${
                    lightMode ? "border-cream/40 text-cream hover:bg-clay" : "border-ink/30 text-ink hover:bg-clay hover:text-cream"
                  }`}
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-clay text-[11px] text-cream">
                    {session.name.slice(0, 1)}
                  </span>
                  <span className="max-w-[6rem] truncate">{session.name}</span>
                </button>
                {acctOpen && (
                  <div
                    ref={acctMenu}
                    className="absolute right-0 top-full mt-2 w-44 overflow-hidden rounded-xl border border-ink/12 bg-paper py-1 shadow-xl"
                  >
                    <button
                      onClick={() => {
                        setAcctOpen(false);
                        goRoute("leaderboard");
                      }}
                      data-cursor="hover"
                      className="block w-full px-4 py-2.5 text-left font-cn text-base text-ink hover:bg-paper-2"
                    >
                      排行榜
                    </button>
                    <button
                      onClick={() => {
                        setAcctOpen(false);
                        goRoute("practice");
                      }}
                      data-cursor="hover"
                      className="block w-full px-4 py-2.5 text-left font-cn text-base text-ink hover:bg-paper-2"
                    >
                      修炼场
                    </button>
                    <button
                      onClick={() => {
                        setAcctOpen(false);
                        logout();
                        navigate("");
                      }}
                      data-cursor="hover"
                      className="block w-full border-t border-ink/10 px-4 py-2.5 text-left font-mono text-[11px] uppercase tracking-[0.2em] text-clay hover:bg-paper-2"
                    >
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <MagneticButton
                onClick={() => goRoute("auth")}
                className={ctaCls}
              >
                登录 / 注册
              </MagneticButton>
            )}

            <button
              onClick={() => setOpen((o) => !o)}
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
              aria-label="菜单"
              data-cursor="hover"
            >
              <span className={`h-px w-6 transition-transform duration-300 ${burger} ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`h-px w-6 transition-transform duration-300 ${burger} ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        className={`fixed inset-0 z-[79] flex flex-col justify-center overflow-y-auto bg-ink px-8 text-cream transition-all duration-500 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-2">
          {SECTIONS.map((l, i) => (
            <button
              key={l.id}
              onClick={() => goSec(l.id)}
              className="group flex items-baseline gap-4 border-b border-cream/10 py-4 text-left"
            >
              <span className="font-mono text-xs text-cream/40">0{i + 1}</span>
              <span className="font-cn text-5xl">{l.cn}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/50">
                {l.en}
              </span>
            </button>
          ))}
          <div className="my-2 h-px w-full bg-cream/10" />
          {ROUTES.map((r, i) => (
            <button
              key={r.page}
              onClick={() => goRoute(r.page)}
              className="group flex items-baseline gap-4 border-b border-cream/10 py-4 text-left"
            >
              <span className="font-mono text-xs text-cream/40">0{SECTIONS.length + i + 1}</span>
              <span className="font-cn text-5xl">{r.cn}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/50">
                {r.en}
              </span>
            </button>
          ))}
        </nav>
        <button
          onClick={() => goRoute("practice")}
          className="mt-10 w-full rounded-full bg-clay py-4 text-center font-mono text-xs uppercase tracking-[0.25em] text-cream"
        >
          开始练习 →
        </button>
        {session ? (
          <button
            onClick={() => {
              setOpen(false);
              logout();
              navigate("");
            }}
            className="mt-3 w-full text-center font-mono text-[11px] uppercase tracking-[0.2em] text-cream/55"
          >
            {session.name} · 退出登录
          </button>
        ) : (
          <button
            onClick={() => goRoute("auth")}
            className="mt-3 w-full text-center font-mono text-[11px] uppercase tracking-[0.2em] text-cream/55"
          >
            登录 / 注册 →
          </button>
        )}
      </div>
    </>
  );
}
