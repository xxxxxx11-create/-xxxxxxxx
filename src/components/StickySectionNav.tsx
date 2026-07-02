import { scrollTo } from "@/lib/smooth";

/* Sticky pill-bar that lets users jump between a page's sections. */
export default function StickySectionNav({
  items,
}: {
  items: { cn: string; en: string; id: string }[];
}) {
  return (
    <div className="sticky top-16 z-[55] border-y border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1500px] items-center gap-2 overflow-x-auto px-5 py-3 sm:px-10">
        <span className="mr-2 shrink-0 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
          跳转
        </span>
        {items.map((it) => (
          <button
            key={it.id}
            onClick={() => scrollTo(it.id)}
            data-cursor="hover"
            className="group flex shrink-0 items-baseline gap-1.5 rounded-full border border-ink/15 px-3.5 py-1.5 transition-colors hover:border-clay"
          >
            <span className="font-cn text-sm text-ink transition-colors group-hover:text-clay">
              {it.cn}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-ink-soft">
              {it.en}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
