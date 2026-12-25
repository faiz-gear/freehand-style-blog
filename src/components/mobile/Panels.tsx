import Link from "next/link";
import dynamic from "next/dynamic";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  TbX,
  TbCircleX,
  TbSearch,
  TbChevronRight,
  TbFolder,
  TbCode,
  TbMoon,
  TbSun,
} from "react-icons/tb";
import {
  biography,
  contacts,
  groups,
  now,
  profileFaq,
  projects,
  site,
} from "~/lib/profile";
import { AppButton, Calendar, Glyph, Picture, homeApps } from "./Home";
import {
  names,
  postURL,
  tagURL,
  useLibrary,
  type App,
  type Sheet,
} from "./model";

const Slides = dynamic(
  () => import("../desktop/PptView").then((m) => m.PptView),
  { loading: () => <p role="status">正在打开幻灯片…</p> },
);
const allApps: App[] = [...homeApps, "contact", "message", "theme", "search"];
const faq = [
  ...profileFaq.map(({ q, a }) => [q, a] as const),
  [
    "怎么找文章？",
    "轻点主屏幕上的「博客文章」，也可以用「搜索」查找标题和标签。",
  ],
  ["怎么联系你？", "主屏幕下方的邮件图标里有我的联系方式。"],
] as const;

function Settings() {
  const { dark, setDark, serif, setSerif, fontSize, setFontSize } =
    useLibrary();
  return (
    <>
      <div className="choose settings">
        <span>字号</span>
        <div>
          <button
            className="smallA"
            aria-label="减小字号"
            disabled={fontSize <= 14}
            onClick={() => setFontSize(fontSize - 1)}
          >
            A
          </button>
          <b aria-live="polite">{fontSize}</b>
          <button
            className="bigA"
            aria-label="增大字号"
            disabled={fontSize >= 23}
            onClick={() => setFontSize(fontSize + 1)}
          >
            A
          </button>
        </div>
      </div>
      <div className="choose settings">
        <span>字体</span>
        <div>
          <button
            className={!serif ? "on" : ""}
            aria-pressed={!serif}
            onClick={() => setSerif(false)}
          >
            系统
          </button>
          <button
            className={serif ? "on" : ""}
            aria-pressed={serif}
            onClick={() => setSerif(true)}
          >
            宋体
          </button>
        </div>
      </div>
      <div className="choose settings">
        <span>外观</span>
        <div>
          <button
            className={!dark ? "on" : ""}
            aria-pressed={!dark}
            onClick={() => setDark(false)}
          >
            <TbSun size={18} />
            日间
          </button>
          <button
            className={dark ? "on" : ""}
            aria-pressed={dark}
            onClick={() => setDark(true)}
          >
            <TbMoon size={17} />
            夜读
          </button>
        </div>
      </div>
    </>
  );
}

function Spotlight({
  dismiss,
  close,
}: {
  dismiss: () => void;
  close: () => void;
}) {
  const { posts, tags, open, failed } = useLibrary();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const found = useRef<HTMLDivElement>(null);
  const term = query.trim().toLowerCase();
  const matches = (s: string) => s.toLowerCase().includes(term);
  const articles = posts.filter((p) =>
    [p.title, p.summary, ...p.tags].some(matches),
  );
  const categories = Array.from(tags.keys()).filter(matches);
  const skills = term
    ? groups.flatMap((g, index) =>
        g.items
          .filter((x) => matches(x.name))
          .map((x) => ({ key: index, name: x.name, sub: g.label })),
      )
    : [];
  const works = term
    ? projects.flatMap((p, index) =>
        matches(p.name) ? [{ key: index, name: p.name, sub: p.category }] : [],
      )
    : [];
  function group(title: string, list: ReactNode[]) {
    if (list.length)
      return (
        <>
          <h3>{title}</h3>
          <div className="glass hits">{list}</div>
        </>
      );
  }
  return (
    <section className="spot">
      <div className="scroll found" ref={found}>
        {group(
          term ? "文章" : "全部文章",
          articles.map((post) => (
            <Link
              className="result"
              key={post.id}
              href={postURL(post)}
              prefetch={false}
              onClick={close}
            >
              <Picture post={post} kind="thumb" />
              <div>
                <strong>{post.title}</strong>
                <span>
                  {["博客文章", post.tags[0]].filter(Boolean).join(" · ")}
                </span>
              </div>
              <TbChevronRight size={17} />
            </Link>
          )),
        )}
        {group(
          "标签",
          categories.map((tag) => (
            <Link
              key={tag}
              className="result"
              href={tagURL(tag)}
              prefetch={false}
              onClick={close}
            >
              <Glyph app="tags" />
              <div>
                <strong>{tag}</strong>
                <span>文章标签</span>
              </div>
              <TbChevronRight size={17} />
            </Link>
          )),
        )}
        {group(
          "项目与技能",
          [
            ...skills.map((s) => ({ ...s, app: "skill" as const })),
            ...works.map((p) => ({ ...p, app: "project" as const })),
          ].map((item) => (
            <button
              className="result"
              key={item.name}
              onClick={() => open(item.app, item.key)}
            >
              <Glyph app={item.app} />
              <div>
                <strong>{item.name}</strong>
                <span>
                  {names[item.app]} · {item.sub}
                </span>
              </div>
              <TbChevronRight size={17} />
            </button>
          )),
        )}
        {!articles.length &&
          !categories.length &&
          !skills.length &&
          !works.length && (
            <div role="status" className="glass zero">
              {failed
                ? "文章加载失败"
                : term
                  ? "没有匹配的内容"
                  : "还没有已发布的文章。"}
            </div>
          )}
      </div>
      <form
        className="kbdline bar"
        onSubmit={(event) => {
          event.preventDefault();
          found.current?.querySelector<HTMLElement>(".result")?.click();
        }}
      >
        <div className="searchbox glass">
          <TbSearch size={24} />
          <input
            ref={input}
            type="search"
            aria-label="搜索文章、标签或技能"
            placeholder="搜索文章、标签或技能"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              found.current?.scrollTo(0, 0);
            }}
          />
          {!!query && (
            <button
              type="button"
              aria-label="清空"
              className="quiet"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
            >
              <TbCircleX size={21} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="circle"
          aria-label="关闭搜索"
          onClick={dismiss}
        >
          <TbX size={24} />
        </button>
      </form>
    </section>
  );
}

function Details({
  app,
  detail,
  close,
}: {
  app: Sheet;
  detail?: number;
  close: () => void;
}) {
  const { posts, open } = useLibrary();
  const [selected, setSelected] = useState(detail);
  switch (app) {
    case "settings":
      return <Settings />;
    case "about":
      return (
        <>
          <div className="bio">
            {biography.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <button className="pill action" onClick={() => open("contact")}>
            联系我
          </button>
        </>
      );
    case "now":
      return now.map((text) => (
        <p className="field" key={text}>
          {text}
        </p>
      ));
    case "contact":
      return contacts.map(([name, label, url]) => (
        <a
          key={url}
          href={url}
          target={url.startsWith("mailto:") ? undefined : "_blank"}
          rel="noreferrer"
          className="field"
        >
          <b>{name}</b>
          {label}
        </a>
      ));
    case "skill":
    case "project":
      return (app === "project" ? projects : groups).map((x, i) => {
        const project = "tools" in x;
        const name = project ? x.name : x.label;
        return (
          <div key={name}>
            <button
              className="row menuItem"
              aria-expanded={selected === i}
              onClick={() => setSelected(selected === i ? undefined : i)}
            >
              {project ? <TbFolder size={22} /> : <TbCode size={22} />}
              <b>{name}</b>
              <TbChevronRight size={18} />
            </button>
            {selected === i && (
              <div className="note">
                {project ? (
                  <>
                    {x.description}
                    <p>{x.tools.join(" · ")}</p>
                  </>
                ) : (
                  x.items.map((item) => (
                    <p key={item.name}>
                      <b>{item.name}</b> · {item.description}
                    </p>
                  ))
                )}
              </div>
            )}
          </div>
        );
      });
    case "slides":
      return <Slides />;
    case "calendar":
      return <Calendar />;
    case "gallery":
      return (
        <div className="galleryList">
          {posts.map((p) => (
            <Link href={postURL(p)} key={p.id} prefetch={false} onClick={close}>
              <Picture kind="hero" post={p} />
              <b>{p.title}</b>
            </Link>
          ))}
          {!posts.length && (
            <>
              <div className="picture hero pic2" />
              <div className="picture hero pic0" />
            </>
          )}
        </div>
      );
    case "apps":
      return (
        <div className="appgrid">
          {allApps.map((app) => (
            <AppButton key={app} app={app} />
          ))}
        </div>
      );
    case "message":
      return (
        <>
          <div className="qa" aria-live="polite">
            <p>{site.aboutTitle}</p>
            {selected !== undefined && (
              <>
                <p className="userQ">{faq[selected]?.[0]}</p>
                <p>{faq[selected]?.[1]}</p>
              </>
            )}
          </div>
          {faq.map(([question], index) => (
            <button
              key={question}
              className="pill faq"
              onClick={() => setSelected(index)}
            >
              {question}
            </button>
          ))}
        </>
      );
  }
}

export function Panels({
  app,
  detail,
  dismiss,
  close,
}: {
  app: Sheet;
  detail?: number;
  dismiss: () => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title =
    app === "settings"
      ? "阅读设置"
      : app === "about"
        ? site.aboutTitle
        : app === "contact"
          ? "联系我"
          : app === "calendar"
            ? new Date().getFullYear() + " 年"
            : names[app];
  const search = app === "search";
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    if (search) dialog.querySelector("input")?.focus({ preventScroll: true });
    if (detail !== undefined)
      dialog
        .querySelector('[aria-expanded="true"]')
        ?.scrollIntoView({ block: "nearest" });
    const viewport = window.visualViewport;
    function fit() {
      if (!viewport || !search) return;
      dialog.style.height = viewport.height + "px";
      dialog.style.top = viewport.offsetTop + "px";
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      dialog.close();
    };
  }, [search, detail]);
  return (
    <dialog
      className={"shade" + (search ? " searchLayer" : "")}
      ref={ref}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      {search ? (
        <Spotlight dismiss={dismiss} close={close} />
      ) : (
        <section
          className={
            "sheet glass " +
            (app === "settings"
              ? "typeSheet"
              : app === "slides"
                ? "slidesSheet"
                : "")
          }
        >
          <div className="headerStrip">
            <h2>{title}</h2>
            <button aria-label="关闭" className="circle" onClick={dismiss}>
              <TbX size={20} />
            </button>
          </div>
          <div className="scroll detail">
            <Details app={app} detail={detail} close={close} />
          </div>
        </section>
      )}
    </dialog>
  );
}
