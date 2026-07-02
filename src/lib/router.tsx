import { useEffect, useState } from "react";
import { scrollTo } from "@/lib/smooth";

/* ============================================================
   Tiny hash router.
   Routes use a leading slash:  #/practice  #/library
   Plain anchors (#rhythm) are treated as in-page sections on Home.
   ============================================================ */

let pendingSection: string | null = null;

export function getPage(): string {
  if (typeof window === "undefined") return "";
  const h = window.location.hash;
  if (!h || !h.startsWith("#/")) return "";
  return h.slice(2).replace(/[/?].*$/, "").replace(/\/+$/, "").toLowerCase();
}

export function navigate(page: string) {
  const target = page === "" ? "#/" : `#/${page}`;
  const isHome =
    window.location.hash === "" ||
    window.location.hash === "#" ||
    window.location.hash === "#/";
  if (window.location.hash === target || (page === "" && isHome)) {
    scrollTo(0, { immediate: true });
    return;
  }
  window.location.hash = target;
}

export function goHome() {
  navigate("");
}

/** Jump to a section — navigates Home first if we are on another page. */
export function goSection(id: string) {
  if (getPage() === "") {
    scrollTo(id);
    return;
  }
  pendingSection = id;
  navigate("");
}

export function consumePendingSection(): string | null {
  const s = pendingSection;
  pendingSection = null;
  return s;
}

export function useRoute(): string {
  const [page, setPage] = useState(getPage());
  useEffect(() => {
    const onChange = () => {
      setPage(getPage());
      if (!pendingSection) scrollTo(0, { immediate: true });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return page;
}
