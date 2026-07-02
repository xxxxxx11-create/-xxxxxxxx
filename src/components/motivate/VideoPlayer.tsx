import { useMemo, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";
import {
  videos,
  videoCats,
  parseYouTubeId,
  embedUrl,
  thumbUrl,
  type Video,
  type VideoCat,
} from "@/data/videos";

export default function VideoPlayer() {
  const [current, setCurrent] = useState<Video>(videos[0]);
  const [filter, setFilter] = useState<VideoCat | "all">("all");
  const [paste, setPaste] = useState("");
  const [error, setError] = useState("");

  const list = useMemo(
    () => (filter === "all" ? videos : videos.filter((v) => v.cat === filter)),
    [filter]
  );

  const loadPasted = () => {
    const id = parseYouTubeId(paste);
    if (!id) {
      setError("无法识别，请粘贴完整的 YouTube 链接。");
      return;
    }
    setError("");
    setCurrent({ id, title: "自定义视频", speaker: paste, tag: "我的", cat: "fire", duration: "—" });
    setPaste("");
    setFilter("all");
  };

  const catLabel = (c: VideoCat) => videoCats.find((x) => x.v === c)?.cn ?? "";

  return (
    <section id="watch" className="relative overflow-hidden bg-ink px-5 py-20 text-cream sm:px-10 sm:py-28">
      <span className="pointer-events-none absolute -right-4 top-8 select-none font-display text-[24vw] leading-none text-cream/[0.04]">
        励
      </span>
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="A / 02" latin="Motivation Player" cnText="励志视频" light />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] sm:text-[4vw]">
              电力不足时，<span className="text-clay">充一会儿。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-cream/60">
              动力会消退，这很正常。挑一段话听听，或粘一个你自己的链接——
              <span className="text-cream">让它推你一把，或让你安静下来。</span>
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* player */}
          <div className="lg:col-span-8">
            <div className="relative aspect-video w-full overflow-hidden border border-cream/15 bg-ink-2">
              <iframe
                key={current.id}
                className="absolute inset-0 h-full w-full"
                src={embedUrl(current.id)}
                title={current.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-cn text-2xl text-cream">{current.title}</h3>
                <p className="font-display text-sm italic text-clay">{current.speaker}</p>
              </div>
              <span className="rounded-full border border-cream/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/60">
                {current.tag} · {current.duration}
              </span>
            </div>

            {/* paste any link */}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <input
                value={paste}
                onChange={(e) => {
                  setPaste(e.target.value);
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && loadPasted()}
                placeholder="粘贴任意 YouTube 链接播放…"
                className="flex-1 border-b border-cream/25 bg-transparent py-2 font-sans text-base text-cream placeholder:text-cream/40 focus:border-clay focus:outline-none"
              />
              <button
                onClick={loadPasted}
                data-cursor="hover"
                className="rounded-full bg-cream px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-clay hover:text-cream"
              >
                播放 →
              </button>
            </div>
            {error && <p className="mt-2 font-mono text-[11px] text-clay">{error}</p>}
          </div>

          {/* curated list */}
          <div className="lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-cream/45">
                精选 · {list.length} 段
              </p>
              <div className="flex gap-1.5">
                {(["all", ...videoCats.map((c) => c.v)] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setFilter(c)}
                    data-cursor="hover"
                    className={`rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.15em] transition-colors ${
                      filter === c
                        ? "border-clay bg-clay text-cream"
                        : "border-cream/20 text-cream/55 hover:border-cream/50"
                    }`}
                  >
                    {c === "all" ? "全部" : catLabel(c)}
                  </button>
                ))}
              </div>
            </div>
            <ul className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto pr-1">
              {list.map((v) => {
                const active = v.id === current.id;
                return (
                  <li key={v.id}>
                    <button
                      onClick={() => setCurrent(v)}
                      data-cursor="hover"
                      className={`group flex w-full items-center gap-4 border p-3 text-left transition-colors ${
                        active ? "border-clay bg-clay/[0.08]" : "border-cream/10 hover:border-cream/30"
                      }`}
                    >
                      <span
                        className="relative grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded bg-ink-2"
                        style={{
                          backgroundImage: `url(${thumbUrl(v.id)})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }}
                      >
                        <span className="absolute inset-0 bg-ink/30" />
                        <span
                          className={`relative grid h-7 w-7 place-items-center rounded-full border transition-all ${
                            active
                              ? "border-clay bg-clay text-cream opacity-100"
                              : "border-cream/70 text-cream/90 opacity-0 group-hover:opacity-100"
                          }`}
                        >
                          <span className="ml-0.5 inline-block h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current" />
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-cn text-base text-cream">{v.title}</div>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.15em] text-cream/50">
                          <span>{v.speaker}</span>
                          <span>·</span>
                          <span>{v.duration}</span>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/35">
              视频来自 YouTube · 版权归原作者
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
