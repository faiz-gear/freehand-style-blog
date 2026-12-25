// Adapted from Coquette Desktop Portfolio by Kedhareswer Naidu (MIT, see LICENSE).
"use client";
import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Bow, DocIcon, FolderIcon, DockIcon } from "./Icons";
import {
  AboutView,
  FinderView,
  ContactView,
  CalendarView,
  MessagesView,
  GalleryView,
  NotesView,
  MusicView,
  SkillsView,
  TrashView,
  Launchpad,
  Spotlight,
} from "./Apps";
import { PptView } from "./PptView";
import {
  DOCK_RESERVE,
  SIZES,
  DOCK,
  clamp,
  clampWindow,
  normalizeFolders,
  dockScale,
  placeWindow,
  compactSpot,
  titleOf,
  type Ctx,
  type Win,
  type Phase,
  type Project,
  type Wallpaper,
  type Loc,
  type Kind,
  type DockApp,
  type DesktopFolder,
} from "./model";
import { useMusicBox } from "./useMusicBox";
import { windowTitle } from "./navigation";
import { ThemeSwitch } from "./ThemeSwitch";
import { site } from "~/lib/profile";
export default function CoquetteDesktopPortfolio({
  children,
  folders: foldersIn,
  about,
  now,
  skills,
  faq,
  email,
  links,
  initialDate,
}: Pick<Ctx, "about" | "now" | "skills" | "faq" | "email" | "links"> & {
  children: React.ReactNode;
  folders: DesktopFolder[];
  initialDate: [number, number, number];
}) {
  const name = site.name;
  const aboutIcon = { x: 12.5, y: 24, label: "关于我" };
  const contactIcon = { x: 76, y: 80, label: "联系我" };
  const availability = site.availability;
  const song = { title: "ribbon waltz", artist: "music box · made in code" };
  const path = usePathname();
  const router = useRouter();
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const root = React.useRef(null as HTMLDivElement | null);
  const [desk, setDesk] = React.useState({ w: 1200, h: 800 });
  const compact = desk.w < 640;
  const [reduced, setReduced] = React.useState(false);
  const folders = React.useMemo(() => normalizeFolders(foldersIn), [foldersIn]);
  const projects = React.useMemo(
    // Tags are shortcuts to filtered article lists, not separate work in Recents.
    () => folders.flatMap((f) => (f.id === "tags" ? [] : f.projects)),
    [folders],
  );
  const tags = React.useMemo(
    () => [...new Set(projects.flatMap((p) => p.tags ?? []))].slice(0, 8),
    [projects],
  );
  const [today, setToday] = React.useState(() => new Date(...initialDate));

  const icons = React.useMemo(
    () => [
      {
        id: "about",
        label: aboutIcon.label ?? "about me",
        kind: "doc" as const,
        tone: "ink" as const,
        x: aboutIcon.x,
        y: aboutIcon.y,
      },
      ...folders.map((f) => ({
        id: "f:" + f.id,
        label: f.label,
        kind: "folder" as const,
        style: f.style,
        folder: f.id,
        x: f.x,
        y: f.y,
      })),
      {
        id: "contact",
        label: contactIcon.label ?? "contact me",
        kind: "doc" as const,
        tone: "accent" as const,
        x: contactIcon.x,
        y: contactIcon.y,
      },
    ],
    [
      folders,
      aboutIcon.x,
      aboutIcon.y,
      aboutIcon.label,
      contactIcon.x,
      contactIcon.y,
      contactIcon.label,
    ],
  );
  const [moved, setMoved] = React.useState(
    {} as Record<string, { x: number; y: number }>,
  );
  const [selected, setSelected] = React.useState(() => new Set([] as string[]));
  const [band, setBand] = React.useState(
    null as { x0: number; y0: number; x1: number; y1: number } | null,
  );
  const [wins, setWins] = React.useState([] as Win[]);
  const zTop = React.useRef(20);
  const winCount = React.useRef(0);
  const [launchpad, setLaunchpad] = React.useState(false);
  const [spot, setSpot] = React.useState(false);
  const [menu, setMenu] = React.useState(
    null as { x: number; y: number } | null,
  );
  const [wall, setWall] = React.useState<Wallpaper>("plain");
  const [bounce, setBounce] = React.useState(null as string | null);
  const [dockX, setDockX] = React.useState(null as number | null);
  const dockRefs = React.useRef({} as Record<string, HTMLButtonElement | null>);
  const dockBase = React.useRef({} as Record<string, number>);
  const music = useMusicBox();

  /* ---- measure ---- */
  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      setDesk(next);
      // Keep the title bar and controls within reach after a rotation or resize.
      setWins((ws) =>
        ws.map((win, index) => {
          if (
            win.x >= 0 &&
            win.y >= 0 &&
            win.x + win.w <= next.w &&
            win.y + win.h <= next.h - DOCK_RESERVE
          )
            return win;
          const bounds = placeWindow(
            next,
            SIZES[win.kind],
            index,
            next.w < 640,
          );
          return { ...win, ...bounds };
        }),
      );
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    setToday(new Date());
    const t = window.setInterval(() => setToday(new Date()), 60000);
    return () => {
      mq.removeEventListener("change", on);
      window.clearInterval(t);
    };
  }, []);

  const local = React.useCallback((cx: number, cy: number) => {
    const r = root.current?.getBoundingClientRect();
    return r ? { x: cx - r.left, y: cy - r.top } : { x: cx, y: cy };
  }, []);

  const dockPoint = React.useCallback(
    (key: string) => {
      const el = dockRefs.current[key === "reader" ? "finder" : key];
      if (!el) return { x: desk.w / 2, y: desk.h - 30 };
      const r = el.getBoundingClientRect();
      return local(r.left + r.width / 2, r.top + r.height / 2);
    },
    [desk.w, desk.h, local],
  );

  /* ---- window manager ---- */
  const later = React.useCallback(
    (fn: () => void, ms: number) => window.setTimeout(fn, reduced ? 0 : ms),
    [reduced],
  );

  const focus = React.useCallback((id: string) => {
    setWins((ws) => {
      const top = ws.reduce((m, w) => Math.max(m, w.z), 0);
      const me = ws.find((w) => w.id === id);
      if (!me || me.z === top) return ws;
      zTop.current = top + 1;
      return ws.map((w) => (w.id === id ? { ...w, z: top + 1 } : w));
    });
  }, []);

  const settle = React.useCallback(
    (id: string, from: Phase, to: Phase | null, ms = 280) =>
      later(
        () =>
          setWins((ws) =>
            to === null
              ? ws.filter((w) => !(w.id === id && w.phase === from))
              : ws.map((w) =>
                  w.id === id && w.phase === from ? { ...w, phase: to } : w,
                ),
          ),
        ms,
      ),
    [later],
  );

  const restore = React.useCallback(
    (id: string) => {
      setWins((ws) =>
        ws.map((w) =>
          w.id === id ? { ...w, phase: "in", z: ++zTop.current } : w,
        ),
      );
      settle(id, "in", "open");
    },
    [settle],
  );

  const bump = React.useCallback(
    (key: string) => {
      if (reduced) return;
      setBounce(key);
      window.setTimeout(() => setBounce((b) => (b === key ? null : b)), 700);
    },
    [reduced],
  );

  const launch = React.useCallback(
    (kind: Kind, origin?: { x: number; y: number }, loc?: Loc) => {
      const key = kind === "reader" ? "finder" : kind;
      const o = origin ?? dockPoint(key);
      if (!origin) bump(key);
      setMenu(null);
      setWins((ws) => {
        // Finder: reuse a window already showing that folder; other apps are single-window.
        const same = ws.find((w) =>
          kind === "finder"
            ? w.kind === "finder" &&
              loc &&
              w.hist[w.hi]!.folder === loc.folder &&
              !w.hist[w.hi]!.tag
            : w.kind === kind,
        );
        if (same) {
          const hist =
            loc && kind === "finder"
              ? [...same.hist.slice(0, same.hi + 1), loc]
              : same.hist;
          const wasHidden =
            same.phase === "hidden" ||
            same.phase === "min" ||
            same.phase === "out";
          if (wasHidden)
            window.setTimeout(() => settle(same.id, "in", "open"), 0);
          return ws.map((w) =>
            w.id === same.id
              ? {
                  ...w,
                  z: ++zTop.current,
                  hist,
                  hi: loc && kind === "finder" ? hist.length - 1 : w.hi,
                  phase: wasHidden ? "in" : w.phase,
                  ox: wasHidden ? o.x - w.x : w.ox,
                  oy: wasHidden ? o.y - w.y : w.oy,
                }
              : w,
          );
        }
        const n = winCount.current++;
        const size = SIZES[kind];
        const g = placeWindow(desk, size, n, compact);
        const id = kind + "-" + n;
        window.setTimeout(() => settle(id, "in", "open"), 0);
        return [
          ...ws,
          {
            id,
            kind,
            ...g,
            z: ++zTop.current,
            phase: "in" as Phase,
            max: false,
            ox: o.x - g.x,
            oy: o.y - g.y,
            // a project opened straight from Spotlight/Launchpad can still go Back to its folder
            hist: loc?.project
              ? [{ ...loc, project: null }, loc]
              : [loc ?? { folder: null, project: null, tag: null }],
            hi: loc?.project ? 1 : 0,
          },
        ];
      });
    },
    [desk, compact, dockPoint, bump, settle],
  );

  const close = React.useCallback(
    (id: string) => {
      setWins((ws) =>
        ws.map((w) => (w.id === id ? { ...w, phase: "out" } : w)),
      );
      settle(id, "out", null, 200);
      if (id.startsWith("reader-")) router.push("/", { scroll: false });
      if (id.startsWith("music-")) music.stop();
    },
    [settle, music, router],
  );

  const minimize = React.useCallback(
    (id: string) => {
      setWins((ws) =>
        ws.map((w) => {
          if (w.id !== id) return w;
          const d = dockPoint(w.kind);
          const x = w.max ? 0 : w.x;
          const y = w.max ? 0 : w.y;
          return { ...w, phase: "min", ox: d.x - x, oy: d.y - y };
        }),
      );
      settle(id, "min", "hidden", 320);
    },
    [dockPoint, settle],
  );

  const go = React.useCallback((id: string, loc: Loc, push = true) => {
    setWins((ws) =>
      ws.map((w) => {
        if (w.id !== id) return w;
        if (!push) {
          const hi = w.hist.findIndex((h) => h === loc);
          return { ...w, hi: hi < 0 ? w.hi : hi };
        }
        const hist = [...w.hist.slice(0, w.hi + 1), loc];
        return { ...w, hist, hi: hist.length - 1 };
      }),
    );
  }, []);

  const openKind = React.useCallback((k: Kind) => launch(k), [launch]);
  const openProject = React.useCallback(
    (p: Project, from?: { x: number; y: number }) => {
      setLaunchpad(false);
      setSpot(false);
      if (p.path) {
        if (p.path === path) launch("reader");
        else router.push(p.path, { scroll: false });
        return;
      }
      launch("finder", from ? local(from.x, from.y) : undefined, {
        folder: p.folderId,
        project: p.id,
        tag: null,
      });
    },
    [launch, local, path, router],
  );

  const onDock = (app: DockApp) => {
    if (app.kind === "launchpad") {
      bump(app.key);
      setLaunchpad((v) => !v);
      return;
    }
    if (app.kind === "spotlight") {
      setSpot((v) => !v);
      return;
    }
    const mine = wins.filter(
      (w) =>
        w.phase !== "out" &&
        (w.kind === app.kind || (app.kind === "finder" && w.kind === "reader")),
    );
    const hidden = mine.find((w) => w.phase === "hidden");
    if (hidden) return restore(hidden.id);
    if (mine.length)
      return focus(mine.reduce((a, b) => (a.z > b.z ? a : b)).id);
    launch(
      app.kind,
      undefined,
      app.kind === "finder"
        ? { folder: null, project: null, tag: null }
        : undefined,
    );
  };

  // Next owns the reader URL. Finder windows stay mounted across article navigation.
  const openedPath = React.useRef("/");
  React.useEffect(() => {
    if (
      openedPath.current === path ||
      !root.current ||
      desk.w !== root.current.clientWidth ||
      desk.h !== root.current.clientHeight
    )
      return;
    openedPath.current = path;
    if (path === "/") {
      setWins((ws) =>
        ws.filter((w) => w.kind !== "reader" || w.phase === "out"),
      );
    } else {
      launch("reader");
    }
  }, [path, desk, launch]);

  /* ---- keyboard ---- */
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpot((v) => !v);
        setLaunchpad(false);
      } else if (e.key === "Escape") {
        setSpot(false);
        setLaunchpad(false);
        setMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---- desktop icons ---- */
  const posOf = (id: string, i: number, x: number, y: number) =>
    moved[id] ?? (compact ? compactSpot(i) : { x, y });

  const iconDown = (
    e: React.PointerEvent,
    id: string,
    i: number,
    x: number,
    y: number,
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setMenu(null);
    const start = { cx: e.clientX, cy: e.clientY, ...posOf(id, i, x, y) };
    let dragging = false;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.cx;
      const dy = ev.clientY - start.cy;
      if (!dragging && Math.hypot(dx, dy) < 4) return;
      dragging = true;
      el.dataset.drag = "on";
      setMoved((m) => ({
        ...m,
        [id]: {
          x: clamp(start.x + (dx / desk.w) * 100, 4, 96),
          y: clamp(start.y + (dy / desk.h) * 100, 5, 88),
        },
      }));
    };
    const up = (ev: PointerEvent) => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      delete el.dataset.drag;
      if (!dragging) {
        if (ev.shiftKey || ev.metaKey)
          setSelected(
            (s) =>
              new Set(s.has(id) ? [...s].filter((v) => v !== id) : [...s, id]),
          );
        else setSelected(new Set([id]));
        if (ev.pointerType === "touch") openIcon(id, el);
      }
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  const openIcon = (id: string, el?: HTMLElement | null) => {
    const r = el?.getBoundingClientRect();
    const o = r ? local(r.left + r.width / 2, r.top + r.height / 2) : undefined;
    if (id === "about" || id === "contact") launch(id as Kind, o);
    else launch("finder", o, { folder: id.slice(2), project: null, tag: null });
  };

  const surfaceDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    setMenu(null);
    setSelected(new Set());
    const p = local(e.clientX, e.clientY);
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    setBand({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
    const move = (ev: PointerEvent) => {
      const q = local(ev.clientX, ev.clientY);
      setBand({ x0: p.x, y0: p.y, x1: q.x, y1: q.y });
      const L = Math.min(p.x, q.x);
      const R = Math.max(p.x, q.x);
      const T = Math.min(p.y, q.y);
      const B = Math.max(p.y, q.y);
      const hit = icons
        .map((ic, i) => ({ id: ic.id, ...posOf(ic.id, i, ic.x, ic.y) }))
        .filter((ic) => {
          const cx = (ic.x / 100) * desk.w;
          const cy = (ic.y / 100) * desk.h;
          return cx + 40 > L && cx - 40 < R && cy + 40 > T && cy - 40 < B;
        })
        .map((ic) => ic.id);
      setSelected(new Set(hit));
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      setBand(null);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  /* ---- window drag / resize ---- */
  const dragWin = (e: React.PointerEvent, w: Win, mode: "move" | "size") => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button,input,a") && mode === "move")
      return;
    e.preventDefault();
    focus(w.id);
    const start = {
      cx: e.clientX,
      cy: e.clientY,
      x: w.x,
      y: w.y,
      w: w.w,
      h: w.h,
    };
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.cx;
      const dy = ev.clientY - start.cy;
      setWins((ws) =>
        ws.map((x) => {
          if (x.id !== w.id) return x;
          if (mode === "size")
            return {
              ...x,
              max: false,
              w: clamp(start.w + dx, 260, desk.w - x.x),
              h: clamp(start.h + dy, 160, desk.h - x.y),
            };
          if (x.max) return x;
          return {
            ...x,
            ...clampWindow(start.x + dx, start.y + dy, x.w, desk),
          };
        }),
      );
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  /* ---- dock magnification ---- */
  const dockMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse" || compact) return;
    if (dockX === null) {
      for (const a of DOCK) {
        const el = dockRefs.current[a.key];
        if (el) {
          const r = el.getBoundingClientRect();
          dockBase.current[a.key] = r.left + r.width / 2;
        }
      }
    }
    setDockX(e.clientX);
  };

  const c: Ctx = {
    name,
    about: { title: about.title ?? "about me", paragraphs: about.paragraphs },
    folders,
    projects,
    tags,
    email,
    links,
    availability,
    now,
    skills,
    faq,
    song,
    uid,
    openProject,
    openKind,
    music,
  };

  const running = new Set(
    wins.map((w) => (w.kind === "reader" ? "finder" : (w.kind as string))),
  );
  const topZ = wins.reduce(
    (m, w) => (w.phase === "hidden" ? m : Math.max(m, w.z)),
    0,
  );
  const WALLS: Record<Wallpaper, string> = {
    plain: "var(--cdp-desk)",
    blush:
      "radial-gradient(120% 90% at 50% 45%, var(--cdp-desk) 40%, color-mix(in oklab, var(--cdp-accent) 38%, var(--cdp-desk)))",
    gingham:
      "repeating-linear-gradient(0deg, color-mix(in oklab, var(--cdp-accent) 18%, transparent) 0 22px, transparent 22px 44px), repeating-linear-gradient(90deg, color-mix(in oklab, var(--cdp-accent) 18%, transparent) 0 22px, transparent 22px 44px), var(--cdp-desk)",
    dots: "radial-gradient(color-mix(in oklab, var(--cdp-accent) 55%, transparent) 1.4px, transparent 1.6px) 0 0 / 22px 22px, var(--cdp-desk)",
  };

  return (
    <div
      ref={root}
      className="cdp-root"
      data-intro={!reduced ? "on" : "off"}
      data-compact={compact ? "on" : "off"}
      style={{ height: "100svh", background: WALLS[wall] }}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest(".cdp-win,.cdp-dock,.cdp-over"))
          return;
        e.preventDefault();
        const p = local(e.clientX, e.clientY);
        setMenu({
          x: clamp(p.x, 4, desk.w - 200),
          y: clamp(p.y, 4, desk.h - 190),
        });
      }}
    >
      {!wins.some((w) => w.kind === "reader") && <div hidden>{children}</div>}
      <ThemeSwitch />
      <svg width="0" height="0" className="cdp-defs" aria-hidden="true">
        <defs>
          <pattern
            id={uid + "-ging"}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <rect width="4" height="8" fill="#fff" opacity=".28" />
            <rect width="8" height="4" fill="#fff" opacity=".28" />
          </pattern>
          <pattern
            id={uid + "-lace"}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r=".95" fill="#fff" opacity=".85" />
          </pattern>
          <linearGradient id={uid + "-grad"} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--deep)" />
            <stop offset="1" stopColor="var(--soft)" />
          </linearGradient>
        </defs>
      </svg>

      <div className="cdp-surface" onPointerDown={surfaceDown} />

      <h1 className="cdp-hello">
        <span className="cdp-eyebrow">{site.slogan}</span>
        <span className="cdp-headline">
          <span className="blog-wordmark">{site.wordmark}</span>
          <svg
            viewBox="0 0 40 28"
            className="cdp-svg cdp-hello-bow"
            aria-hidden="true"
          >
            <Bow
              x={20}
              y={14}
              r={-14}
              fill="var(--cdp-accent)"
              stroke="var(--cdp-deep)"
            />
          </svg>
        </span>
      </h1>

      {icons.map((ic, i) => {
        const p = posOf(ic.id, i, ic.x, ic.y);
        return (
          <button
            type="button"
            key={ic.id}
            className={"cdp-icon" + (selected.has(ic.id) ? " is-sel" : "")}
            style={
              {
                left: p.x + "%",
                top: p.y + "%",
                "--i": i,
              } as React.CSSProperties
            }
            onPointerDown={(e) => iconDown(e, ic.id, i, ic.x, ic.y)}
            onDoubleClick={(e) => openIcon(ic.id, e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openIcon(ic.id, e.currentTarget);
              }
            }}
            aria-label={"Open " + ic.label}
          >
            <span className="cdp-icon-art">
              {ic.kind === "doc" ? (
                <DocIcon tone={ic.tone} size={compact ? 34 : 40} />
              ) : (
                <FolderIcon
                  style={ic.style}
                  uid={uid}
                  size={compact ? 56 : 72}
                />
              )}
            </span>
            <span className="cdp-icon-label">{ic.label}</span>
          </button>
        );
      })}

      {band && (
        <div
          className="cdp-band"
          style={{
            left: Math.min(band.x0, band.x1),
            top: Math.min(band.y0, band.y1),
            width: Math.abs(band.x1 - band.x0),
            height: Math.abs(band.y1 - band.y0),
          }}
        />
      )}

      {wins.map((w) => {
        const style: React.CSSProperties = w.max
          ? {
              left: 0,
              top: 0,
              width: desk.w,
              height: desk.h - DOCK_RESERVE,
              zIndex: w.z,
            }
          : { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z };
        (style as Record<string, string | number>)["--ox"] =
          (w.max ? w.ox + w.x : w.ox) + "px";
        (style as Record<string, string | number>)["--oy"] =
          (w.max ? w.oy + w.y : w.oy) + "px";
        const title = w.kind === "reader" ? windowTitle(path) : titleOf(w, c);
        return (
          <section
            key={w.id}
            role="dialog"
            aria-label={title}
            className={
              "cdp-win is-" +
              w.phase +
              (w.z === topZ ? " is-top" : "") +
              " cdp-k-" +
              w.kind
            }
            style={style}
            onPointerDownCapture={() => focus(w.id)}
          >
            <header
              className="cdp-bar"
              onPointerDown={(e) => dragWin(e, w, "move")}
              onDoubleClick={(e) =>
                !(e.target as HTMLElement).closest("button") &&
                setWins((ws) =>
                  ws.map((x) => (x.id === w.id ? { ...x, max: !x.max } : x)),
                )
              }
            >
              <span className="cdp-lights">
                <button
                  type="button"
                  className="cdp-l is-r"
                  aria-label="Close"
                  onClick={() => close(w.id)}
                >
                  <svg viewBox="0 0 8 8" className="cdp-svg" aria-hidden="true">
                    <path
                      d="M2 2l4 4M6 2 2 6"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="cdp-l is-y"
                  aria-label="Minimize"
                  onClick={() => minimize(w.id)}
                >
                  <svg viewBox="0 0 8 8" className="cdp-svg" aria-hidden="true">
                    <path
                      d="M1.5 4h5"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="cdp-l is-g"
                  aria-label="Zoom"
                  onClick={() =>
                    setWins((ws) =>
                      ws.map((x) =>
                        x.id === w.id ? { ...x, max: !x.max } : x,
                      ),
                    )
                  }
                >
                  <svg viewBox="0 0 8 8" className="cdp-svg" aria-hidden="true">
                    <path d="M2 5.8V2h3.8zM6 2.2V6H2.2z" fill="currentColor" />
                  </svg>
                </button>
              </span>
              <span className="cdp-title">{title}</span>
            </header>
            <div className="cdp-content">
              {w.kind === "reader" && (
                <main key={path} id="pane" tabIndex={-1}>
                  {children}
                </main>
              )}
              {w.kind === "about" && <AboutView c={c} />}
              {w.kind === "finder" && (
                <FinderView
                  win={w}
                  c={c}
                  go={(loc, push) => go(w.id, loc, push)}
                  narrow={(w.max ? desk.w : w.w) < 460}
                />
              )}
              {w.kind === "contact" && <ContactView c={c} />}
              {w.kind === "calendar" && <CalendarView c={c} />}
              {w.kind === "messages" && <MessagesView c={c} />}
              {w.kind === "gallery" && <GalleryView c={c} />}
              {w.kind === "notes" && <NotesView c={c} />}
              {w.kind === "music" && <MusicView c={c} />}
              {w.kind === "skills" && <SkillsView c={c} />}
              {w.kind === "ppt" && <PptView />}
              {w.kind === "trash" && <TrashView />}
            </div>
            {!w.max && !compact && (
              <span
                className="cdp-grip"
                onPointerDown={(e) => dragWin(e, w, "size")}
                aria-hidden="true"
              />
            )}
          </section>
        );
      })}

      <nav
        className="cdp-dock"
        aria-label="Dock"
        onPointerMove={dockMove}
        onPointerLeave={() => setDockX(null)}
      >
        {DOCK.map((a) => {
          const s =
            dockX === null ? 1 : dockScale(dockX, dockBase.current[a.key] ?? 0);
          return (
            <React.Fragment key={a.key}>
              {a.key === "trash" && (
                <span className="cdp-dock-sep" aria-hidden="true" />
              )}
              <button
                type="button"
                ref={(el) => {
                  dockRefs.current[a.key] = el;
                }}
                className={
                  "cdp-dock-btn" + (bounce === a.key ? " is-bounce" : "")
                }
                style={{ "--s": s } as React.CSSProperties}
                onClick={() => onDock(a)}
                aria-label={a.label}
              >
                <span className="cdp-tip">{a.label}</span>
                <span className="cdp-dock-art">
                  <DockIcon app={a.key} uid={uid} now={today} />
                </span>
                {(running.has(a.kind) ||
                  (a.kind === "launchpad" && launchpad) ||
                  (a.kind === "music" && music.playing)) && (
                  <i className="cdp-run" />
                )}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {menu && (
        <div
          className="cdp-menu"
          role="menu"
          style={{ left: menu.x, top: menu.y }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => launch("about", menu)}
          >
            Get Info…
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => (setMenu(null), setLaunchpad(true))}
          >
            Show All Work
          </button>
          <hr />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMoved({});
              setMenu(null);
            }}
          >
            Clean Up
          </button>
          <div className="wallpaper-actions">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const order: Wallpaper[] = [
                  "plain",
                  "blush",
                  "gingham",
                  "dots",
                ];
                setWall((w) => order[(order.indexOf(w) + 1) % order.length]!);
                setMenu(null);
              }}
            >
              Change Wallpaper
            </button>
            <ThemeSwitch inMenu onSelect={() => setMenu(null)} />
          </div>
          <hr />
          <button
            type="button"
            role="menuitem"
            onClick={() => launch("contact", menu)}
          >
            New Message…
          </button>
        </div>
      )}

      {launchpad && <Launchpad c={c} onClose={() => setLaunchpad(false)} />}
      {spot && (
        <Spotlight
          c={c}
          onClose={() => setSpot(false)}
          onPick={(r) => {
            setSpot(false);
            if (r.project) openProject(r.project);
            else if (r.folder)
              launch("finder", undefined, {
                folder: r.folder,
                project: null,
                tag: null,
              });
            else if (r.kind) launch(r.kind);
          }}
        />
      )}
    </div>
  );
}
