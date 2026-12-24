import { redirect } from "next/navigation";
import { getAllPublishedBlogPosts } from "~/lib/notion/blog";

export const revalidate = 86400;
export default async function ReadLatest() {
  const [latest] = await getAllPublishedBlogPosts();
  redirect(latest ? "/blog/" + encodeURIComponent(latest.slug) : "/blog");
}
