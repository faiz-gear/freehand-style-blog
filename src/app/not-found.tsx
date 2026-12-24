import Link from "next/link";
export default function NotFound() {
  return (
    <div className="panel">
      <h1>没有找到这个页面</h1>
      <p>页面可能已经移动，或者文章尚未发布。</p>
      <Link className="tag" href="/blog">
        浏览全部文章
      </Link>
    </div>
  );
}
