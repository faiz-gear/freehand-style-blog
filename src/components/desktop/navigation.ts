import { site } from "~/lib/profile";

export const files = [
  { title: "关于我", href: "/about" },
  { title: "博客文章", href: "/blog" },
  { title: "我的项目", href: "/projects" },
  { title: "技能清单", href: "/skills" },
  { title: "文章标签", href: "/tags" },
  { title: "联系我", href: "/contact" },
  { title: "搜索文章", href: "/search" },
] as const;

export function windowTitle(path: string) {
  if (path.startsWith("/blog/")) return site.shortTitle;
  if (path.startsWith("/tags/")) return "文章标签";
  return files.find((file) => file.href === path)?.title ?? site.title;
}
