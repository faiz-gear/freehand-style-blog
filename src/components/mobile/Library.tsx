import Link from "next/link";
import { site } from "~/lib/profile";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  TbArrowsDiagonal,
  TbArrowsDiagonalMinimize2,
  TbBookmark,
  TbBookmarkFilled,
  TbBook,
  TbBookFilled,
  TbLayoutSidebar,
  TbChevronLeft,
  TbChevronRight,
  TbTag,
  TbTagFilled,
  TbMoon,
  TbSun,
  TbHome,
  TbSearch,
  TbCode,
  TbFolder,
  TbUserCircle,
} from "react-icons/tb";
import { Bow, Dock, Picture } from "./Home";
import {
  names,
  postURL,
  savedURL,
  tagURL,
  type Post,
  useLibrary,
} from "./model";
import { ArticleHeaderContext } from "../blog/ArticleHeader";

function TagList() {
  const { tags, selectedTag } = useLibrary();
  return (
    <>
      {Array.from(tags, ([tag, count], i) => (
        <Link
          key={tag}
          href={tagURL(tag)}
          prefetch={false}
          className={"row tagRow" + (selectedTag === tag ? " chosen" : "")}
        >
          <i className={"disc cat" + (i % 3)} />
          {tag}
          <span className="count">{count}</span>
          <TbChevronRight size={16} />
        </Link>
      ))}
    </>
  );
}

function PostRow({ post, split = false }: { post: Post; split?: boolean }) {
  const { href, current, posts } = useLibrary();
  const active = current === post;
  return (
    <Link
      className={"row postRow" + (active ? " current" : "")}
      href={href(post)}
      aria-current={active ? "page" : undefined}
      prefetch={false}
      scroll={false}
    >
      {!split && <Picture post={post} kind="thumb" />}
      <div>
        <span className={"tagline tag" + (posts.indexOf(post) % 3)}>
          {post.tags[0]}
        </span>
        <b>{post.title}</b>
        <span className="blurb">{post.summary}</span>
      </div>
      {!split && <TbChevronRight size={17} />}
    </Link>
  );
}

function Empty() {
  const { savedOnly, failed } = useLibrary();
  return (
    <div className="empty" role="status">
      {savedOnly ? <TbBookmark size={36} /> : <TbBook size={36} />}
      <b>
        {failed
          ? "文章加载失败"
          : savedOnly
            ? "还没有收藏"
            : "还没有已发布的文章"}
      </b>
      {failed ? (
        <button className="link" onClick={() => window.location.reload()}>
          重新加载
        </button>
      ) : (
        savedOnly && (
          <>
            <span>在文章中轻点书签，就能在这里接着读。</span>
            <Link href="/blog" className="link">
              浏览全部文章
            </Link>
          </>
        )
      )}
    </div>
  );
}

function Feed({ tagsPage }: { tagsPage: boolean }) {
  const { savedOnly, visible, selectedTag, preview, tags } = useLibrary();
  const feature = !savedOnly && !selectedTag && visible[0];
  return (
    <section className="feed">
      <div className="feed-title">
        <h1>
          {selectedTag ||
            (tagsPage ? "文章标签" : savedOnly ? "我的收藏" : "博客文章")}
        </h1>
        {preview && <span>本地示例</span>}
      </div>
      {tagsPage ? (
        <div className="tagsBox">
          {tags.size ? <TagList /> : "还没有文章标签。"}
        </div>
      ) : !visible.length ? (
        <Empty />
      ) : (
        <>
          {feature && (
            <>
              <Link
                href={postURL(feature)}
                className="feature"
                prefetch={false}
              >
                <Picture post={feature} kind="hero" />
                <span className="tagline tag0">{feature.tags[0]}</span>
                <b>{feature.title}</b>
                <span className="blurb">{feature.summary}</span>
              </Link>
              {visible.length > 1 && <h2>更多文章</h2>}
            </>
          )}
          {visible.slice(feature ? 1 : 0).map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </>
      )}
    </section>
  );
}

function Tools() {
  const { open, dark, setDark, saved, bookmark, current } = useLibrary();
  const checked = current && saved.has(current.slug);
  return (
    <div className="capsule">
      <button
        aria-label="阅读设置"
        className="quiet typeBtn"
        onClick={() => open("settings")}
      >
        <span>
          <small>A</small>A
        </span>
      </button>
      {current && (
        <button
          aria-label={checked ? "取消收藏" : "收藏文章"}
          aria-pressed={checked}
          className={"quiet" + (checked ? " active" : "")}
          onClick={() => bookmark(current)}
        >
          {checked ? <TbBookmarkFilled size={22} /> : <TbBookmark size={22} />}
        </button>
      )}
      <button
        aria-label={dark ? "切换到日间模式" : "切换到夜间模式"}
        className="quiet"
        onClick={() => setDark(!dark)}
      >
        {dark ? <TbSun size={21} /> : <TbMoon size={21} />}
      </button>
    </div>
  );
}

function ArticleHeading({
  author,
  cover,
}: {
  author?: string;
  cover?: string;
}) {
  const { current: post, preview } = useLibrary();
  if (!post) return null;
  return (
    <>
      <h1>{post.title}</h1>
      <div className="meta">
        <span className="avatar">
          <Bow />
        </span>
        <b>{author?.trim() ? author : "Lyle Lu"}</b>
        {post.tags.map((tag) => (
          <Link key={tag} href={tagURL(tag)} prefetch={false}>
            {tag}
          </Link>
        ))}
        {preview ? (
          <span>示例文章</span>
        ) : (
          post.date && (
            <time dateTime={post.date}>{post.date.slice(0, 10)}</time>
          )
        )}
      </div>
      {!cover && <Picture kind="hero" post={post} />}
    </>
  );
}

function Article({ children }: { children: ReactNode }) {
  const { current, visible, href, serif } = useLibrary();
  const next =
    current && visible.length > 1
      ? visible[(visible.indexOf(current) + 1) % visible.length]
      : null;
  return (
    <div className={"articleBody" + (serif ? " serif" : "")}>
      <ArticleHeaderContext.Provider value={current ? ArticleHeading : null}>
        {children}
      </ArticleHeaderContext.Provider>
      {next && (
        <Link className="next" href={href(next)} prefetch={false}>
          <span>下一篇</span>
          <b>{next.title}</b>
          <TbChevronRight size={17} />
        </Link>
      )}
    </div>
  );
}

export function PhoneLibrary({ children }: { children: ReactNode }) {
  const path = usePathname();
  const reading = path.startsWith("/blog/");
  const { selectedTag, savedOnly, open, back, current } = useLibrary();
  const tagsPage = path === "/tags";
  const actionBack = reading || !!selectedTag;
  const active = tagsPage || selectedTag ? 1 : savedOnly ? 2 : 0;
  const tabs = [
    ["文章", "/blog", TbBook, TbBookFilled],
    ["标签", "/tags", TbTag, TbTagFilled],
    ["收藏", savedURL, TbBookmark, TbBookmarkFilled],
  ] as const;
  return (
    <section className="page">
      <nav className="navBar">
        <Link
          className="circle"
          href={reading ? back : selectedTag ? "/tags" : "/"}
          aria-label={actionBack ? "返回" : "主屏幕"}
        >
          {actionBack ? <TbChevronLeft size={26} /> : <TbHome size={21} />}
        </Link>
        {reading && current ? (
          <Tools />
        ) : (
          <button
            className="circle authorBtn"
            aria-label="关于 Lyle"
            onClick={() => open("about")}
          >
            <Bow />
          </button>
        )}
      </nav>
      <div key={path + active} className="scroll content">
        {reading ? <Article>{children}</Article> : <Feed tagsPage={tagsPage} />}
      </div>
      {!reading && (
        <nav aria-label="文章导航" className="shelf">
          <div className="glass tabbar">
            {tabs.map(([label, url, Off, On], i) => (
              <Link
                href={url}
                key={label}
                aria-current={active === i ? "page" : undefined}
                className={active === i ? "active" : ""}
              >
                {active === i ? <On size={25} /> : <Off size={25} />}
                <span>{label}</span>
              </Link>
            ))}
          </div>
          <button
            className="circle"
            onClick={() => open("search")}
            aria-label="搜索文章"
          >
            <TbSearch size={27} />
          </button>
        </nav>
      )}
    </section>
  );
}

export function TabletLibrary({
  children,
  minimize,
  wide,
  setWide,
}: {
  children: ReactNode;
  minimize: () => void;
  wide: boolean;
  setWide: (value: boolean) => void;
}) {
  const { open, posts, visible, selectedTag, savedOnly, saved, preview, href } =
    useLibrary();
  const router = useRouter();
  const path = usePathname();
  const [focus, setFocus] = useState(false);
  const [sidebar, setSidebar] = useState<boolean>();
  const [compact, setCompact] = useState(
    () =>
      window.matchMedia("(orientation: portrait), (max-width: 990px)").matches,
  );
  const tagsPage = path === "/tags";
  const side = sidebar ?? (!compact || tagsPage);
  const reading = path.startsWith("/blog/");
  const first = visible[0];
  const redirect = !reading && !tagsPage && first ? href(first) : "";
  useEffect(() => {
    if (redirect) router.replace(redirect, { scroll: false });
  }, [redirect, router]);
  useEffect(() => {
    const query = window.matchMedia(
      "(orientation: portrait), (max-width: 990px)",
    );
    const change = () => {
      setCompact(query.matches);
      setSidebar(undefined);
    };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (compact) setSidebar(tagsPage);
  }, [compact, path, tagsPage]);
  const extra = [
    ["project", TbFolder],
    ["skill", TbCode],
    ["about", TbUserCircle],
  ] as const;
  const toggle = (
    <button
      className={side ? "quiet" : "circle"}
      onClick={() => setSidebar(!side)}
      aria-label={side ? "隐藏侧边栏" : "显示侧边栏"}
    >
      <TbLayoutSidebar size={22} />
    </button>
  );
  return (
    <>
      <section
        className={[
          "workspace",
          wide && "wide",
          focus && "focus",
          !side && "noSide",
          compact && "compact",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {!focus && side && (
          <aside className="side scroll">
            <div className="controls">
              <Link href="/" className="red" aria-label="关闭窗口" />
              <button
                className="yellow"
                onClick={minimize}
                aria-label="最小化"
              />
              <button
                className="green"
                onClick={() => setWide(!wide)}
                aria-label={wide ? "还原窗口" : "全屏"}
              />
              {toggle}
            </div>
            <Link href="/" className="logoLine">
              {site.wordmark}
              <Bow />
            </Link>
            <nav>
              <Link
                className={
                  "row collection" +
                  (!selectedTag && !savedOnly && !tagsPage ? " chosen" : "")
                }
                href="/blog"
              >
                <TbBook size={21} />
                全部文章<span className="count">{posts.length}</span>
              </Link>
              <Link
                className={"row collection" + (savedOnly ? " chosen" : "")}
                href={savedURL}
              >
                <TbBookmark size={21} />
                我的收藏<span className="count">{saved.size}</span>
              </Link>
            </nav>
            <h3>文章标签</h3>
            <TagList />
            <h3>更多</h3>
            {extra.map(([app, Icon]) => (
              <button
                className="row collection"
                key={app}
                onClick={() => open(app)}
              >
                <Icon size={21} />
                {names[app]}
              </button>
            ))}
          </aside>
        )}
        {!focus && (!compact || !side) && (
          <div className="column">
            <div className="strip">
              {!side && toggle}
              <b>{selectedTag || (savedOnly ? "我的收藏" : "全部文章")}</b>
              <button
                className="circle"
                aria-label="搜索文章"
                onClick={() => open("search")}
              >
                <TbSearch size={21} />
              </button>
            </div>
            <div key={selectedTag + savedOnly} className="scroll padlist">
              {preview && <span className="sample">本地示例</span>}
              {visible.map((post) => (
                <PostRow key={post.id} post={post} split />
              ))}
            </div>
          </div>
        )}
        <section className="readerPane">
          <nav className="navBar">
            {reading ? (
              <button
                className="circle"
                aria-label={focus ? "退出专注阅读" : "专注阅读"}
                onClick={() => setFocus(!focus)}
              >
                {focus ? (
                  <TbArrowsDiagonalMinimize2 size={21} />
                ) : (
                  <TbArrowsDiagonal size={21} />
                )}
              </button>
            ) : (
              <Link className="circle" href="/" aria-label="主屏幕">
                <TbHome size={21} />
              </Link>
            )}
            {reading && <Tools />}
          </nav>
          <div key={path} className="scroll content">
            {reading ? (
              <Article>{children}</Article>
            ) : tagsPage ? (
              <Feed tagsPage />
            ) : !first ? (
              <Empty />
            ) : (
              <div role="status" className="empty">
                正在打开…
              </div>
            )}
          </div>
        </section>
        {!wide && (
          <button
            className="handle"
            aria-label="全屏阅读"
            onClick={() => setWide(true)}
          />
        )}
      </section>
      {!wide && <Dock />}
    </>
  );
}
