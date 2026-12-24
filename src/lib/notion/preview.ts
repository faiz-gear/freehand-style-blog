import type { BlogPostListItem } from "~/types/blog";

// Shown only in development, before a Notion database is connected.
export const previewPosts: BlogPostListItem[] = [
 {slug:"css-center",title:"用 CSS 把元素放在正中间",summary:"用两行 CSS 让蝴蝶结留在盒子中央。",tag:"CSS"},
 {slug:"sketchbook",title:"把手绘的线条带进博客",summary:"一条水彩波浪线，和一张留白的纸。",tag:"设计"},
 {slug:"frontend",title:"从电子商务到前端开发",summary:"关于我为什么选择写代码。",tag:"生活"}
].map(({slug,title,summary,tag})=>({
 id:slug,slug,title,summary,tags:[tag],date:"",status:"Published"
}));
