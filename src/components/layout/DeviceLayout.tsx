"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { BlogPostListItem } from "~/types/blog";
import { biography, contacts, groups, projects, now } from "~/lib/profile";
import CoquetteDesktop from "~/components/desktop/CoquetteDesktop";
import type { DesktopFolder } from "~/components/desktop/model";

const MobileShell = dynamic(() => import("../mobile/MobileShell"));

// The shortest side also distinguishes a landscape phone from a small tablet.
function device() {
  const { innerWidth: width, innerHeight: height } = window;
  const touch = navigator.maxTouchPoints > 0;
  if (width < 700 || (height <= 500 && width < 960)) return "phone";
  if (
    width < 1200 ||
    (touch && (width <= 1380 || navigator.platform === "MacIntel"))
  )
    return "pad";
  return "desktop";
}
function subscribe(notify: () => void) {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
}

type Props = {
  posts: BlogPostListItem[] | null;
  children: React.ReactNode;
  initialDate: [number, number, number];
  isLocalPreview: boolean;
};

export default function DeviceLayout({
  posts,
  children,
  initialDate,
  isLocalPreview,
}: Props) {
  const layout = useSyncExternalStore(
    subscribe,
    device,
    () => "desktop" as const,
  );
  if (layout !== "desktop") {
    return (
      <MobileShell
        pad={layout === "pad"}
        posts={posts}
        preview={isLocalPreview}
      >
        {children}
      </MobileShell>
    );
  }
  const tags = new Set(posts?.flatMap((post) => post.tags));
  const folders: DesktopFolder[] = [
    {
      id: "blog",
      label: "博客文章",
      title: isLocalPreview
        ? "博客文章 · 本地示例"
        : posts
          ? "博客文章"
          : "博客文章 · 载入失败",
      style: "blush",
      x: 17,
      y: 62,
      projects: (posts ?? []).map((post) => ({
        id: post.id,
        name: post.title,
        role: isLocalPreview ? "示例文章" : "文章",
        year: post.date.slice(0, 4),
        tags: post.tags,
        description: post.summary,
        path: "/blog/" + encodeURIComponent(post.slug),
      })),
    },
    {
      id: "projects",
      label: "我的项目",
      style: "noir",
      x: 81,
      y: 12,
      projects: projects.map((p) => ({
        id: p.name,
        name: p.name,
        role: p.category,
        description: p.description,
        tags: p.tools,
      })),
    },
    {
      id: "skills",
      label: "技能清单",
      style: "ribbon",
      x: 61,
      y: 27,
      projects: groups.map((g) => ({
        id: g.label,
        name: g.label,
        tags: g.items.map((i) => i.name),
        description: g.items
          .map((i) => i.name + " · " + i.description)
          .join("。"),
        role: "技能",
      })),
    },
    {
      id: "tags",
      label: "文章标签",
      style: "bows",
      x: 83,
      y: 58,
      projects: Array.from(tags, (tag) => ({
        id: tag,
        name: tag,
        role: "标签",
        path: "/tags/" + encodeURIComponent(tag),
      })),
    },
  ];
  return (
    <CoquetteDesktop
      initialDate={initialDate}
      folders={folders}
      about={{ title: "嗨，我是 Lyle Lu", paragraphs: biography }}
      links={contacts.slice(1).map(([label, , url]) => ({ label, url }))}
      email={contacts[0][1]}
      skills={[
        "React",
        "Next.js",
        "TypeScript",
        "Vue.js",
        "Three.js",
        "NestJS",
        "Prisma",
        "MySQL",
        "RAG",
      ]}
      now={now}
      faq={[
        { q: "你做什么工作？", a: biography[0]! },
        { q: "最近在学什么？", a: biography[2]! },
        {
          q: "怎么找文章？",
          a: "双击桌面上的博客文章，或者按 ⌘ K / Ctrl K 搜索标题和标签。",
        },
        {
          q: "怎么联系你？",
          a: "打开程序坞里的 Mail，或写信到 " + contacts[0][1],
        },
      ]}
    >
      {children}
    </CoquetteDesktop>
  );
}
