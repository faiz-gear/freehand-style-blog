import "~/styles/globals.css";
import type { Metadata, Viewport } from "next";
import MainLayout from "~/components/layout/MainLayout";
import { site } from "~/lib/profile";
import "~/styles/coquette.css";

export const revalidate = 86400;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: { default: site.title, template: site.titleTemplate },
  description: site.description,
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
