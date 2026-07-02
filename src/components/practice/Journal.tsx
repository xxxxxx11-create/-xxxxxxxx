import { useEffect, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SectionLabel } from "@/components/ui";

type Entry = {
  id: string;
  date: string; // YYYY-MM-DD
  grateful: string;
  learned: string;
  tomorrow: string;
  mood: number; // 1-5
};

const KEY = "duxing.journal.v1";
const todayStr = () => new Date().toISOString().slice(0, 10);
const MOODS = ["😞", "😕", "😐", "🙂", "😌"];

const PROMPTS = [
  { key: "grateful", label: "今日，我感恩什么？", ph: "一件具体的小事…" },
  { key: "learned", label: "今日，我学到了什么？", ph: "一句话就够…" },
  { key: "tomorrow", label: "明天，我先做什么？", ph: "最重要的一件…" },
] as const;

export default function Journal() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [grateful, setGrateful] = useState("");
  const [learned, setLearned] = useState("");
  const [tomorrow, setTomorrow] = useState("");
  const [mood, setMood] = useState(3);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      /* ignore */
    }
  }, [entries]);

  const today = todayStr();
  const hasToday = entries.some((e) => e.date === today);

  const save = () => {
    if (!grateful.trim() && !learned.trim() && !tomorrow.trim()) return;
    const entry: Entry = {
      id: Math.random().toString(36).slice(2),
      date: today,
      grateful: grateful.trim(),
      learned: learned.trim(),
      tomorrow: tomorrow.trim(),
      mood,
    };
    setEntries((p) => [entry, ...p.filter((e) => e.date !== today)]);
    setGrateful("");
    setLearned("");
    setTomorrow("");
    setMood(3);
  };

  const remove = (id: string) => setEntries((p) => p.filter((e) => e.id !== id));

  const fields = { grateful, learned, tomorrow };
  const setters: Record<string, (v: string) => void> = {
    grateful: setGrateful,
    learned: setLearned,
    tomorrow: setTomorrow,
  };

  return (
    <section id="journal" className="relative overflow-hidden bg-paper-3 px-5 py-20 sm:px-10 sm:py-28">
      <span className="pointer-events-none absolute -right-4 top-8 select-none font-display text-[24vw] leading-none text-ink/[0.04]">
        夜思
      </span>
      <div className="mx-auto max-w-[1100px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel index="D / 04" latin="Evening Pages" cnText="夜思录" />
            <h2 className="mt-5 max-w-xl font-cn text-[8vw] font-medium leading-[0.95] text-ink sm:text-[4vw]">
              睡前，<span className="text-clay">写三行。</span>
            </h2>
          </div>
          <Reveal>
            <p className="max-w-xs text-sm leading-relaxed text-ink-2">
              这是斯多葛式的睡前仪式。把一天的得失留在纸上，
              <span className="text-clay">大脑才肯真正放下。</span>
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* composer */}
          <Reveal>
            <div className="border border-ink/12 bg-paper p-7">
              {hasToday && (
                <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-moss/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-moss">
                  <span className="h-1.5 w-1.5 rounded-full bg-moss" /> 今晚已记录 · 可继续修改
                </div>
              )}
              <div className="space-y-6">
                {PROMPTS.map((p) => (
                  <div key={p.key}>
                    <label className="font-cn text-base text-ink">{p.label}</label>
                    <textarea
                      value={fields[p.key]}
                      onChange={(e) => setters[p.key](e.target.value)}
                      placeholder={p.ph}
                      rows={2}
                      className="mt-2 w-full resize-none border-b border-ink/20 bg-transparent pb-2 font-sans text-base text-ink-2 placeholder:text-ink-soft/50 focus:border-clay focus:outline-none"
                    />
                  </div>
                ))}
                <div>
                  <label className="font-cn text-base text-ink">此刻的心境</label>
                  <div className="mt-3 flex gap-2">
                    {MOODS.map((m, i) => (
                      <button
                        key={i}
                        onClick={() => setMood(i + 1)}
                        data-cursor="hover"
                        aria-label={`心情 ${i + 1}`}
                        className={`grid h-11 w-11 place-items-center rounded-full border text-xl transition-all ${
                          mood === i + 1
                            ? "scale-110 border-clay bg-clay/10"
                            : "border-ink/15 opacity-60 hover:opacity-100"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button
                onClick={save}
                data-cursor="hover"
                className="mt-7 w-full rounded-full bg-ink py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay"
              >
                记下这一晚 ↓
              </button>
            </div>
          </Reveal>

          {/* history */}
          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-ink-soft">
              往夜 · {entries.length} 篇
            </p>
            {entries.length === 0 ? (
              <p className="py-10 text-center font-display text-xl italic text-ink-soft">
                这里将收藏你每一个清醒的夜晚。
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {entries.map((e) => (
                  <li key={e.id} className="border border-ink/10 bg-paper">
                    <button
                      onClick={() => setOpenId(openId === e.id ? null : e.id)}
                      data-cursor="hover"
                      className="flex w-full items-center justify-between p-4 text-left"
                    >
                      <span className="font-cn text-lg text-ink">{e.date}</span>
                      <span className="flex items-center gap-3">
                        <span className="text-xl">{MOODS[e.mood - 1]}</span>
                        <span className="font-mono text-xs text-ink-soft">
                          {openId === e.id ? "−" : "+"}
                        </span>
                      </span>
                    </button>
                    {openId === e.id && (
                      <div className="space-y-3 border-t border-ink/10 p-4 text-sm leading-relaxed text-ink-2">
                        {e.grateful && (
                          <p><span className="text-clay">感恩 · </span>{e.grateful}</p>
                        )}
                        {e.learned && (
                          <p><span className="text-clay">所学 · </span>{e.learned}</p>
                        )}
                        {e.tomorrow && (
                          <p><span className="text-clay">明日 · </span>{e.tomorrow}</p>
                        )}
                        <button
                          onClick={() => remove(e.id)}
                          className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft hover:text-clay"
                        >
                          删除此夜 ✕
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
