import { routeParam } from "~/lib/routeParam";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTags, getBlogPostsByTag } from "~/lib/notion/blog";
import { PostList } from "~/components/blog/PostList";
import { PreviewLabel } from "~/components/blog/PreviewLabel";

export const dynamic = "force-static";
export const revalidate = 86400;
type Props = { params: Promise<{ tag: string }> };

export async function generateStaticParams() {
  return (await getAllTags()).map((tag) => ({ tag }));
}
export async function generateMetadata({ params }: Props) {
  const tag = routeParam((await params).tag);
  return {
    title: tag + " · 文章标签",
    description: "浏览所有关于 " + tag + " 的文章。",
  };
}
export default async function TagPage({ params }: Props) {
  const tag = routeParam((await params).tag);
  const posts = await getBlogPostsByTag(tag);
  if (!posts.length) notFound();
  return (
    <section className="panel">
      <div className="panel-head">
        <h1>{tag}</h1>
        <Link className="tag" href="/tags">
          全部标签
        </Link>
      </div>
      <PreviewLabel />
      <PostList posts={posts} />
    </section>
  );
}
