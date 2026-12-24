"use client";
import Link from "next/link";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <div className="panel" role="alert">
      <h1>暂时无法打开</h1>
      <p>内容加载失败，请稍后重试。</p>
      <div className="chips">
        <button className="tag" onClick={reset}>
          重试
        </button>
        <Link href="/" className="tag">
          返回桌面
        </Link>
      </div>
    </div>
  );
}
