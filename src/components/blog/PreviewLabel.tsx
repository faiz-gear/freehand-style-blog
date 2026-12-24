import { isLocalPreview } from "~/lib/notion/client";

export function PreviewLabel() {
  return isLocalPreview ? (
    <p className="meta">本地示例文章 · 尚未连接 Notion</p>
  ) : null;
}
