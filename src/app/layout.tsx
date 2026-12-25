import "~/styles/globals.css";
import type { Metadata, Viewport } from "next";
import MainLayout from "~/components/layout/MainLayout";
import "~/styles/coquette.css";

export const revalidate = 86400;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: { default: "Lyle 的随笔涂鸦", template: "%s | Lyle 的博客" },
  description: "Lyle 的随笔涂鸦，记录编程、设计与生活。",
  icons: { icon: "/bow.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("lyle-theme")==="ink")document.documentElement.dataset.theme="ink"}catch{}`,
          }}
        />
      </head>
      <body>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
