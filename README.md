# Lyle 的随笔涂鸦

在仓库根目录运行 Next.js 博客。桌面、Dock 和阅读窗口已经集成在主应用中，无需启动单独的 Vite 模板。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地博客](http://localhost:3000)。默认使用薄荷纸白主题。在桌面空白处右键，点 Change Wallpaper 旁的月亮或太阳切换靛蓝夜读和浅色模式。移到右上角也会显示开关，触屏上开关常驻。

- 单击选中图标，双击或按回车打开。触屏轻点即可打开。拖动桌面空白区域可以框选，右键选择 Clean Up 复位图标。
- 双击「博客文章」打开 Finder，在文件夹中双击文章进入阅读窗口。底部的「查看全部」可以进入原博客栏目。文章和标签沿用原网址。
- 点击 Dock 启动应用或恢复最小化的窗口。拖动标题栏移动窗口，双击标题栏缩放，拖动右下角调整大小。阅读窗口归入 Finder。
- 按 `⌘ K` 或 `Ctrl K` 打开 Spotlight，搜索标题、摘要和标签。方向键选择，回车打开，`Esc` 关闭浮层。Launchpad 也支持搜索。
- Dock 的 Skills 显示九项常用技能，桌面「技能清单」保留完整分类。Mail 打开本机邮件程序，Messages 使用本地预设问答，Trash 只操作演示条目。

## 手机和 iPad

手机使用 iOS 主屏幕、组件、Dock、磨砂标签栏和整页阅读样式。下拉打开搜索，阅读页面支持收藏、字号、字体和夜间模式。

iPad 使用 iPadOS 主屏幕和程序坞，文章在可隐藏的侧栏、文章列表和阅读窗口中打开。窗口可调整宽度、收起后从程序坞恢复，也可以全屏或进入专注阅读。横屏和竖屏都会自适应布局。手机和 iPad 保留博客文章与标签网址，桌面仍使用原有桌面界面。

## 连接 Notion

将下列两个变量一起设置在项目根目录的 `.env.local` 或部署环境中。只在服务端使用这两个变量。请将数据库授权给对应的 Notion 集成。修改配置后，重新启动开发服务或重新构建生产站点。

```dotenv
NOTION_API_KEY=
NOTION_BLOG_DATABASE_ID=
```

沿用以下数据库字段。

| 字段 | Notion 类型 | 用途 |
| --- | --- | --- |
| `title` | 标题 | 文章标题 |
| `slug` | 文本 | 文章链接中唯一的路径段 |
| `status` | 单选 | 仅显示 `Published` |
| `date` | 日期 | 按日期倒序排列 |
| `summary` | 文本 | 列表摘要和搜索 |
| `tags` | 多选 | 文章标签与筛选 |
| `coverImage`、`AuthorAvatar` | URL | 可选的封面与头像 |
| `Author` | 文本 | 可选的作者名 |

未设置这两个变量时，开发模式展示标记为示例的文章，生产模式展示空列表。配置 Notion 后，列表、标签、搜索和正文均读取已发布的数据，生产页面每 24 小时重新验证。只在使用 Drizzle 时需要 `DATABASE_URL`。

运行 `pnpm check` 检查类型和代码规范，运行 `pnpm build` 生成生产版本。

桌面、窗口管理、图标和 Dock 改编自 Kedhareswer Naidu 的 [Coquette Desktop Portfolio](https://21st.dev/@kedhareswer/templates/coquette-macos-desktop-portfolio-template)，详见 [MIT 许可证](src/components/desktop/LICENSE)。

# Create T3 App

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just the scaffolding we set up for you, and add additional things later when they become necessary.

If you are not familiar with the different technologies used in this project, please refer to the respective docs. If you still are in the wind, please join our [Discord](https://t3.gg/discord) and ask for help.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Drizzle](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available) — Check out these awesome tutorials

You can check out the [create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) — your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.
