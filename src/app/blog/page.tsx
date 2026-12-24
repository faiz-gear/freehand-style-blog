import Link from "next/link";
import { getAllPublishedBlogPosts } from "~/lib/notion/blog";
import { PostList } from "~/components/blog/PostList";
import { PreviewLabel } from "~/components/blog/PreviewLabel";

export const metadata = {
  title: "博客文章",
  description: "浏览我的技术文章、教程和生活随笔。",
};
export const dynamic = "force-static";
export const revalidate = 86400;

export default async function BlogPage() {
  const posts = await getAllPublishedBlogPosts();
  return (
    <section className="panel">
      <div className="panel-head">
        <h1>博客文章</h1>
        <Link className="tag" href="/tags">
          文章标签
        </Link>
      </div>
      <PreviewLabel />
      <PostList posts={posts} />
    </section>
  );
}
