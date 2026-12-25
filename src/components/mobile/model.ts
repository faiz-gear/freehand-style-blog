import { createContext, useCallback, useContext, useState } from "react";
import type { BlogPostListItem } from "~/types/blog";

export const names = {
  blog: "博客文章",
  project: "我的项目",
  skill: "技能清单",
  tags: "文章标签",
  about: "关于我",
  slides: "幻灯片",
  now: "近况",
  theme: "外观",
  message: "信息",
  contact: "邮件",
  search: "搜索",
  gallery: "相册",
  calendar: "日历",
  apps: "App 资源库",
};
export type App = keyof typeof names;
export type Sheet = Exclude<App, "blog" | "tags" | "theme"> | "settings";
export type Post = BlogPostListItem;
export const postURL = (post: Post) => "/blog/" + encodeURIComponent(post.slug);
export const tagURL = (tag: string) => "/tags/" + encodeURIComponent(tag);
export const savedURL = "/blog?view=saved";

export type Library = {
  pad: boolean;
  preview: boolean;
  failed: boolean;
  posts: Post[];
  tags: Map<string, number>;
  current?: Post;
  selectedTag: string;
  savedOnly: boolean;
  visible: Post[];
  href: (post: Post) => string;
  back: string;
  saved: ReadonlySet<string>;
  bookmark: (post: Post) => void;
  recent?: Post;
  open: (app: App | "settings", detail?: number) => void;
  dark: boolean;
  setDark: (dark: boolean) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  serif: boolean;
  setSerif: (serif: boolean) => void;
};

export const LibraryContext = createContext<Library | null>(null);
export function useLibrary() {
  const library = useContext(LibraryContext);
  if (!library) throw new Error("Missing mobile library");
  return library;
}

// The shell is mounted only in the browser. Keep preferences usable in private mode.
export function usePreference<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const item: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (validate(item)) return item;
    } catch {}
    return initial;
  });
  const save = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
    [key],
  );
  return [value, save] as const;
}
