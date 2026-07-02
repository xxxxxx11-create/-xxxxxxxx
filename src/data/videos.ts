/* Curated motivational videos — real YouTube IDs gathered from public
   search results. Embedding uses the privacy-friendly nocookie domain.
   Users can also paste any YouTube link of their own.

   cat: "fire"  — 点燃斗志（高能演讲）
       "calm"  — 斯多葛冷静（哲思）
*/

export type VideoCat = "fire" | "calm";

export type Video = {
  id: string;
  title: string;
  speaker: string;
  tag: string;
  cat: VideoCat;
  duration: string;
};

export const videoCats: { v: VideoCat; cn: string; en: string }[] = [
  { v: "fire", cn: "点燃", en: "Fuel" },
  { v: "calm", cn: "沉静", en: "Stoic" },
];

export const videos: Video[] = [
  // —— 点燃斗志 ——
  { id: "GJ-GP-l59CM", title: "管住你的心", speaker: "David Goggins", tag: "自律", cat: "fire", duration: "12:41" },
  { id: "1sv1MhwH2q8", title: "内在力量与纪律", speaker: "David Goggins", tag: "毅力", cat: "fire", duration: "11:20" },
  { id: "31Oz3TjIlgY", title: "把它做完", speaker: "David Goggins", tag: "行动", cat: "fire", duration: "10:48" },
  { id: "gT_1X2hvA8A", title: "进入心流模式", speaker: "Goggins × Cam Hanes", tag: "突破", cat: "fire", duration: "8:30" },
  { id: "0IiC1F3HOZA", title: "没有借口，绝不偷懒", speaker: "Jocko Willink", tag: "纪律", cat: "fire", duration: "11:02" },
  { id: "8zciSbowjLQ", title: "纪律的力量", speaker: "Jocko Willink", tag: "自由", cat: "fire", duration: "13:15" },
  // —— 斯多葛沉静 ——
  { id: "GCMnH2zPrVw", title: "马可·奥勒留的十三条静心之道", speaker: "Einzelgänger", tag: "斯多葛", cat: "calm", duration: "16:24" },
  { id: "6K3wiD6ACWg", title: "塑造奥勒留的日常修行", speaker: "Daily Stoic", tag: "哲思", cat: "calm", duration: "11:37" },
  { id: "smXAt0j_5mU", title: "斯多葛的励志智慧", speaker: "Daily Stoic · Ryan Holiday", tag: "心法", cat: "calm", duration: "10:12" },
];

/** Extract a YouTube video id from many URL formats (or a raw id). */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
  );
  return m ? m[1] : null;
}

export const embedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;

export const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
