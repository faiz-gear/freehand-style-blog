// Adapted from Coquette Desktop Portfolio by Kedhareswer Naidu (MIT, see LICENSE).
import type { useMusicBox } from "./useMusicBox";
import { site } from "~/lib/profile";
/* ------------------------------------------------------------------ types */

export type DesktopProject = {
  id?: string;
  name: string;
  year?: string;
  description?: string;
  role?: string;
  tags?: string[];
  path?: string;
  url?: string;
};

export type FolderStyle = "blush" | "noir" | "ribbon" | "bows" | "plain";

export type DesktopFolder = {
  id: string;
  /** Label under the desktop icon. */
  label: string;
  /** Finder window title. Defaults to the label. */
  title?: string;
  style?: FolderStyle;
  /** Icon centre, as a percentage of the desktop. */
  x: number;
  y: number;
  projects: DesktopProject[];
};

export type DesktopLink = { label: string; url: string };
export type DesktopFaq = { q: string; a: string };
export type Wallpaper = "plain" | "blush" | "gingham" | "dots";

export type Project = Required<Pick<DesktopProject, "name">> &
  DesktopProject & { id: string; folderId: string };
export type Folder = Omit<DesktopFolder, "projects"> & {
  title: string;
  style: FolderStyle;
  projects: Project[];
};
export type Loc = {
  folder: string | null;
  project: string | null;
  tag: string | null;
};
export type Kind =
  | "reader"
  | "finder"
  | "about"
  | "contact"
  | "calendar"
  | "messages"
  | "gallery"
  | "notes"
  | "music"
  | "skills"
  | "ppt"
  | "trash";
export type Phase = "in" | "open" | "out" | "min" | "hidden";
export type Win = {
  id: string;
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  phase: Phase;
  max: boolean;
  ox: number;
  oy: number;
  hist: Loc[];
  hi: number;
};

/* ------------------------------------------------------------------ logic */

// #region logic
export const DOCK_RESERVE = 84;

export function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

export function normalizeFolders(folders: DesktopFolder[]): Folder[] {
  const seen = new Set<string>();
  return folders.map((f) => ({
    ...f,
    title: f.title ?? f.label,
    style: f.style ?? "blush",
    projects: f.projects.map((p) => {
      let id = p.id ?? slugify(p.name);
      while (seen.has(f.id + "/" + id)) id += "-2";
      seen.add(f.id + "/" + id);
      return { ...p, id, folderId: f.id };
    }),
  }));
}

export function filterProjects(
  projects: Project[],
  query: string,
  tag: string | null,
): Project[] {
  const q = query.trim().toLowerCase();
  return projects.filter((p) => {
    if (tag && !(p.tags ?? []).includes(tag)) return false;
    if (!q) return true;
    return [p.name, p.description ?? "", p.role ?? "", ...(p.tags ?? [])]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

/** Where a new window lands: cascaded from the centre, always fully on the desktop. */
export function placeWindow(
  desk: { w: number; h: number },
  size: { w: number; h: number },
  n: number,
  compact: boolean,
) {
  const room = Math.max(160, desk.h - DOCK_RESERVE);
  if (compact) {
    const w = Math.max(200, desk.w - 16);
    const h = Math.max(160, Math.min(size.h + 60, room - 16));
    return { x: 8, y: clamp(8 + (n % 3) * 10, 0, Math.max(0, room - h)), w, h };
  }
  const w = Math.min(size.w, desk.w - 32);
  const h = Math.min(size.h, room - 24);
  const step = (n % 6) * 26;
  const x = clamp(
    Math.round((desk.w - w) / 2 - 60 + step),
    12,
    Math.max(12, desk.w - w - 12),
  );
  const y = clamp(
    Math.round((room - h) / 2 - 30 + step),
    12,
    Math.max(12, room - h - 12),
  );
  return { x, y, w, h };
}

/** Keep a dragged window's title bar reachable. */
export function clampWindow(
  x: number,
  y: number,
  w: number,
  desk: { w: number; h: number },
) {
  return {
    x: clamp(x, 80 - w, desk.w - 80),
    y: clamp(y, 0, Math.max(0, desk.h - DOCK_RESERVE - 28)),
  };
}

/** macOS-style dock magnification: 1 at rest, up to 1 + amp under the pointer. */
export function dockScale(
  pointer: number | null,
  center: number,
  reach = 110,
  amp = 0.5,
): number {
  if (pointer === null) return 1;
  const d = Math.abs(pointer - center);
  if (d >= reach) return 1;
  return 1 + amp * Math.cos((d / reach) * (Math.PI / 2)) ** 2;
}

export function mailtoHref(
  email: string,
  subject: string,
  body: string,
): string {
  const q: string[] = [];
  if (subject) q.push("subject=" + encodeURIComponent(subject));
  if (body) q.push("body=" + encodeURIComponent(body));
  return "mailto:" + email + (q.length ? "?" + q.join("&") : "");
}

/** Calendar month as weeks of day numbers (null = padding), weeks start Monday. */
export function monthGrid(year: number, month: number): (number | null)[][] {
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array.from({ length: first }, () => null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Narrow screens: icons sit in rows of three above the headline. */
export function compactSpot(i: number): { x: number; y: number } {
  return { x: [18, 50, 82][i % 3]!, y: 11 + Math.floor(i / 3) * 18 };
}

const STOP = new Set(
  "the and are you your yours what how who why when where can does did for with that this have has was will would could should about any our out get".split(
    " ",
  ),
);

/** Canned-answer lookup for the Messages app: the FAQ sharing the most meaningful words. */
export function answerFor(
  text: string,
  faq: DesktopFaq[],
  fallback: string,
): string {
  const words = (
    text.toLowerCase().match(/[a-z0-9.]{3,}|[\u4e00-\u9fff]{2}/g) ?? []
  ).filter((w) => !STOP.has(w));
  let best: DesktopFaq | null = null;
  let score = 0;
  for (const f of faq) {
    const hay = (f.q + " " + f.a).toLowerCase();
    const s = words.filter((w) => hay.includes(w)).length;
    if (s > score) {
      score = s;
      best = f;
    }
  }
  return best ? best.a : fallback;
}
// #endregion logic

export const TAG_COLORS = [
  "#ff5f57",
  "#f6a23c",
  "#f2c94c",
  "#34c759",
  "#3b82f6",
  "#a855f7",
];
export type DockApp = {
  key: string;
  label: string;
  kind: Kind | "launchpad" | "spotlight";
};

export const DOCK: DockApp[] = [
  { key: "finder", label: "Finder", kind: "finder" },
  { key: "launchpad", label: "Launchpad", kind: "launchpad" },
  { key: "about", label: "About Me", kind: "about" },
  { key: "spotlight", label: "Spotlight", kind: "spotlight" },
  { key: "contact", label: "Mail", kind: "contact" },
  { key: "calendar", label: "Calendar", kind: "calendar" },
  { key: "messages", label: "Messages", kind: "messages" },
  { key: "gallery", label: "Gallery", kind: "gallery" },
  { key: "notes", label: "Now", kind: "notes" },
  { key: "music", label: "Music Box", kind: "music" },
  { key: "skills", label: "Skills", kind: "skills" },
  { key: "ppt", label: "PowerPoint", kind: "ppt" },
  { key: "trash", label: "Trash", kind: "trash" },
];

export type Ctx = {
  name: string;
  about: { title: string; paragraphs: string[] };
  folders: Folder[];
  projects: Project[];
  tags: string[];
  email: string;
  links: DesktopLink[];
  availability: string;
  now: string[];
  skills: string[];
  faq: DesktopFaq[];
  song: { title: string; artist: string };
  uid: string;
  openProject: (p: Project, from?: { x: number; y: number }) => void;
  openKind: (k: Kind) => void;
  music: ReturnType<typeof useMusicBox>;
};

export const SIZES: { [K in Kind]: { w: number; h: number; title: string } } = {
  reader: { w: 760, h: 570, title: site.shortTitle },
  finder: { w: 600, h: 380, title: "Finder" },
  about: { w: 500, h: 380, title: "About Me" },
  contact: { w: 460, h: 400, title: "New Message" },
  calendar: { w: 300, h: 360, title: "Calendar" },
  messages: { w: 360, h: 440, title: "Messages" },
  gallery: { w: 560, h: 400, title: "Gallery" },
  notes: { w: 300, h: 320, title: "Now" },
  music: { w: 340, h: 180, title: "Music Box" },
  skills: { w: 400, h: 300, title: "Skills" },
  ppt: { w: 980, h: 700, title: "PowerPoint" },
  trash: { w: 400, h: 260, title: "Trash" },
};

export function titleOf(w: Win, c: Ctx): string {
  if (w.kind !== "finder") return SIZES[w.kind].title;
  const loc = w.hist[w.hi]!;
  if (loc.project)
    return (
      c.projects.find((p) => p.id === loc.project && p.folderId === loc.folder)
        ?.name ?? "Finder"
    );
  if (loc.tag) return loc.tag;
  return c.folders.find((f) => f.id === loc.folder)?.title ?? "Recents";
}

/* ------------------------------------------------------------- component */
