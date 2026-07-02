import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/**
 * Initialise Lenis smooth (滑轮) scrolling and bind it to the GSAP ticker +
 * ScrollTrigger so all scroll-driven animations stay perfectly in sync.
 */
export function initSmoothScroll(): Lenis {
  if (lenis) return lenis;

  const instance = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.6,
  });
  lenis = instance;

  lenis.on("scroll", ScrollTrigger.update);

  const raf = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function scrollTo(
  target: string | number | HTMLElement,
  opts?: { duration?: number; immediate?: boolean; offset?: number }
) {
  lenis?.scrollTo(target, { offset: 0, duration: 1.3, ...opts });
}

export function stopScroll() {
  lenis?.stop();
}
export function startScroll() {
  lenis?.start();
}

export { gsap, ScrollTrigger };
