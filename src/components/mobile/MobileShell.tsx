"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { routeParam } from "~/lib/routeParam";
import { Home, Status } from "./Home";
import { PhoneLibrary, TabletLibrary } from "./Library";
import { Panels } from "./Panels";
import {
  LibraryContext,
  postURL,
  savedURL,
  tagURL,
  usePreference,
  type App,
  type Post,
  type Sheet,
} from "./model";
import "./mobile.css";

const panels: Record<string, Sheet | undefined> = {
  "/about": "about",
  "/projects": "project",
  "/skills": "skill",
  "/contact": "contact",
  "/search": "search",
  "/launchpad": "apps",
};
const empty: Post[] = [];

export default function MobileShell({
  pad,
  posts: index,
  preview,
  children,
}: {
  pad: boolean;
  posts: Post[] | null;
  preview: boolean;
  children: ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const query = useSearchParams();
  const posts = index ?? empty;
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((post) =>
      post.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1)),
    );
    return counts;
  }, [posts]);
  const article = path.startsWith("/blog/");
  const collection = path === "/blog" || article;
  const savedOnly = collection && query.get("view") === "saved";
  const selectedTag = path.startsWith("/tags/")
    ? routeParam(path.slice(6))
    : article && !savedOnly
      ? query.get("tag") ?? ""
      : "";
  const [bookmarks, storeBookmarks] = usePreference(
    "lyle-bookmarks",
    [] as string[],
    (v): v is string[] =>
      Array.isArray(v) && v.every((x) => typeof x === "string"),
  );
  const [last, setLast] = usePreference(
    "lyle-last-post",
    "",
    (v): v is string => typeof v === "string",
  );
  const [fontSize, setFontSize] = usePreference(
    "lyle-font-size",
    17,
    (v): v is number =>
      Number.isInteger(v) && typeof v === "number" && v >= 14 && v <= 23,
  );
  const [serif, setSerif] = usePreference(
    "lyle-serif",
    false,
    (v): v is boolean => typeof v === "boolean",
  );
  const [dark, setNight] = useState(
    () => document.documentElement.dataset.theme === "ink",
  );
  const [minimized, setMinimized] = useState("");
  const [dialog, setDialog] = useState<{ app: Sheet; detail?: number } | null>(
    null,
  );
  const routed = panels[path];
  const sheet = dialog?.app ?? routed;
  const saved = useMemo(() => {
    const stored = new Set(bookmarks);
    return new Set(posts.filter((p) => stored.has(p.slug)).map((p) => p.slug));
  }, [bookmarks, posts]);
  const visible = savedOnly
    ? posts.filter((p) => saved.has(p.slug))
    : selectedTag
      ? posts.filter((p) => p.tags.includes(selectedTag))
      : posts;
  const slug = article ? routeParam(path.slice(6)) : undefined;
  const current = posts.find((p) => p.slug === slug);
  const recent = posts.find((p) => p.slug === last) ?? posts[0];
  const suffix = savedOnly
    ? "?view=saved"
    : selectedTag
      ? "?tag=" + encodeURIComponent(selectedTag)
      : "";
  const back = savedOnly
    ? savedURL
    : selectedTag
      ? tagURL(selectedTag)
      : "/blog";
  const reading = path !== "/" && !routed;
  // Unknown URLs and missing tags must still render Next's server error page.
  const invalidTag =
    path.startsWith("/tags/") &&
    selectedTag &&
    !tags.has(selectedTag) &&
    index !== null;
  const missingPost = article && !current && index !== null;
  const useRouteContent =
    (!collection && path !== "/tags" && !selectedTag) ||
    Boolean(invalidTag || missingPost);
  const touch = useRef<React.Touch>();
  const [wide, setWide] = useState(false);
  const related = path + (query.size ? "?" + query.toString() : "");

  useEffect(() => {
    setDialog(null);
    if (!reading) setWide(false);
  }, [related, reading]);
  useEffect(() => {
    if (current && last !== current.slug) setLast(current.slug);
  }, [current, last, setLast]);

  const dismiss = useCallback(() => {
    setDialog(null);
    if (routed) router.replace("/");
  }, [routed, router]);
  function setDark(value: boolean) {
    const theme = value ? "ink" : "mint";
    setNight(value);
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("lyle-theme", theme);
    } catch {}
  }
  function bookmark(post: Post) {
    const remove = bookmarks.includes(post.slug);
    storeBookmarks(
      remove
        ? bookmarks.filter((slug) => slug !== post.slug)
        : [...bookmarks, post.slug],
    );
    if (remove && savedOnly) router.replace(savedURL);
  }
  function open(app: App | "settings", detail?: number) {
    if (app === "theme") {
      setDark(!dark);
      if (sheet) dismiss();
    } else if (app === "blog" || app === "tags") {
      setDialog(null);
      if (app === "tags") router.push("/tags");
      else if (!pad || !article) {
        router.push(
          minimized || (pad && posts[0] ? postURL(posts[0]) : "/blog"),
        );
        setMinimized("");
      }
    } else setDialog({ app, detail });
  }
  function home() {
    setDialog(null);
    router.push("/");
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (sheet === "search") dismiss();
        else setDialog({ app: "search" });
      } else if (e.key === "Escape" && !sheet && reading)
        router.push(!pad && current ? back : "/");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet, reading, current, back, pad, dismiss, router]);

  const inverse = (pad && !wide) || !reading || sheet === "search";
  return (
    <LibraryContext.Provider
      value={{
        pad,
        posts,
        preview,
        failed: !index,
        tags,
        current,
        selectedTag,
        savedOnly,
        visible,
        href: (post) => postURL(post) + suffix,
        back,
        saved,
        bookmark,
        recent,
        open,
        dark,
        setDark,
        fontSize,
        setFontSize,
        serif,
        setSerif,
      }}
    >
      <div
        className="touch-ui"
        style={{ "--size": fontSize + "px" } as CSSProperties}
      >
        <div
          className={pad ? "pad" : "phone"}
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0] : undefined;
          }}
          onTouchEnd={(e) => {
            const start = touch.current,
              end = e.changedTouches[0];
            touch.current = undefined;
            if (!start || !end || sheet) return;
            const dy = end.clientY - start.clientY;
            if (Math.abs(start.clientX - end.clientX) > 55) return;
            if (!reading && dy > 76) open("search");
            if (reading && start.clientY > innerHeight - 38 && dy < -55) home();
          }}
        >
          <div className="wall" />
          {reading && useRouteContent ? (
            <main className="page">
              <div className="scroll articleBody">{children}</div>
            </main>
          ) : reading ? (
            pad ? (
              <TabletLibrary
                wide={wide}
                setWide={setWide}
                minimize={() => {
                  setMinimized(related);
                  home();
                }}
              >
                {children}
              </TabletLibrary>
            ) : (
              <PhoneLibrary>{children}</PhoneLibrary>
            )
          ) : (
            <Home />
          )}
          <Status inverse={inverse} reading={reading} />
          {reading ? (
            <button
              className={"homebar" + (inverse ? " inverse" : "")}
              aria-label="回到主屏幕"
              onClick={home}
            />
          ) : (
            <span className="homebar inverse" aria-hidden="true" />
          )}
          {sheet && (
            <Panels
              key={sheet}
              app={sheet}
              detail={dialog?.detail}
              dismiss={dismiss}
              close={() => setDialog(null)}
            />
          )}
        </div>
      </div>
    </LibraryContext.Provider>
  );
}
