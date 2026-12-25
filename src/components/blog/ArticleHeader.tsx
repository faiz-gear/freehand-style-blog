"use client";

import {
  createContext,
  useContext,
  type ComponentType,
  type ReactNode,
} from "react";

type Metadata = { author?: string; cover?: string };

// Keep the article body on the server. Only the surrounding controls vary by device.
export const ArticleHeaderContext =
  createContext<ComponentType<Metadata> | null>(null);

export function ArticleHeader({
  children,
  ...meta
}: Metadata & { children: ReactNode }) {
  const Header = useContext(ArticleHeaderContext);
  return Header ? <Header {...meta} /> : children;
}
