import { ArticleHeader } from "~/components/blog/ArticleHeader";
import { routeParam } from "~/lib/routeParam";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getAllPublishedBlogPosts } from "~/lib/notion/blog";
import { isLocalPreview } from "~/lib/notion/client";
import { renderNotionBlocks } from "~/lib/notion/renderer";
import { PreviewBody } from "~/components/blog/PreviewBody";
import OptimizedImage from "~/components/ui/OptimizedImage";

export const dynamic = "force-static";
export const revalidate = 86400;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getAllPublishedBlogPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const post = await getBlogPostBySlug(routeParam((await params).slug));
  if (!post) notFound();
  return {
    title: post.title,
    description: post.summary,
    robots: isLocalPreview ? { index: false } : undefined,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const slug = routeParam((await params).slug);
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();
  const html = await renderNotionBlocks(post.content ?? []);
  const length = html.replace(/<[^>]*>/g, "").trim().length;
  return (
    <article>
      <ArticleHeader author={post.author?.name} cover={post.coverImage}>
        <div className="by">
          <Link href="/blog">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            全部文章
          </Link>
          <nav className="chips" aria-label="文章标签">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={"/tags/" + encodeURIComponent(tag)}
                className="tag"
              >
                {tag}
              </Link>
            ))}
          </nav>
        </div>
        <h1>{post.title}</h1>
        <div className="signature">
          {(isLocalPreview || post.author?.name) && (
            <span>{post.author?.name ?? "Lyle Lu"}</span>
          )}
          {isLocalPreview && <span>前端笔记 · 示例文章</span>}
          {post.date && (
            <time dateTime={post.date}>{post.date.slice(0, 10)}</time>
          )}
          {!!length && (
            <span>{Math.max(1, Math.ceil(length / 300))} 分钟阅读</span>
          )}
        </div>
      </ArticleHeader>
      {post.coverImage && (
        <OptimizedImage
          src={post.coverImage}
          alt={post.title}
          width={1200}
          height={630}
          unoptimized
          priority
          className="cover"
          fallbackSrc="/images/placeholders/blog-placeholder.svg"
        />
      )}
      {isLocalPreview ? (
        <PreviewBody slug={slug} />
      ) : html ? (
        <div className="notion" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <p className="meta">这篇文章还没有正文。</p>
      )}
      {!isLocalPreview && (
        <footer>
          <Link className="tag" href="/blog">
            返回全部文章
          </Link>
        </footer>
      )}
    </article>
  );
}
