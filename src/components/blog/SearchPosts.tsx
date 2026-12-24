"use client";
import { useState } from "react";
import type { BlogPostListItem } from "~/types/blog";
import { PostList } from "./PostList";

export function SearchPosts({ posts }: { posts: BlogPostListItem[] }) {
  const [value, setValue] = useState("");
  const term = value.trim().toLowerCase();
  const matches = posts.filter((post) =>
    [post.title, post.summary, ...post.tags].some((field) =>
      field.toLowerCase().includes(term),
    ),
  );
  return (
    <>
      <input
        id="find"
        type="search"
        autoFocus
        aria-label="搜索文章"
        placeholder="搜索文章标题、摘要或标签"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <PostList
        posts={matches}
        empty={term ? "没有匹配的文章，请换个关键词。" : undefined}
      />
    </>
  );
}
