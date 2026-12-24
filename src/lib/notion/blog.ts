import { cache } from "react";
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
    status: "Published" as const,
  };
}

const published = { property: "status", select: { equals: "Published" } };

// Keep the Notion database and credentials on the server. A configured database
// never falls back to example posts, even if the query returns no results.
async function listPosts(tag?: string): Promise<BlogPostListItem[]> {
  if (!databaseId) {
    if (!isLocalPreview) return [];
    return tag
      ? previewPosts.filter((post) => post.tags.includes(tag))
      : previewPosts;
  }
  const posts: BlogPostListItem[] = [];
  let cursor: string | undefined;
  do {
    const response = await notion.databases.query({
      database_id: databaseId,
      filter: tag
        ? {
            and: [
              published,
              { property: "tags", multi_select: { contains: tag } },
            ],
          }
        : published,
      sorts: [{ property: "date", direction: "descending" }],
      start_cursor: cursor,
    });
    for (const page of response.results) {
      if (page.object !== "page" || !("properties" in page)) continue;
      const post = convertNotionPageToBlogPost(page);
      if (post.slug) posts.push(post);
    }
    cursor = response.next_cursor ?? undefined;
  } while (cursor);
  return posts;
}

// Deduplicate metadata and page reads during a render. ISR handles the 24h route cache.
export const getAllPublishedBlogPosts = cache(() => listPosts());
export const getBlogPostsByTag = cache((tag: string) => listPosts(tag));

export async function getAllTags(): Promise<string[]> {
  const posts = await getAllPublishedBlogPosts();
  return Array.from(new Set(posts.flatMap((post) => post.tags)));
}

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPost | null> => {
    if (!databaseId) {
      return isLocalPreview
        ? previewPosts.find((post) => post.slug === slug) ?? null
        : null;
    }
    const response = await notion.databases.query({
      database_id: databaseId,
      filter: {
        and: [published, { property: "slug", rich_text: { equals: slug } }],
      },
      page_size: 1,
    });
    const page = response.results[0];
    if (!page || page.object !== "page" || !("properties" in page)) return null;
    return {
      ...convertNotionPageToBlogPost(page),
      content: await getPageBlocks(page.id),
      coverImage: extractUrl(page.properties.coverImage as NotionProperty),
      author: {
        name: extractPlainText(page.properties.Author as NotionProperty),
        avatarUrl: extractUrl(page.properties.AuthorAvatar as NotionProperty),
      },
    };
  },
);

export async function getPageBlocks(
  pageId: string,
): Promise<BlockObjectResponse[]> {
  const blocks: BlockObjectResponse[] = [];
  let cursor: string | undefined;
  do {
    const response = await notion.blocks.children.list({
      block_id: pageId,
      start_cursor: cursor,
    });
    for (const block of response.results) {
      if ("type" in block) blocks.push(block);
    }
    cursor = response.next_cursor ?? undefined;
  } while (cursor);
  return blocks;
}
