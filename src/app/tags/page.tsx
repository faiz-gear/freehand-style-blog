import Link from "next/link";
import { getAllTags } from "~/lib/notion/blog";
import { PreviewLabel } from "~/components/blog/PreviewLabel";

export const revalidate = 86400;
export const metadata = { title: "文章标签" };
export default async function TagsPage() {
  const tags = await getAllTags();
  return (
    <section className="panel">
      <div className="panel-head">
        <h1>文章标签</h1>
        <Link className="tag" href="/blog">
          全部文章
        </Link>
      </div>
      <PreviewLabel />
      {!tags.length && <p className="meta">还没有文章标签。</p>}
      <nav className="chips">
        {tags.map((tag) => (
          <Link
            className="tag"
            key={tag}
            href={"/tags/" + encodeURIComponent(tag)}
          >
            {tag}
          </Link>
        ))}
      </nav>
    </section>
  );
}
