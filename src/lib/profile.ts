export const projects = [
  {
    name: "手绘风格博客",
    category: "Web开发",
    description:
      "基于Next.js开发的手绘风格个人博客，使用Notion API获取内容，展示了创意设计与技术实现的结合。",
    tools: ["Next.js", "TypeScript", "TailwindCSS", "Notion API"],
  },
  {
    name: "水彩效果图像编辑器",
    category: "Web应用",
    description:
      "一个在线图像编辑工具，可以将普通照片转换为水彩画风格，支持多种艺术滤镜和效果。",
    tools: ["React", "Canvas API", "WebGL", "Firebase"],
  },
  {
    name: "手写风格任务管理器",
    category: "移动应用",
    description:
      "一款具有手写风格UI的任务管理应用，让枯燥的任务清单变得有趣而富有个性。",
    tools: ["React Native", "Redux", "Node.js", "MongoDB"],
  },
  {
    name: "创意作品集网站",
    category: "Web设计",
    description:
      "为一位插画师设计和开发的作品集网站，展示了独特的视觉效果和流畅的用户体验。",
    tools: ["HTML/CSS", "JavaScript", "GSAP", "Figma"],
  },
  {
    name: "旅行日记应用",
    category: "Web & 移动应用",
    description:
      "一款记录旅行经历的应用，具有地图标记、照片集和手绘风格日记功能，支持Web和移动端。",
    tools: ["Vue.js", "Express", "Google Maps API", "Capacitor"],
  },
  {
    name: "电子书阅读器",
    category: "桌面应用",
    description:
      "一个具有纸张质感和手绘元素的电子书阅读器，提供舒适的阅读体验和丰富的标注功能。",
    tools: ["Electron", "React", "SQLite", "EPUB.js"],
  },
];

export const groups = [
  {
    label: "前端开发",
    items: [
      {
        name: "HTML5 & CSS3",
        description: "构建现代化、语义化的网页结构和样式",
      },
      {
        name: "JavaScript",
        description: "使用现代JavaScript开发交互式网页应用",
      },
      { name: "TypeScript", description: "使用静态类型增强代码质量和开发体验" },
      { name: "React", description: "构建高效、可复用的用户界面组件" },
      { name: "Vue.js", description: "开发渐进式JavaScript框架应用" },
      { name: "Three.js", description: "创建3D图形和动画效果" },
      { name: "Next.js", description: "构建高性能的React应用和静态网站" },
    ],
  },
  {
    label: "后端开发",
    items: [
      { name: "NestJS", description: "构建高效的服务器端应用和API" },
      { name: "MySQL", description: "设计和优化关系型数据库" },
      { name: "MongoDB", description: "使用非关系型数据库" },
      { name: "Redis", description: "使用缓存提升性能" },
      { name: "Prisma", description: "ORM快速构建数据库模型" },
      { name: "Zod", description: "构建安全的数据验证" },
      { name: "RxJS", description: "响应式编程" },
    ],
  },
  {
    label: "AI与新技术",
    items: [
      { name: "人工智能 (AI)", description: "探索和应用人工智能技术" },
      { name: "大语言模型 (LLM)", description: "利用大语言模型开发智能应用" },
      { name: "检索增强生成 (RAG)", description: "实现基于检索的生成式AI应用" },
      { name: "智能代理 (Agent)", description: "开发自主智能代理系统" },
    ],
  },
];

export const site = {
  name: "Lyle Lu",
  handle: "LowVRAM_Genius",
  title: "Lyle 的碳基日志",
  shortTitle: "碳基日志",
  titleTemplate: "%s | Lyle 的碳基日志",
  wordmark: "Lyle’s Log",
  wordmarkLines: ["Lyle’s", "Log"] as const,
  slogan: "碳基端侧推理器 · Building with agents, workflows & code",
  shortSlogan: "20W 碳基端侧推理器",
  description:
    "Lyle（LowVRAM_Genius）的碳基日志——AI-native developer，用 agents、workflows 与代码构建系统，也记录产品思考与生活。",
  aboutTitle: "嗨，我是 Lyle Lu",
  aboutDescription:
    "关于 Lyle：写代码、搭机器人系统、折腾 AI 工作流，也打球和看动漫。",
  availability: "欢迎聊聊 AI、写代码、系统和生活",
  mailSubject: "Hello from Lyle’s Log",
} as const;

export const contacts = [
  ["电子邮箱", "luyao9637@gmail.com", "mailto:luyao9637@gmail.com"],
  ["GitHub", "@faiz-gear", "https://github.com/faiz-gear"],
  ["Twitter", "@luyao9637", "https://x.com/luyao9637"],
] as const;

export const biography = [
  "推特上我给自己写的简介是「20W 功耗、4-token 窗口、高幻觉率，但少样本泛化拉满的碳基端侧推理器」，平时大家叫我 Lyle。",
  "大学学的是电子商务，毕业后误打误撞写上了代码。以前还挺骄傲自己终于能用 CSS 把一个元素居中了，现在反倒天天在跟机器人、调度系统，还有一堆 Agent 和工作流打交道。",
  "不写代码的时候，我会打球、看动漫，也爱折腾各种顺手的小工具。因为留了长发，打球前还认真研究过哪条发带绑得稳又不勒头疼；偶尔也会为了找动漫里某个一闪而过的木屋场景翻半天。比起把自己卷成一台停不下来的机器，现在更想慢一点，往前走，但没那么着急。",
];

export const now = [
  "折腾 AI 工作流和 Agent 协作",
  "搭机器人中控与调度系统",
  "折腾个人博客和顺手的小工具",
  "打球、看动漫，偶尔发发呆",
];

export const profileFaq = [
  {
    q: "你在做什么？",
    a: "平时写代码，也搭机器人软件平台和调度系统，最近花了很多时间研究怎么用 Agent 和工作流把研发流程理顺。",
  },
  {
    q: "最近在折腾什么？",
    a: "主要在打磨自己的 AI 研发工作流，有空也会折腾个人博客和各种顺手的小工具。",
  },
] as const;
