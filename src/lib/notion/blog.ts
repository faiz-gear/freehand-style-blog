import { cache } from "react";
import { unstable_cache } from "next/cache";
import { previewPosts } from "./preview";
import { isLocalPreview, notion, databaseId } from "./client";
import type { BlogPost, BlogPostListItem } from "../../types/blog";
import type {
  PageObjectResponse,
  RichTextItemResponse,
  MultiSelectPropertyItemObjectResponse,
  DatePropertyItemObjectResponse,
  UrlPropertyItemObjectResponse,
  TitlePropertyItemObjectResponse,
  RichTextPropertyItemObjectResponse,
  BlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";

// Notion属性类型
type NotionProperty =
  | TitlePropertyItemObjectResponse
  | RichTextPropertyItemObjectResponse
  | MultiSelectPropertyItemObjectResponse
  | DatePropertyItemObjectResponse
  | UrlPropertyItemObjectResponse
  | Record<string, unknown>;

/**
 * 从Notion属性中提取文本内容
 */
function extractPlainText(property: NotionProperty): string {
  if (!property) return "";

  if ("title" in property && property.title && Array.isArray(property.title)) {
    return property.title
      .map((p: RichTextItemResponse) => p.plain_text)
      .join("");
  }

  if (
    "rich_text" in property &&
    property.rich_text &&
    Array.isArray(property.rich_text)
  ) {
    return property.rich_text
      .map((p: RichTextItemResponse) => p.plain_text)
      .join("");
  }

  return "";
}

/**
 * 从Notion属性中提取日期
 */
function extractDate(property: NotionProperty): string {
  if (!property || !("date" in property) || !property.date) return "";
  const dateObj = property.date as { start?: string };
  return dateObj.start ?? "";
}

/**
 * 从Notion属性中提取多选标签
 */
function extractMultiSelect(property: NotionProperty): string[] {
  if (
    !property ||
    !("multi_select" in property) ||
    !property.multi_select ||
    !Array.isArray(property.multi_select)
  )
    return [];
  return property.multi_select.map((item: { name: string }) => item.name);
}

/**
 * 从Notion属性中提取URL
 */
function extractUrl(property: NotionProperty): string {
  if (!property || !("url" in property) || !property.url) return "";
  return property.url as string;
}

/**
 * 将Notion页面转换为博客文章格式
 */
function convertNotionPageToBlogPost(
  page: PageObjectResponse,
): BlogPostListItem {
  const properties = page.properties;

  return {
    id: page.id,
    slug: extractPlainText(properties.slug as NotionProperty),
    title: extractPlainText(properties.title as NotionProperty),
    date: extractDate(properties.date as NotionProperty),
    summary: extractPlainText(properties.summary as NotionProperty),
    tags: extractMultiSelect(properties.tags as NotionProperty),
    coverImage: extractUrl(properties.coverImage as NotionProperty),
    status: "Published" as const,
  };
}

const published = { property: "status", select: { equals: "Published" } };
const CACHE_TTL_SECONDS = 86400;

type NotionLikeError = {
  status?: number;
  code?: string;
  headers?: { get?: (name: string) => string | null } | Record<string, string>;
  body?: string;
};

function getRetryDelayMs(error: unknown, attempt: number): number | null {
  if (!error || typeof error !== "object") return null;
  const err = error as NotionLikeError;
  const isRateLimit = err.status === 429 || err.code === "rate_limited";
  const isTransient = typeof err.status === "number" && err.status >= 500;
  if (!isRateLimit && !isTransient) return null;

  let retryAfterSec: number | null = null;
  if (err.headers && typeof err.headers === "object") {
    const raw =
      "get" in err.headers && typeof err.headers.get === "function"
        ? err.headers.get("retry-after")
        : (err.headers as Record<string, string | undefined>)["retry-after"];
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) retryAfterSec = parsed;
    }
  }
  if (retryAfterSec === null && typeof err.body === "string") {
    try {
      const parsed = JSON.parse(err.body) as {
        additional_data?: { retry_after?: string | number };
      };
      const val = Number(parsed.additional_data?.retry_after);
      if (Number.isFinite(val) && val > 0) retryAfterSec = val;
    } catch {
      // Ignore non-JSON error bodies
    }
  }

  const baseMs =
    retryAfterSec !== null
      ? Math.max(retryAfterSec * 1000, 1000)
      : Math.min(10000, 1000 * 2 ** attempt);
  const jitterMs = 150 + Math.floor(Math.random() * 450);
  return baseMs + jitterMs;
}

async function withNotionRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 6,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const delayMs =
        attempt < maxRetries ? getRetryDelayMs(error, attempt) : null;
      if (delayMs === null) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

// Keep the Notion database and credentials on the server. A configured database
// never falls back to example posts, even if the query returns no results.
async function listPosts(): Promise<BlogPostListItem[]> {
  const dbId = databaseId;
  if (!dbId) {
    if (!isLocalPreview) return [];
    return previewPosts;
  }
  const posts: BlogPostListItem[] = [];
  let cursor: string | undefined;
  do {
    const response = await withNotionRetry(() =>
      notion.databases.query({
        database_id: dbId,
        filter: published,
        sorts: [{ property: "date", direction: "descending" }],
        start_cursor: cursor,
      }),
    );
    for (const page of response.results) {
      if (page.object !== "page" || !("properties" in page)) continue;
      const post = convertNotionPageToBlogPost(page);
      if (post.slug) posts.push(post);
    }
    cursor = response.next_cursor ?? undefined;
  } while (cursor);
  return posts;
}

const getCachedPublishedPosts = unstable_cache(
  async (): Promise<BlogPostListItem[]> => listPosts(),
  ["notion-published-posts"],
  { revalidate: CACHE_TTL_SECONDS },
);

let inflightPublishedPosts: Promise<BlogPostListItem[]> | null = null;

// Deduplicate across static prerender workers via Next.js data cache and in-flight coalescing.
export const getAllPublishedBlogPosts = cache(
  async (): Promise<BlogPostListItem[]> => {
    if (!databaseId) return listPosts();
    inflightPublishedPosts ??= getCachedPublishedPosts().finally(() => {
      inflightPublishedPosts = null;
    });
    return inflightPublishedPosts;
  },
);

export const getBlogPostsByTag = cache(
  async (tag: string): Promise<BlogPostListItem[]> => {
    const posts = await getAllPublishedBlogPosts();
    return posts.filter((post) => post.tags.includes(tag));
  },
);

export async function getAllTags(): Promise<string[]> {
  const posts = await getAllPublishedBlogPosts();
  return Array.from(new Set(posts.flatMap((post) => post.tags)));
}

async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const dbId = databaseId;
  if (!dbId) {
    return isLocalPreview
      ? previewPosts.find((post) => post.slug === slug) ?? null
      : null;
  }
  const response = await withNotionRetry(() =>
    notion.databases.query({
      database_id: dbId,
      filter: {
        and: [published, { property: "slug", rich_text: { equals: slug } }],
      },
      page_size: 1,
    }),
  );
  const page = response.results[0];
  if (!page || page.object !== "page" || !("properties" in page)) return null;
  return {
    ...convertNotionPageToBlogPost(page),
    content: await getPageBlocks(page.id),
    author: {
      name: extractPlainText(page.properties.Author as NotionProperty),
      avatarUrl: extractUrl(page.properties.AuthorAvatar as NotionProperty),
    },
  };
}

const getCachedBlogPostBySlug = unstable_cache(
  async (slug: string): Promise<BlogPost | null> => fetchBlogPostBySlug(slug),
  ["notion-blog-post-by-slug"],
  { revalidate: CACHE_TTL_SECONDS },
);

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPost | null> => {
    if (!databaseId) return fetchBlogPostBySlug(slug);
    return getCachedBlogPostBySlug(slug);
  },
);

export async function getPageBlocks(
  pageId: string,
): Promise<BlockObjectResponse[]> {
  const blocks: BlockObjectResponse[] = [];
  let cursor: string | undefined;
  do {
    const response = await withNotionRetry(() =>
      notion.blocks.children.list({
        block_id: pageId,
        start_cursor: cursor,
      }),
    );
    for (const block of response.results) {
      if ("type" in block) blocks.push(block);
    }
    cursor = response.next_cursor ?? undefined;
  } while (cursor);
  return blocks;
}
