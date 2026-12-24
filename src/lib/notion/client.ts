import { Client } from "@notionhq/client";
import { env } from "../../env.js";

if (Boolean(env.NOTION_API_KEY) !== Boolean(env.NOTION_BLOG_DATABASE_ID)) {
  throw new Error("请同时设置 NOTION_API_KEY 和 NOTION_BLOG_DATABASE_ID");
}

export const databaseId = env.NOTION_BLOG_DATABASE_ID;
export const notion = new Client({ auth: env.NOTION_API_KEY });
export const isLocalPreview =
  !databaseId && process.env.NODE_ENV === "development";
