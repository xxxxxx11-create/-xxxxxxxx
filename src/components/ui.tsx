import {
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { gsap } from "@/lib/smooth";

/* ---------------------------------------------------------------
   MagneticButton — drifts toward the cursor on hover.
   --------------------------------------------------------------- */
export function MagneticButton({
  children,
  href,
  onClick,
  className = "",
  strength = 0.4,
  ariaLabel,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  strength?: number;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const xTo = useRef<(v: number) => void>(() => {});
  const yTo = useRef<(v: number) => void>(() => {});

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    xTo.current = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    yTo.current = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
  }, []);

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const relX = e.clientX - (r.left + r.width / 2);
    const relY = e.clientY - (r.top + r.height / 2);
    xTo.current(relX * strength);
    yTo.current(relY * strength);
  };
  const reset = () => {
    xTo.current(0);
    yTo.current(0);
  };

  const common = {
    ref: ref as never,
    onMouseMove: handleMove,
    onMouseLeave: reset,
    className,
    "data-cursor": "hover",
  };

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel} {...common}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} {...common}>
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------
   SectionLabel — editorial section index / title pair.
   --------------------------------------------------------------- */
export function SectionLabel({
  index,
  latin,
  cnText,
  light = false,
}: {
  index: string;
  latin: string;
  cnText?: string;
  light?: boolean;
}) {
  return (
    <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.26em]">
      <span className={light ? "text-cream/50" : "text-ink-soft"}>{index}</span>
      <span className={`h-px w-8 ${light ? "bg-cream/25" : "bg-ink/20"}`} />
      <span className={light ? "text-cream/70" : "text-ink-soft"}>{latin}</span>
      {cnText && (
        <>
          <span className="text-clay">/</span>
          <span className={light ? "text-cream/80" : "text-ink-2"}>{cnText}</span>
        </>
      )}
    </div>
  );
}


