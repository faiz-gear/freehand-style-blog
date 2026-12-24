import { getAllPublishedBlogPosts } from "~/lib/notion/blog";
import { SearchPosts } from "~/components/blog/SearchPosts";
import { PreviewLabel } from "~/components/blog/PreviewLabel";

export const revalidate = 86400;
export const metadata = { title: "搜索文章" };
export default async function SearchPage() {
  const posts = await getAllPublishedBlogPosts();
  return (
    <section className="panel">
      <h1>搜索文章</h1>
      <PreviewLabel />
      <SearchPosts posts={posts} />
    </section>
  );
}
