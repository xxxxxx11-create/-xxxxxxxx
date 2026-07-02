import { quotes } from "@/data/content";

/* ============================================================
   Library content — real, attributed sources only.
   ============================================================ */

export type Book = {
  id: string;
  cn: string;
  en: string;
  author: string;
  year: string;
  why: string;
  tag: string;
};

export const books: Book[] = [
  { id: "atomic", cn: "原子习惯", en: "Atomic Habits", author: "James Clear", year: "2018", why: "微小的改变，复利的力量。把目标缩到两分钟，先建立身份。", tag: "行为科学" },
  { id: "tiny", cn: "微小习惯", en: "Tiny Habits", author: "BJ Fogg", year: "2019", why: "让好行为简单到几乎不可能失败——行为 = 动机 × 能力 × 触发。", tag: "行为科学" },
  { id: "meditations", cn: "沉思录", en: "Meditations", author: "Marcus Aurelius", year: "约 170", why: "一位皇帝写给自己的人生注脚，两千年来未失温度。", tag: "斯多葛" },
  { id: "shortness", cn: "论生命之短暂", en: "On the Shortness of Life", author: "Seneca", year: "约 49", why: "我们不是时间太少，而是浪费得太多。重新分配你的一生。", tag: "斯多葛" },
  { id: "enchiridion", cn: "手册", en: "Enchiridion", author: "Epictetus", year: "约 125", why: "区分可控与不可控——这是自由的全部秘密。", tag: "斯多葛" },
  { id: "deepwork", cn: "深度工作", en: "Deep Work", author: "Cal Newport", year: "2016", why: "专注，是这个分心时代里最稀缺、也最值钱的能力。", tag: "专注" },
  { id: "flow", cn: "心流", en: "Flow", author: "Mihaly Csikszentmihalyi", year: "1990", why: "最优体验心理学——当挑战与能力恰好匹配，时间会消失。", tag: "心理" },
  { id: "meaning", cn: "活出生命的意义", en: "Man's Search for Meaning", author: "Viktor Frankl", year: "1946", why: "人可以被夺走一切，除了一样：选择以何种态度回应的自由。", tag: "意义" },
  { id: "willpower", cn: "自控力", en: "The Willpower Instinct", author: "Kelly McGonigal", year: "2011", why: "意志力像肌肉，会疲劳，也能训练。理解它的生物学。", tag: "意志力" },
  { id: "marshmallow", cn: "延迟满足", en: "The Marshmallow Test", author: "Walter Mischel", year: "2014", why: "学会等待那颗更大的棉花糖——自我控制的科学与策略。", tag: "意志力" },
  { id: "daodejing", cn: "道德经", en: "Tao Te Ching", author: "老子", year: "约前 6 世纪", why: "知人者智，自知者明。胜人者有力，自胜者强。", tag: "东方" },
  { id: "mindset", cn: "终身成长", en: "Mindset", author: "Carol Dweck", year: "2006", why: "成长型思维：能力不是天赋，而是「还没」学会。", tag: "思维" },
];

export type Domain = {
  key: string;
  cn: string;
  en: string;
  nudge: string;
};

export const wheelDomains: Domain[] = [
  { key: "health", cn: "健康", en: "Health", nudge: "身体是其余一切的本钱。先睡好、动起来。" },
  { key: "career", cn: "事业", en: "Career", nudge: "你做的事，是否让你成为更想成为的人？" },
  { key: "relation", cn: "关系", en: "Relationships", nudge: "主动联系一个许久未见的人。" },
  { key: "finance", cn: "财务", en: "Finance", nudge: "安全感，来自对支出的掌控，而非收入的多寡。" },
  { key: "growth", cn: "成长", en: "Growth", nudge: "本周，你学到了什么新东西？" },
  { key: "leisure", cn: "休闲", en: "Leisure", nudge: "真正的休息不是滑动屏幕，而是恢复心力。" },
  { key: "env", cn: "环境", en: "Environment", nudge: "整理一处空间，秩序会蔓延到心境。" },
  { key: "spirit", cn: "心灵", en: "Spirit", nudge: "留十分钟给自己，什么都不必证明。" },
];

export const extraQuotes = [
  { cn: "阻碍前行的，恰恰铺就前行的路。", author: "马可·奥勒留", source: "《沉思录》" },
  { cn: "怕死的人，做不出活着的人该做的事。", author: "塞涅卡", source: "书信集" },
  { cn: "财富，不在于拥有得多，而在于欲求得少。", author: "爱比克泰德", source: "《语录》" },
  { cn: "不要奢望事情如你所愿地发生，而要愿它们如其所是地发生，你便会顺遂。", author: "爱比克泰德", source: "《手册》" },
  { cn: "灵魂，会被它日日所思所想之事染上颜色。", author: "马可·奥勒留", source: "《沉思录》" },
  { cn: "我们有两只耳朵、一张嘴，因此应当多听少说。", author: "爱比克泰德", source: "《语录》" },
];

export const allQuotes = [...quotes, ...extraQuotes];

/** Deterministic quote-of-the-day by day-of-year. */
export function dailyQuoteIndex(len: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return ((day % len) + len) % len;
}
