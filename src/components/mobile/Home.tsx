import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { TbBook, TbSearch } from "react-icons/tb";
import { site } from "~/lib/profile";
import { type App, type Post, names, postURL, useLibrary } from "./model";

export const homeApps: App[] = [
  "blog",
  "project",
  "skill",
  "tags",
  "gallery",
  "now",
  "slides",
  "about",
];
const tabletApps: App[] = [
  "blog",
  "project",
  "skill",
  "tags",
  "slides",
  "about",
];
const phoneDock: App[] = ["message", "contact", "search", "theme"];
const tabletDock: App[] = [
  "message",
  "contact",
  "search",
  "gallery",
  "calendar",
  "now",
  "project",
  "blog",
  "apps",
];
const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
const weekday = (date: Date) => "周" + weekdays[date.getDay()];

function useClock() {
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setDate(new Date());
    const id = window.setInterval(tick, 15000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return date;
}

export function Status({
  inverse,
  reading,
}: {
  inverse: boolean;
  reading: boolean;
}) {
  const { pad } = useLibrary();
  const date = useClock();
  return (
    <header
      className={"status" + (inverse ? " inverse" : "")}
      aria-hidden="true"
    >
      <span className="time">
        {date.getHours()}:{String(date.getMinutes()).padStart(2, "0")}
      </span>
      {pad ? (
        <>
          <span className="date">
            {date.getMonth() + 1}月{date.getDate()}日 {weekday(date)}
          </span>
          {reading && <span className="appname">{site.shortTitle}</span>}
        </>
      ) : (
        <div className="island" />
      )}
      <div className="signal">
        {!pad && (
          <div className="bars">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        <svg viewBox="0 0 64 64" fill="currentColor">
          <path d="M1 21q31-26 62 0L56 29q-24-20-48 0ZM12 34q20-17 40 0l-7 8q-13-11-26 0ZM23 47q9-8 18 0L32 58Z" />
        </svg>
        <div className="battery" />
      </div>
    </header>
  );
}

export function Calendar() {
  const date = useClock();
  const year = date.getFullYear(),
    month = date.getMonth();
  const offset = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((offset + days) / 7) + 1;
  return (
    <span className="cal" aria-label={date.toLocaleDateString("zh-CN")}>
      <strong>{month + 1}月</strong>
      <span
        className="monthGrid"
        style={{ gridTemplateRows: "repeat(" + rows + ", 1fr)" }}
      >
        {weekdays.map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: days + offset }, (_, i) => {
          const day = i + 1 - offset;
          return (
            <span
              key={i}
              className={day === date.getDate() ? "today" : undefined}
            >
              {day > 0 ? day : null}
            </span>
          );
        })}
      </span>
    </span>
  );
}

export function Bow() {
  return <span aria-hidden="true" className="bow" />;
}

export function Glyph({ app }: { app: App }) {
  const date = new Date();
  return (
    <span aria-hidden="true" className={"glyph " + app}>
      {app === "calendar" ? (
        <>
          <small>{weekday(date)}</small>
          <b>{date.getDate()}</b>
        </>
      ) : (
        <svg viewBox="0 0 64 64">
          <use href={"/mobile/apps.svg#" + app} />
        </svg>
      )}
    </span>
  );
}

export function AppButton({
  app,
  docked = false,
}: {
  app: App;
  docked?: boolean;
}) {
  const { open } = useLibrary();
  return (
    <button
      className="appbutton"
      aria-label={names[app]}
      onClick={() => open(app)}
    >
      <Glyph app={app} />
      {!docked && <span className="label">{names[app]}</span>}
    </button>
  );
}

export function Dock() {
  const { pad } = useLibrary();
  return (
    <nav className="dock glass" aria-label="程序坞">
      {(pad ? tabletDock : phoneDock).map((app, i) => (
        <Fragment key={app}>
          {pad && i === 6 && <i />}
          <AppButton app={app} docked />
        </Fragment>
      ))}
    </nav>
  );
}

export function imageStyle(post: Post) {
  const url = post.coverImage;
  if (url && /^https?:\/\//i.test(url))
    return { backgroundImage: "url(" + JSON.stringify(url) + ")" };
}
export function Picture({
  post,
  kind,
}: {
  post: Post;
  kind: "hero" | "thumb";
}) {
  const { posts } = useLibrary();
  const i = posts.indexOf(post) % 3;
  return (
    <span
      aria-hidden="true"
      className={`picture ${kind} ${imageStyle(post) ? "" : "pic" + i}`}
      style={imageStyle(post)}
    />
  );
}

export function Home() {
  const { pad, open, recent } = useLibrary();
  return (
    <>
      <main className="home">
        <h1 className="sr-only">{site.title}</h1>
        <div className="widgets">
          <button className="widgetBtn" onClick={() => open("about")}>
            <span className="widget paper">
              <span className="logotype">
                {site.wordmarkLines[0]}
                {pad ? " " : <br />}
                {site.wordmarkLines[1]}
                <Bow />
                <svg viewBox="0 0 132 12" aria-hidden="true">
                  <path
                    d="M2 9Q54-2 128 6Q92 5 60 10"
                    fill="none"
                    stroke="#6fc5db"
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
              </span>
              <span className="sign">{site.shortSlogan}</span>
            </span>
            <span className="label">{site.shortTitle}</span>
          </button>
          <button
            className="widgetBtn"
            aria-label="日历"
            onClick={() => open("calendar")}
          >
            <span className="widget month">
              <Calendar />
            </span>
            <span className="label">日历</span>
          </button>
          {pad && (
            <Link
              href={recent ? postURL(recent) : "/blog"}
              className="widgetBtn"
              prefetch={false}
            >
              <span className="widget latest">
                {recent && <Picture post={recent} kind="hero" />}
                <span className="featurek">
                  <TbBook size={16} />
                  {recent ? "继续阅读" : "博客文章"}
                </span>
                <b>{recent?.title ?? site.shortTitle}</b>
                <span>{site.name}</span>
              </span>
              <span className="label">博客文章</span>
            </Link>
          )}
        </div>
        <nav className="apps" aria-label="主屏幕">
          {(pad ? tabletApps : homeApps).map((app) => (
            <AppButton app={app} key={app} />
          ))}
        </nav>
      </main>
      <button className="find glass" onClick={() => open("search")}>
        <TbSearch size={14} />
        搜索
      </button>
      <Dock />
    </>
  );
}
