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

export const contacts = [
  ["电子邮箱", "luyao9637@gmail.com", "mailto:luyao9637@gmail.com"],
  ["GitHub", "@faiz-gear", "https://github.com/faiz-gear"],
  ["Twitter", "@luyao9637", "https://twitter.com/luyao9637"],
] as const;

export const biography = [
  "我在制造业做前端工程师，喜欢试用各种实用的软件，也喜欢自己动手搭建网站。",
  "小时候我想当医生，大学读的却是电子商务。后来我选择了写代码，很庆幸这份工作让我有机会不断接触新事物。还有一件值得骄傲的事，我已经能用 CSS 成功地把一个元素居中了。",
  "最近我在探索大语言模型、RAG 和 Agent。离开电脑的时候，我喜欢打球、看电影和听音乐。",
];

export const now = [
  "写前端开发笔记",
  "探索大语言模型和 RAG",
  "折腾个人博客",
  "打球、看电影和听音乐",
];
