import Link from "next/link";
import type { BlogPostListItem } from "~/types/blog";

export function PostList({
  posts,
  empty = "还没有已发布的文章。",
}: {
  posts: BlogPostListItem[];
  empty?: string;
}) {
  if (!posts.length)
    return (
      <p className="meta" role="status">
        {empty}
      </p>
    );
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            className="row"
            href={"/blog/" + encodeURIComponent(post.slug)}
            prefetch={false}
          >
            <span className="row-copy">
              <strong>{post.title}</strong>
              {post.summary && <span>{post.summary}</span>}
            </span>
            <span className="row-end">
              {post.date && (
                <time dateTime={post.date}>{post.date.slice(0, 10)}</time>
              )}
              {post.tags[0]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
