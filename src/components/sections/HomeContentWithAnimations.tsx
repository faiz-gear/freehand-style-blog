"use client";

import Link from "next/link";
import { biography, site } from "~/lib/profile";
import {
  HandwritingText,
  PaperShake,
  InkSpread,
} from "~/components/animations";

// 定义博客文章类型
interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
}

export default function HomeContentWithAnimations({
  recentPosts,
}: {
  recentPosts: BlogPost[];
}) {
  return (
    <>
      <section className="mb-12 mt-8">
        <PaperShake intensity={0.5}>
          <div className="border-ink-primary bg-paper-secondary rotate-hand-slight-right rounded-lg border-2 border-dashed p-6">
            <HandwritingText
              text={site.aboutTitle}
              tag="h2"
              className="mb-4"
            />
            <div className="text-ink-secondary space-y-4">
              {biography.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
        </PaperShake>
      </section>

      {recentPosts.length > 0 && (
        <section className="my-12">
          <HandwritingText
            text="最新博客文章"
            tag="h2"
            className="mb-6 text-2xl font-semibold"
          />
          <div className="flex flex-col gap-6">
            {recentPosts.map((post) => (
              <InkSpread key={post.id} inkColor="rgba(120, 120, 120, 0.08)">
                <HomePostCard post={post} />
              </InkSpread>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/blog"
              className="border-ink-primary hover:bg-paper-secondary inline-block rounded-lg border-2 border-dashed px-6 py-2 transition-colors"
            >
              查看所有文章
            </Link>
          </div>
        </section>
      )}
    </>
  );
}

// 博客文章卡片组件
interface HomePostCardProps {
  post: BlogPost;
}

function HomePostCard({ post }: HomePostCardProps) {
  return (
    <div className="border-ink-primary hover:border-ink-accent hover:bg-paper-secondary rounded-lg border-2 border-dashed p-4 transition-all">
      <Link href={`/blog/${post.slug}`}>
        <h3 className="mb-2 line-clamp-2 break-words text-lg font-semibold">
          {post.title}
        </h3>
        <p className="text-ink-secondary mb-2 line-clamp-2">{post.summary}</p>
        <div className="text-ink-secondary flex items-center gap-4 text-sm">
          <span>{post.date}</span>
          <div className="flex gap-2">
            {post.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="bg-paper-tertiary rounded-full px-2 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </div>
  );
}
