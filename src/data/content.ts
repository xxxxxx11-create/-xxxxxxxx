/* ============================================================
   笃行 — curated content
   No fabricated metrics. Methods, protocols and quotations are
   drawn from established practice, behavioural science and Stoic
   philosophy. Chinese-first, with the original source noted.
   ============================================================ */

export type RhythmStep = {
  time: string;
  title: string;
  body: string;
};

export const rhythm: { phase: string; latin: string; tone: string; steps: RhythmStep[] }[] = [
  {
    phase: "晨",
    latin: "MANE",
    tone: "醒来，不是被叫醒。",
    steps: [
      { time: "06:00", title: "先见光", body: "不碰手机，走到窗边。晨光重置生物钟，让皮质醇自然爬升。" },
      { time: "06:30", title: "动起来", body: "五分钟拉伸加一组深蹲，把沉睡的肌肉和心跳一起唤醒。" },
      { time: "07:00", title: "冷水", body: "一段冷水冲洗。多巴胺会缓慢而持续地涌来，清醒持续数小时。" },
      { time: "08:00", title: "吃掉青蛙", body: "趁意志力尚满，先做今天最难的那件事。" },
    ],
  },
  {
    phase: "午",
    latin: "MERIDIES",
    tone: "节奏，比冲刺更重要。",
    steps: [
      { time: "12:30", title: "真正的休息", body: "离开屏幕，去走十分钟。多数疲惫来自久坐，而非脑力。" },
      { time: "15:00", title: "专注块", body: "九十分钟一个深度工作块，然后真正停下，而非假装继续。" },
      { time: "16:30", title: "先喝水", body: "感到累时，先喝一杯水——脱水常被误读成倦怠。" },
      { time: "17:30", title: "收尾", body: "为明天写下三件最重要的事，让大脑不必整夜悬着。" },
    ],
  },
  {
    phase: "暮",
    latin: "VESPER",
    tone: "放下，是一种主动的力量。",
    steps: [
      { time: "19:00", title: "复盘", body: "三行：做了什么、学到什么、明天先做什么。" },
      { time: "21:00", title: "调暗", body: "关掉顶灯，只留暖光。让身体知道，该退下来了。" },
      { time: "22:30", title: "留在门外", body: "把手机放在卧室之外，把明天交还给明天。" },
    ],
  },
];

export type Movement = {
  no: string;
  cn: string;
  en: string;
  builds: string;
  protocol: string;
  tag: string;
};

export const movements: Movement[] = [
  { no: "01", cn: "深蹲", en: "Squat", builds: "下肢力量 · 核心稳定 · 日常功能", protocol: "三组 × 十五次。膝盖顺着脚尖方向，下去稳，上来干脆。", tag: "力量" },
  { no: "02", cn: "俯卧撑", en: "Push-up", builds: "胸 · 肩 · 三头 · 核心", protocol: "三组，每组尽力。沉肩夹肘，身体保持一条直线。", tag: "力量" },
  { no: "03", cn: "平板支撑", en: "Plank", builds: "核心耐力 · 体态", protocol: "三组 × 三十至六十秒。收腹，呼吸不要屏住。", tag: "核心" },
  { no: "04", cn: "步行", en: "Walking", builds: "心血管 · 情绪 · 创造力", protocol: "每日七千步起，饭后走尤其有益。最被低估的药。", tag: "心肺" },
  { no: "05", cn: "慢跑", en: "Jogging", builds: "心肺耐力 · 骨密度", protocol: "每周三次 × 三十分钟，保持还能说话的速度。", tag: "心肺" },
  { no: "06", cn: "拉伸", en: "Mobility", builds: "关节活动度 · 恢复", protocol: "每日八分钟，重点放在髋、肩与脊柱。", tag: "柔韧" },
  { no: "07", cn: "冷水暴露", en: "Cold Exposure", builds: "意志力 · 多巴胺 · 恢复", protocol: "从三十秒起步，呼吸先稳，循序渐进，不强求时长。", tag: "意志" },
  { no: "08", cn: "引体向上", en: "Pull-up", builds: "背阔 · 握力 · 上身", protocol: "三组。做不到就用弹力带辅助，从能完成的次数开始。", tag: "力量" },
];

export type Stillness = {
  no: string;
  cn: string;
  en: string;
  body: string;
  tag: string;
};

export const stillness: Stillness[] = [
  {
    no: "01",
    cn: "冥想",
    en: "Meditation",
    body: "冥想不是清空念头，而是练习「看见念头」。坐定，关注呼吸；走神了，就回来。每回来一次，便强壮一次。",
    tag: "5–10 分钟 · 起步",
  },
  {
    no: "03",
    cn: "渐进式放松",
    en: "Progressive Relaxation",
    body: "从脚到头，依次收紧一组肌肉五秒，再彻底松开。让身体真正学会，「松」是什么感觉。",
    tag: "10 分钟",
  },
  {
    no: "04",
    cn: "写作",
    en: "Journaling",
    body: "把焦虑写下来，它就从脑中搬了出去。三行即可：感恩一件、担忧一件、明天先做一件。",
    tag: "每晚 5 分钟",
  },
  {
    no: "05",
    cn: "数字断舍",
    en: "Digital Minimalism",
    body: "手机调成灰度，关掉通知，卧室不放手机。夺回注意力的主权，比任何技巧都重要。",
    tag: "一整天",
  },
  {
    no: "06",
    cn: "睡眠",
    en: "Sleep",
    body: "自律的根基不是意志力，是睡眠。固定时间、凉爽、黑暗、安静。睡好，明天才有力气战斗。",
    tag: "7–9 小时",
  },
];

export type Principle = {
  no: string;
  cn: string;
  en: string;
  body: string;
  source: string;
};

export const principles: Principle[] = [
  {
    no: "01",
    cn: "两分钟法则",
    en: "The 2-Minute Rule",
    body: "把任何新习惯缩小到两分钟能完成的程度：「读一页书」「做一个俯卧撑」。先建立身份，再追求规模。",
    source: "James Clear《原子习惯》",
  },
  {
    no: "02",
    cn: "习惯叠加",
    en: "Habit Stacking",
    body: "把新习惯钉在已有的习惯之后：「刷完牙，我就做两组深蹲。」已有的行为，是最稳的触发器。",
    source: "BJ Fogg《微小习惯》",
  },
  {
    no: "03",
    cn: "身份先于行动",
    en: "Identity-Based Habits",
    body: "别问「我要不要去跑步」，问「一个跑步的人现在会做什么」。先成为谁，行为自然跟上。",
    source: "James Clear《原子习惯》",
  },
  {
    no: "04",
    cn: "环境设计",
    en: "Design Your Environment",
    body: "意志力是有限且不可靠的资源。让好的选择显眼、容易，让坏的选择隐蔽、麻烦。环境永远在帮你，或在拖你。",
    source: "行为经济学",
  },
  {
    no: "05",
    cn: "诱惑捆绑",
    en: "Temptation Bundling",
    body: "把必须做的事和想做的事绑在一起：只有在跑步时，才听那档播客。让苦差事自带奖励。",
    source: "Katy Milkman",
  },
  {
    no: "06",
    cn: "做减法",
    en: "Subtraction Wins",
    body: "自律不是往身上加更多任务，而是砍掉消耗你的东西。先删一个坏习惯，再加一个好习惯。",
    source: "古典智慧 · Less is more",
  },
  {
    no: "07",
    cn: "复利飞轮",
    en: "The Compounding Edge",
    body: "每天好百分之一，一年后强约三十七倍。复利不为壮观者工作，而为坚持者工作。",
    source: "James Clear《原子习惯》",
  },
  {
    no: "08",
    cn: "仪式与场所",
    en: "Ritual & Place",
    body: "在固定的地点、固定的时间，做固定的事。仪式把「决定」变成「默认」，省下意志力给真正重要的选择。",
    source: "斯多葛日常",
  },
];

export type Quote = {
  cn: string;
  author: string;
  source: string;
};

export const quotes: Quote[] = [
  {
    cn: "你拥有的力量，在于主宰自己的心灵——而非外部事件。意识到这一点，你便寻得力量。",
    author: "马可·奥勒留",
    source: "《沉思录》",
  },
  {
    cn: "我们受苦，往往更多源于想象，而非现实。",
    author: "塞涅卡",
    source: "斯多葛学派",
  },
  {
    cn: "困扰人的，从来不是事情本身，而是人对事情的判断。",
    author: "爱比克泰德",
    source: "《手册》",
  },
  {
    cn: "别再浪费时间争论「一个好人应当如何」。直接去做一个。",
    author: "马可·奥勒留",
    source: "《沉思录》",
  },
];

export const mantras = [
  "自律，是回到自己的路",
  "DISCIPLINE EQUALS FREEDOM",
  "先做最难的一件",
  "动如山，静如水",
  "每天好百分之一",
  "MEMENTO MORI — 记住你终将死去",
  "把决定变成默认",
  "此刻，就是练习",
];
