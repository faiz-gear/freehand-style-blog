import DeviceLayout from "./DeviceLayout";
import { getAllPublishedBlogPosts } from "~/lib/notion/blog";
import { isLocalPreview } from "~/lib/notion/client";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Only the public index goes to the client. Article blocks stay in the route.
  const posts = await getAllPublishedBlogPosts().catch((error: unknown) => {
    console.error("Unable to load the desktop article index", error);
    return null;
  });
  const date = new Date();
  return (
    <DeviceLayout
      posts={posts}
      isLocalPreview={isLocalPreview}
      initialDate={[date.getFullYear(), date.getMonth(), date.getDate()]}
    >
      {children}
    </DeviceLayout>
  );
}
