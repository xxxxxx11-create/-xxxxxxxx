import { useEffect, useState } from "react";

/* ============================================================
   Records store — the source of truth for the real-time leaderboard.
   Every meditation, walk, run, or focus session the user completes is
   logged here as a Record. The leaderboard ranks these real records
   live. No seeded / fake competitor data — only your actual practice.
   ============================================================ */

export type RecordType = "walk" | "run" | "bike" | "meditate" | "focus" | "strength";

export type Record = {
  id: string;
  type: RecordType;
  ts: number;
  steps: number;
  distance: number; // km
  duration: number; // min
};

export type Metric = "steps" | "distance" | "meditation" | "focus";

export const TYPES: { v: RecordType; cn: string; ch: string }[] = [
  { v: "walk", cn: "步行", ch: "走" },
  { v: "run", cn: "跑步", ch: "跑" },
  { v: "bike", cn: "骑行", ch: "骑" },
  { v: "meditate", cn: "冥想", ch: "冥" },
  { v: "focus", cn: "专注", ch: "专" },
  { v: "strength", cn: "力量", ch: "力" },
];

export const typeOf = (t: RecordType) => TYPES.find((x) => x.v === t)!;

export const METRICS: {
  v: Metric;
  cn: string;
  en: string;
  unit: string;
  types: RecordType[];
  field: "steps" | "distance" | "duration";
}[] = [
  { v: "steps", cn: "步数", en: "Steps", unit: "步", types: ["walk", "run"], field: "steps" },
  { v: "distance", cn: "里程", en: "Distance", unit: "km", types: ["walk", "run"], field: "distance" },
  { v: "meditation", cn: "冥想", en: "Meditation", unit: "分钟", types: ["meditate"], field: "duration" },
  { v: "focus", cn: "专注", en: "Focus", unit: "分钟", types: ["focus"], field: "duration" },
];

export const metricOf = (m: Metric) => METRICS.find((x) => x.v === m)!;

const KEY = "duxing.records.v1";

export function getRecords(): Record[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Record[];
  } catch {
    /* ignore */
  }
  return [];
}

function save(list: Record[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("duxing-records"));
}

/** Log a new record. Returns the created record (live, real-time). */
export function logRecord(r: Omit<Record, "id" | "ts">): Record {
  const rec: Record = { ...r, id: Math.random().toString(36).slice(2), ts: Date.now() };
  const list = [rec, ...getRecords()];
  save(list);
  return rec;
}

export function deleteRecord(id: string) {
  save(getRecords().filter((r) => r.id !== id));
}

export function clearRecords() {
  save([]);
}

export type Ranked = { record: Record; value: number; rank: number };

/** Rank records by a metric, highest first. */
export function ranked(metric: Metric): Ranked[] {
  const meta = metricOf(metric);
  const rows = getRecords()
    .filter((r) => meta.types.includes(r.type) && (r[meta.field] as number) > 0)
    .map((r) => ({ record: r, value: r[meta.field] as number }))
    .sort((a, b) => b.value - a.value);
  let lastVal = Infinity;
  let rank = 0;
  return rows.map((row) => {
    if (row.value < lastVal) {
      rank++;
      lastVal = row.value;
    }
    return { ...row, rank };
  });
}

export type Totals = {
  steps: number;
  distance: number; // km
  meditation: number; // minutes
  focus: number; // minutes
  count: number;
};

export function totals(): Totals {
  const list = getRecords();
  return list.reduce(
    (acc, r) => {
      acc.steps += r.steps;
      acc.distance += r.distance;
      if (r.type === "meditate") acc.meditation += r.duration;
      if (r.type === "focus" || r.type === "strength") acc.focus += r.duration;
      acc.count++;
      return acc;
    },
    { steps: 0, distance: 0, meditation: 0, focus: 0, count: 0 }
  );
}

export function totalFor(metric: Metric): number {
  const t = totals();
  switch (metric) {
    case "steps":
      return t.steps;
    case "distance":
      return t.distance;
    case "meditation":
      return t.meditation;
    case "focus":
      return t.focus;
  }
}

export function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "刚刚";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} 天前`;
  const date = new Date(ts);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

/** Reactive hook — re-reads whenever records change. */
export function useRecords(): Record[] {
  const [list, setList] = useState<Record[]>(getRecords());
  useEffect(() => {
    const refresh = () => setList(getRecords());
    window.addEventListener("duxing-records", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("duxing-records", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}
