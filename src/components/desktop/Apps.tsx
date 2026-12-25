// Adapted from Coquette Desktop Portfolio by Kedhareswer Naidu (MIT, see LICENSE).
import * as React from "react";
import Link from "next/link";
import { site } from "~/lib/profile";
import { Bow, DocIcon, DockIcon, FolderIcon, ProjectArt } from "./Icons";
import {
  answerFor,
  filterProjects,
  mailtoHref,
  monthGrid,
  SIZES,
  TAG_COLORS,
  type Kind,
  type Project,
  type Loc,
  type Win,
  type Ctx,
} from "./model";
export function AboutView({ c }: { c: Ctx }) {
  return (
    <div className="cdp-doc">
      <h2 className="cdp-doc-h">{c.about.title}</h2>
      {c.about.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <div className="cdp-doc-sign">
        <span>— {c.name}</span>
        <svg
          viewBox="0 0 40 28"
          width="26"
          height="18"
          className="cdp-svg"
          aria-hidden="true"
        >
          <Bow
            x={20}
            y={14}
            fill="var(--cdp-accent)"
            stroke="var(--cdp-deep)"
          />
        </svg>
      </div>
      {c.links.length > 0 && (
        <div className="cdp-chips">
          {c.links.map((l) => (
            <a
              key={l.url}
              className="cdp-chip"
              href={l.url}
              target="_blank"
              rel="noreferrer"
            >
              {l.label} ↗
            </a>
          ))}
          <button
            type="button"
            className="cdp-chip is-solid"
            onClick={() => c.openKind("contact")}
          >
            say hello
          </button>
        </div>
      )}
    </div>
  );
}

export function FinderView({
  win,
  c,
  go,
  narrow,
}: {
  win: Win;
  c: Ctx;
  go: (loc: Loc, push?: boolean) => void;
  narrow: boolean;
}) {
  const loc = win.hist[win.hi]!;
  const [query, setQuery] = React.useState("");
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [sel, setSel] = React.useState(null as string | null);
  const folder = c.folders.find((f) => f.id === loc.folder) ?? null;
  const scope = folder ? folder.projects : c.projects;
  const items = filterProjects(scope, query, loc.tag);
  const project = loc.project
    ? c.projects.find(
        (p) => p.id === loc.project && p.folderId === loc.folder,
      ) ?? null
    : null;
  const open = (p: Project) =>
    p.path
      ? c.openProject(p)
      : go({ folder: p.folderId, project: p.id, tag: null });

  React.useEffect(() => setSel(null), [loc.folder, loc.tag, loc.project]);

  return (
    <div className="cdp-finder">
      <div className="cdp-toolbar">
        <button
          type="button"
          className="cdp-tb"
          aria-label="Back"
          disabled={win.hi === 0}
          onClick={() => go(win.hist[win.hi - 1]!, false)}
        >
          ‹
        </button>
        <button
          type="button"
          className="cdp-tb"
          aria-label="Forward"
          disabled={win.hi >= win.hist.length - 1}
          onClick={() => go(win.hist[win.hi + 1]!, false)}
        >
          ›
        </button>
        <label className="cdp-search">
          <svg
            viewBox="0 0 16 16"
            width="11"
            height="11"
            className="cdp-svg"
            aria-hidden="true"
          >
            <circle
              cx="7"
              cy="7"
              r="4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="m10.5 10.5 3 3"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <input
            value={query}
            placeholder="Search"
            aria-label="Search projects"
            onChange={(e) => {
              setQuery(e.target.value);
              if (project) go({ ...loc, project: null });
            }}
          />
        </label>
        <div className="cdp-seg" role="group" aria-label="View">
          <button
            type="button"
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
            aria-label="Icons"
          >
            <svg
              viewBox="0 0 16 16"
              width="11"
              height="11"
              className="cdp-svg"
              aria-hidden="true"
            >
              <path
                d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"
                fill="currentColor"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            aria-label="List"
          >
            <svg
              viewBox="0 0 16 16"
              width="11"
              height="11"
              className="cdp-svg"
              aria-hidden="true"
            >
              <path
                d="M2 3h12M2 8h12M2 13h12"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </button>
        </div>
      </div>
      <div className="cdp-finder-body">
        {!narrow && (
          <nav className="cdp-side" aria-label="Sidebar">
            <p className="cdp-side-h">Favorites</p>
            <button
              type="button"
              className={
                "cdp-side-i" + (!loc.folder && !loc.tag ? " is-on" : "")
              }
              onClick={() => go({ folder: null, project: null, tag: null })}
            >
              <i style={{ background: "#3b82f6" }} />
              <span>Recents</span>
            </button>
            {c.folders.map((f, i) => (
              <button
                type="button"
                key={f.id}
                className={
                  "cdp-side-i" +
                  (loc.folder === f.id && !loc.tag ? " is-on" : "")
                }
                onClick={() => go({ folder: f.id, project: null, tag: null })}
              >
                <i
                  style={{
                    background: [
                      "var(--deep)",
                      "#34c759",
                      "#f2c94c",
                      "#a855f7",
                      "#f6a23c",
                    ][i % 5],
                  }}
                />
                <span>{f.title}</span>
              </button>
            ))}
            <p className="cdp-side-h">Tags</p>
            {c.tags.map((t, i) => (
              <button
                type="button"
                key={t}
                className={"cdp-side-i" + (loc.tag === t ? " is-on" : "")}
                onClick={() => go({ folder: null, project: null, tag: t })}
              >
                <i style={{ background: TAG_COLORS[i % TAG_COLORS.length] }} />
                <span>{t}</span>
              </button>
            ))}
          </nav>
        )}
        <div
          className="cdp-main"
          onClick={(e) => e.target === e.currentTarget && setSel(null)}
        >
          {project ? (
            <article className="cdp-detail">
              <div className="cdp-shot">
                <ProjectArt project={project} />
              </div>
              <div className="cdp-detail-info">
                <h3>{project.name}</h3>
                <p className="cdp-muted">
                  {[project.role, project.year].filter(Boolean).join(" · ")}
                </p>
                {project.description && <p>{project.description}</p>}
                {(project.tags ?? []).length > 0 && (
                  <div className="cdp-chips">
                    {(project.tags ?? []).map((t) => (
                      <button
                        type="button"
                        key={t}
                        className="cdp-chip"
                        onClick={() =>
                          go({ folder: null, project: null, tag: t })
                        }
                      >
                        <i
                          style={{
                            background:
                              TAG_COLORS[
                                Math.max(0, c.tags.indexOf(t)) %
                                  TAG_COLORS.length
                              ],
                          }}
                        />
                        {t}
                      </button>
                    ))}
                  </div>
                )}
                <div className="cdp-chips">
                  {project.url ? (
                    <a
                      className="cdp-chip is-solid"
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      visit site ↗
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="cdp-chip is-solid"
                      onClick={() => c.openKind("contact")}
                    >
                      ask about it
                    </button>
                  )}
                </div>
              </div>
            </article>
          ) : items.length === 0 ? (
            <p className="cdp-empty">
              {query ? "未找到匹配的内容" : "暂无内容"}
            </p>
          ) : view === "grid" ? (
            <div className="cdp-grid" role="list">
              {items.map((p) => (
                <button
                  type="button"
                  role="listitem"
                  key={p.folderId + "/" + p.id}
                  title={p.name}
                  className={
                    "cdp-file" +
                    (sel === p.folderId + "/" + p.id ? " is-sel" : "")
                  }
                  onClick={(e) => {
                    setSel(p.folderId + "/" + p.id);
                    if (e.detail === 0) open(p);
                  }}
                  onPointerUp={(e) => e.pointerType === "touch" && open(p)}
                  onDoubleClick={() => open(p)}
                >
                  <FolderIcon style="plain" uid={c.uid} size={46} />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="cdp-list" role="table">
              <div className="cdp-row is-head" role="row">
                <span>Name</span>
                <span>Year</span>
                <span>Kind</span>
              </div>
              {items.map((p) => (
                <button
                  type="button"
                  role="row"
                  key={p.folderId + "/" + p.id}
                  title={p.name}
                  className={
                    "cdp-row" +
                    (sel === p.folderId + "/" + p.id ? " is-sel" : "")
                  }
                  onClick={(e) => {
                    setSel(p.folderId + "/" + p.id);
                    if (e.detail === 0) open(p);
                  }}
                  onPointerUp={(e) => e.pointerType === "touch" && open(p)}
                  onDoubleClick={() => open(p)}
                >
                  <span>
                    <FolderIcon style="plain" uid={c.uid} size={16} />{" "}
                    <span>{p.name}</span>
                  </span>
                  <span>{p.year ?? "—"}</span>
                  <span>{p.role ?? "Project"}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="cdp-status">
        {!project && (
          <Link
            className="finder-index"
            href={folder ? "/" + folder.id : "/blog"}
            scroll={false}
          >
            {folder ? "查看全部" : "全部文章"}
          </Link>
        )}
        {project
          ? project.name
          : items.length + (items.length === 1 ? " item" : " items")}
      </div>
    </div>
  );
}

export function ContactView({ c }: { c: Ctx }) {
  const [from, setFrom] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const href = mailtoHref(
    c.email,
    subject || site.mailSubject,
    body + (from ? "\n\n— " + from : ""),
  );
  return (
    <div className="cdp-mail">
      <div className="cdp-toolbar">
        <a
          className="cdp-send"
          href={href}
          onClick={() => {
            setSent(true);
            window.setTimeout(() => setSent(false), 2400);
          }}
          aria-label="Send"
        >
          <svg
            viewBox="0 0 16 16"
            width="13"
            height="13"
            className="cdp-svg"
            aria-hidden="true"
          >
            <path d="M1.5 7.5 14.5 2l-4 12-3-5z" fill="currentColor" />
          </svg>
          {sent ? "opening mail…" : "send"}
        </a>
        <button
          type="button"
          className="cdp-chip"
          onClick={() => {
            try {
              void navigator.clipboard
                .writeText(c.email)
                .then(() => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                })
                .catch(() => setCopied(false));
            } catch {
              /* clipboard unavailable */
            }
          }}
        >
          {copied ? "copied!" : "copy address"}
        </button>
      </div>
      <label className="cdp-field">
        <span>To:</span>
        <b className="cdp-to">{c.email}</b>
      </label>
      <label className="cdp-field">
        <span>From:</span>
        <input
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="your name"
        />
      </label>
      <label className="cdp-field">
        <span>Subject:</span>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={site.mailSubject}
        />
      </label>
      <textarea
        className="cdp-body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Tell me about your project…"
        aria-label="Message"
      />
      {c.links.length > 0 && (
        <div className="cdp-chips cdp-pad">
          {c.links.map((l) => (
            <a
              key={l.url}
              className="cdp-chip"
              href={l.url}
              target="_blank"
              rel="noreferrer"
            >
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
      {sent && (
        <div className="cdp-plane" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="28" height="28" className="cdp-svg">
            <path d="M1.5 7.5 14.5 2l-4 12-3-5z" fill="var(--cdp-deep)" />
          </svg>
        </div>
      )}
    </div>
  );
}

export function CalendarView({ c }: { c: Ctx }) {
  const today = React.useMemo(() => new Date(), []);
  const [cur, setCur] = React.useState({
    y: today.getFullYear(),
    m: today.getMonth(),
  });
  const weeks = monthGrid(cur.y, cur.m);
  const label = new Date(cur.y, cur.m, 1).toLocaleString("en", {
    month: "long",
    year: "numeric",
  });
  const shift = (d: number) =>
    setCur((s) => ({
      y: s.y + Math.floor((s.m + d) / 12),
      m: (((s.m + d) % 12) + 12) % 12,
    }));
  return (
    <div className="cdp-cal">
      <div className="cdp-cal-head">
        <b>{label}</b>
        <span>
          <button
            type="button"
            className="cdp-tb"
            aria-label="Previous month"
            onClick={() => shift(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="cdp-tb"
            aria-label="Next month"
            onClick={() => shift(1)}
          >
            ›
          </button>
        </span>
      </div>
      <div className="cdp-cal-grid" role="grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="cdp-cal-dow">
            {d}
          </span>
        ))}
        {weeks.flat().map((d, i) => {
          const isToday =
            d === today.getDate() &&
            cur.m === today.getMonth() &&
            cur.y === today.getFullYear();
          const weekend = i % 7 >= 5;
          return (
            <span
              key={i}
              className={
                "cdp-cal-d" +
                (isToday ? " is-today" : "") +
                (weekend ? " is-off" : "")
              }
            >
              {d ?? ""}
            </span>
          );
        })}
      </div>
      <p className="cdp-avail">
        <i />
        {c.availability}
      </p>
      <a
        className="cdp-chip is-solid"
        href={mailtoHref(c.email, "Let's book a call", "")}
      >
        book a call
      </a>
    </div>
  );
}

type Msg = { me: boolean; text: string };

export function MessagesView({ c }: { c: Ctx }) {
  const first = c.name.split(" ")[0];
  const [msgs, setMsgs] = React.useState<Msg[]>([
    { me: false, text: "嗨，我是 " + first + "。这里是自动问答，想聊什么？✿" },
  ]);
  const [typing, setTyping] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const end = React.useRef(null as HTMLDivElement | null);
  const timer = React.useRef(null as number | null);
  React.useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs, typing]);
  React.useEffect(
    () => () =>
      void (timer.current !== null && window.clearTimeout(timer.current)),
    [],
  );
  const ask = (q: string, a?: string) => {
    if (!q.trim() || typing) return;
    setMsgs((m) => [...m, { me: true, text: q }]);
    setTyping(true);
    const reply =
      a ?? answerFor(q, c.faq, "欢迎写信给我，我们可以接着聊。" + c.email);
    timer.current = window.setTimeout(
      () => {
        setTyping(false);
        setMsgs((m) => [...m, { me: false, text: reply }]);
      },
      700 + Math.min(1400, reply.length * 12),
    );
  };
  return (
    <div className="cdp-msgs">
      <div className="cdp-thread">
        <p className="cdp-thread-to">
          To: <b>{c.name}</b>
        </p>
        {msgs.map((m, i) => (
          <p key={i} className={"cdp-bubble" + (m.me ? " is-me" : "")}>
            {m.text}
          </p>
        ))}
        {typing && (
          <p className="cdp-bubble cdp-typing" aria-label="typing">
            <i />
            <i />
            <i />
          </p>
        )}
        <div ref={end} />
      </div>
      <div className="cdp-suggest">
        {c.faq.map((f) => (
          <button
            type="button"
            key={f.q}
            className="cdp-chip"
            onClick={() => ask(f.q, f.a)}
            disabled={typing}
          >
            {f.q}
          </button>
        ))}
      </div>
      <form
        className="cdp-compose"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="iMessage"
          aria-label="Message"
        />
        <button type="submit" aria-label="Send" disabled={!draft.trim()}>
          ↑
        </button>
      </form>
    </div>
  );
}

export function GalleryView({ c }: { c: Ctx }) {
  return (
    <div className="cdp-gallery">
      {c.projects.map((p) => (
        <button
          type="button"
          key={p.folderId + "/" + p.id}
          title={p.name}
          className="cdp-tile"
          onClick={(e) => c.openProject(p, { x: e.clientX, y: e.clientY })}
        >
          <ProjectArt project={p} />
          <span>{p.name}</span>
        </button>
      ))}
    </div>
  );
}

export function NotesView({ c }: { c: Ctx }) {
  const [done, setDone] = React.useState({} as Record<number, boolean>);
  const date = new Date().toLocaleDateString("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return (
    <div className="cdp-notes">
      <p className="cdp-muted">{date}</p>
      <h3>now ✿</h3>
      <ul>
        {c.now.map((t, i) => (
          <li key={i}>
            <label>
              <input
                type="checkbox"
                checked={!!done[i]}
                onChange={() => setDone((d) => ({ ...d, [i]: !d[i] }))}
              />
              <span>{t}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MusicView({ c }: { c: Ctx }) {
  const { playing, play, stop } = c.music;
  return (
    <div className="cdp-music" data-playing={playing ? "on" : "off"}>
      <div className="cdp-disc" aria-hidden="true">
        <svg viewBox="0 0 80 80" className="cdp-svg" width="80" height="80">
          <circle cx="40" cy="40" r="38" fill="#1d1d20" />
          {[32, 26, 20].map((r) => (
            <circle
              key={r}
              cx="40"
              cy="40"
              r={r}
              fill="none"
              stroke="#fff"
              strokeOpacity=".08"
            />
          ))}
          <circle cx="40" cy="40" r="13" fill="var(--cdp-accent)" />
          <circle cx="40" cy="40" r="2.5" fill="#1d1d20" />
        </svg>
        <svg
          viewBox="0 0 40 28"
          width="30"
          height="21"
          className="cdp-svg cdp-disc-bow"
        >
          <Bow
            x={20}
            y={14}
            fill="var(--cdp-accent)"
            stroke="var(--cdp-deep)"
          />
        </svg>
      </div>
      <div className="cdp-music-info">
        <b>{c.song.title}</b>
        <span className="cdp-muted">{c.song.artist}</span>
        <div className="cdp-eq" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} style={{ animationDelay: i * -0.17 + "s" }} />
          ))}
        </div>
        <button
          type="button"
          className="cdp-chip is-solid"
          onClick={playing ? stop : play}
          aria-pressed={playing}
        >
          {playing ? "❚❚ pause" : "▶ play"}
        </button>
      </div>
    </div>
  );
}

export function SkillsView({ c }: { c: Ctx }) {
  return (
    <div className="cdp-skills">
      {c.skills.map((s, i) => (
        <div
          key={s}
          className="cdp-skill"
          style={{ animationDelay: i * 40 + "ms" }}
        >
          <span
            className="cdp-skill-badge"
            style={{
              background:
                i % 3 === 0
                  ? "var(--cdp-deep)"
                  : i % 3 === 1
                    ? "var(--cdp-accent)"
                    : "var(--edge)",
              color: i % 3 === 1 ? "var(--cdp-deep)" : "#fff",
            }}
          >
            {s.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}
          </span>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
}

const TRASH = [
  "portfolio-v1-FINAL-final.fig",
  "comic-sans-experiment.css",
  "lorem-ipsum.txt",
  "marquee-tag.html",
];

export function TrashView() {
  const [items, setItems] = React.useState(TRASH);
  const [emptying, setEmptying] = React.useState(false);
  return (
    <div className="cdp-trash">
      {items.length ? (
        <>
          <ul className={emptying ? "is-emptying" : ""}>
            {items.map((t, i) => (
              <li key={t} style={{ animationDelay: i * 70 + "ms" }}>
                <DocIcon tone="ink" size={14} /> {t}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="cdp-chip is-solid"
            onClick={() => {
              setEmptying(true);
              window.setTimeout(() => {
                setItems([]);
                setEmptying(false);
              }, 520);
            }}
          >
            empty trash
          </button>
        </>
      ) : (
        <p className="cdp-empty">
          Trash is empty — only the good stuff stays.
          <button
            type="button"
            className="cdp-link"
            onClick={() => setItems(TRASH)}
          >
            put it back
          </button>
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- overlays */

export function Launchpad({ c, onClose }: { c: Ctx; onClose: () => void }) {
  const [q, setQ] = React.useState("");
  const items = filterProjects(c.projects, q, null);
  return (
    <div
      className="cdp-over cdp-launch"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-label="Launchpad"
    >
      <input
        className="cdp-launch-q"
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search"
        aria-label="Search work"
      />
      <div
        className="cdp-launch-grid"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {items.map((p, i) => (
          <button
            type="button"
            key={p.folderId + "/" + p.id}
            title={p.name}
            className="cdp-app"
            style={{ animationDelay: Math.min(i, 15) * 25 + "ms" }}
            onClick={(e) => c.openProject(p, { x: e.clientX, y: e.clientY })}
          >
            <span className="cdp-app-art">
              <ProjectArt project={p} square />
            </span>
            <span>{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

type Hit = {
  label: string;
  sub: string;
  project?: Project;
  folder?: string;
  kind?: Kind;
};

export function Spotlight({
  c,
  onClose,
  onPick,
}: {
  c: Ctx;
  onClose: () => void;
  onPick: (h: Hit) => void;
}) {
  const [q, setQ] = React.useState("");
  const [i, setI] = React.useState(0);
  const apps: Hit[] = (Object.keys(SIZES) as Kind[])
    .filter((k) => k !== "finder" && k !== "reader")
    .map((k) => ({ label: SIZES[k].title, sub: "Application", kind: k }));
  const all: Hit[] = [
    ...c.projects.map((p) => ({
      label: p.name,
      sub: c.folders.find((f) => f.id === p.folderId)?.title ?? "Project",
      project: p,
    })),
    ...c.folders.map((f) => ({ label: f.title, sub: "Folder", folder: f.id })),
    ...apps,
  ];
  const needle = q.trim().toLowerCase();
  const hits = (
    needle
      ? all.filter((h) =>
          (
            h.label +
            " " +
            h.sub +
            " " +
            (h.project?.tags ?? []).join(" ") +
            " " +
            (h.project?.description ?? "")
          )
            .toLowerCase()
            .includes(needle),
        )
      : all
  ).slice(0, 8);
  const cur = Math.min(i, Math.max(0, hits.length - 1));
  return (
    <div
      className="cdp-over cdp-spot-wrap"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="cdp-spot" role="dialog" aria-label="Spotlight">
        <div className="cdp-spot-in">
          <svg
            viewBox="0 0 16 16"
            width="18"
            height="18"
            className="cdp-svg"
            aria-hidden="true"
          >
            <circle
              cx="7"
              cy="7"
              r="4.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="m10.6 10.6 3.2 3.2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            autoFocus
            value={q}
            placeholder="Spotlight Search"
            aria-label="Spotlight Search"
            onChange={(e) => {
              setQ(e.target.value);
              setI(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setI((v) => Math.min(v + 1, hits.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setI((v) => Math.max(v - 1, 0));
              }
              if (e.key === "Enter" && hits[cur]) onPick(hits[cur]);
            }}
          />
        </div>
        {hits.length > 0 && (
          <ul className="cdp-spot-list" role="listbox">
            {hits.map((h, n) => (
              <li
                key={
                  h.project
                    ? h.project.folderId + "/" + h.project.id
                    : h.label + h.sub
                }
                role="option"
                aria-selected={n === cur}
              >
                <button
                  type="button"
                  className={n === cur ? "is-on" : ""}
                  onMouseEnter={() => setI(n)}
                  onClick={() => onPick(h)}
                >
                  <span className="cdp-spot-ic">
                    {h.project ? (
                      <FolderIcon style="plain" uid={c.uid} size={20} />
                    ) : h.folder ? (
                      <FolderIcon
                        style={
                          c.folders.find((f) => f.id === h.folder)?.style ??
                          "plain"
                        }
                        uid={c.uid}
                        size={20}
                      />
                    ) : (
                      <DockIcon
                        app={h.kind ?? "finder"}
                        uid={c.uid}
                        now={new Date()}
                      />
                    )}
                  </span>
                  <b>{h.label}</b>
                  <span className="cdp-muted">{h.sub}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
