/** Parse OpenDesign exported HTML into slide roots. */

export type PptSlide = {
  id: string;
  index: number;
  sourceName?: string;
  /** Alias consumed by iframe base URL helpers. */
  source?: string;
  title: string;
  html: string;
};

export type PptHtmlFile = { name: string; html: string };

type Root = {
  html: string;
  title: string;
  order: number;
  explicitIndex: number | null;
};

const SLIDE_CLASS = /(?:^|\s)(?:slide|ppt-slide|slide-page|slide-container|powerpoint-slide)(?:\s|$)/i;
const SLIDE_ID = /^(?:slide|ppt-slide|page)[-_ ]?\d*$/i;

function attr(attrs: string, name: string): string | null {
  const escaped = name.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
  const quoted = new RegExp("(?:^|\\s)" + escaped + "\\s*=\\s*([\\\"'])([^\\\"']*)", "i").exec(attrs);
  if (quoted) return quoted[2] ?? null;
  const unquoted = new RegExp("(?:^|\\s)" + escaped + "\\s*=\\s*([^\\s>]+)", "i").exec(attrs);
  return unquoted?.[1] ?? null;
}

function numberAttr(attrs: string): number | null {
  for (const name of [
    "data-slide-index",
    "data-slide-number",
    "data-page-index",
    "data-page-number",
    "data-index",
  ]) {
    const value = attr(attrs, name);
    if (value === null) continue;
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function isSlideRoot(tag: string, attrs: string): boolean {
  const className = attr(attrs, "class") ?? "";
  const id = attr(attrs, "id") ?? "";
  return (
    attr(attrs, "data-slide") !== null ||
    attr(attrs, "data-slide-id") !== null ||
    attr(attrs, "data-slide-index") !== null ||
    attr(attrs, "data-slide-number") !== null ||
    attr(attrs, "data-page-index") !== null ||
    attr(attrs, "data-page-number") !== null ||
    SLIDE_CLASS.test(className) ||
    SLIDE_ID.test(id) ||
    ((tag === "section" || tag === "article") && /(?:^|\s)(?:page|slide)(?:\s|$)/i.test(className))
  );
}

function titleFromHtml(html: string, fallback: string): string {
  const screenLabel = /data-screen-label\s*=\s*[\"']([^\"']+)[\"']/i.exec(html)?.[1];
  if (screenLabel?.trim()) return screenLabel.trim();
  const dataTitle = /data-slide-title\s*=\s*[\"']([^\"']+)[\"']/i.exec(html)?.[1];
  if (dataTitle?.trim()) return dataTitle.trim();
  const aria = /aria-label\s*=\s*[\"']([^\"']+)[\"']/i.exec(html)?.[1];
  if (aria?.trim()) return aria.trim();
  const heading = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(html)?.[1] ?? "";
  const text = heading.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text.slice(0, 120) || fallback;
}

function sourceStem(name: string): string {
  return name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() || "Slide";
}

function safeId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/gi, "-").replace(/^-+|-+$/g, "") || "slide";
}

function dedupeRoots(elements: Element[]): Element[] {
  const candidates = new Set(elements);
  return elements.filter((element) => {
    let parent = element.parentElement;
    while (parent) {
      if (candidates.has(parent)) return false;
      parent = parent.parentElement;
    }
    return true;
  });
}

function documentStyles(doc: Document): string {
  return Array.from(doc.head?.querySelectorAll("style,link[rel=stylesheet]") ?? [])
    .map((node) => node.outerHTML)
    .join("");
}

function sourceStyles(source: string): string {
  return (source.match(/<(?:style\b[^>]*>[\s\S]*?<\/style\s*>|link\b[^>]*rel\s*=\s*[\"']?stylesheet[^>]*>)/gi) ?? []).join("");
}

function parseWithDom(source: string): Root[] {
  const doc = new DOMParser().parseFromString(source, "text/html");
  const styles = documentStyles(doc);
  const isOpenDesignDeck = doc.documentElement.hasAttribute("data-od-deck-protocol");
  const candidates = Array.from(doc.querySelectorAll(
    "[data-slide], [data-slide-id], [data-slide-index], [data-slide-number], [data-page-index], [data-page-number], [role=slide], .slide, .ppt-slide, .slide-page, .slide-container, .powerpoint-slide, .page, .page-container, [id^=slide-], [id^=page-]",
  ));
  let roots = dedupeRoots(candidates);
  if (roots.length === 0) {
    const children = Array.from(doc.body?.children ?? []).filter((element) => !/^(script|style|link|meta)$/i.test(element.tagName));
    // Bare section/article siblings are a common export shape. A page made of
    // several direct divs is still one slide, so keep that document intact.
    if (children.length > 1 && children.every((element) => /^(section|article)$/i.test(element.tagName))) roots = children;
  }
  return roots.map((element, order) => {
    const slide = element.cloneNode(true) as Element;
    if (isOpenDesignDeck) slide.classList.add("active");
    const markup = isOpenDesignDeck
      ? '<div class="deck-shell"><div class="deck-stage">' + slide.outerHTML + "</div></div>"
      : slide.outerHTML;
    const html = styles + markup;
    const indexes = [element.getAttribute("data-slide-index"), element.getAttribute("data-slide-number"), element.getAttribute("data-page-index"), element.getAttribute("data-page-number")];
    const first = indexes.find((value) => value !== null && value.trim() !== "");
    const numeric = first === undefined ? null : Number(first);
    const title = [
      element.getAttribute("data-screen-label"),
      element.getAttribute("data-slide-title"),
      element.getAttribute("aria-label"),
      element.querySelector("h1,h2,h3")?.textContent,
    ].find((value) => value?.trim())?.trim() ?? "";
    return {
      html,
      order,
      explicitIndex: numeric !== null && Number.isFinite(numeric) ? numeric : null,
      title,
    };
  });
}

/** Balanced tag fallback for SSR and older webviews. */
function parseWithoutDom(source: string): Root[] {
  const styles = sourceStyles(source);
  const stack: Array<{ tag: string; start: number; candidate: boolean; attrs: string }> = [];
  const roots: Array<{ start: number; end: number; attrs: string; order: number }> = [];
  const visualRoots: Array<{ start: number; end: number; attrs: string; order: number }> = [];
  let order = 0;
  const tags = /<!--[\s\S]*?-->|<([a-z][\w:-]*)([^<>]*?)>|<\/([a-z][\w:-]*)\s*>/gi;
  let match: RegExpExecArray | null;
  while ((match = tags.exec(source))) {
    if (match[0].startsWith("<!--")) continue;
    const tag = (match[1] ?? match[3] ?? "").toLowerCase();
    if (match[3]) {
      const at = stack.map((entry) => entry.tag).lastIndexOf(tag);
      if (at < 0) continue;
      const entry = stack[at];
      if (!entry) continue;
      stack.length = at;
      if (entry.candidate && !stack.some((parent) => parent.candidate)) roots.push({ start: entry.start, end: tags.lastIndex, attrs: entry.attrs, order: order++ });
      else if (!entry.candidate && /^(section|article)$/i.test(entry.tag) && !stack.some((parent) => /^(section|article)$/i.test(parent.tag))) visualRoots.push({ start: entry.start, end: tags.lastIndex, attrs: entry.attrs, order: order++ });
      continue;
    }
    const attrs = match[2] ?? "";
    const selfClosing = /\/\s*>$/.test(match[0]) || /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i.test(tag);
    stack.push({ tag, start: match.index, candidate: isSlideRoot(tag, attrs), attrs });
    if (selfClosing) stack.pop();
  }
  const selected = roots.length > 0 ? roots : visualRoots;
  return selected.map((root) => {
    const html = styles + source.slice(root.start, root.end);
    return { html, order: root.order, explicitIndex: numberAttr(root.attrs), title: titleFromHtml(html, "") };
  });
}

function extractRoots(source: string): Root[] {
  return typeof DOMParser !== "undefined" ? parseWithDom(source) : parseWithoutDom(source);
}

/** Parse one OpenDesign HTML document into ordered slides. */
export function parseOpenDesignSlides(source: string, sourceName?: string): PptSlide[] {
  const roots = extractRoots(source);
  const fileTitle = sourceName ? sourceStem(sourceName) : "Slide";
  const items = roots.length > 0 ? roots : [{ html: source, title: "", order: 0, explicitIndex: null }];
  return items
    .sort((a, b) => (a.explicitIndex ?? a.order) - (b.explicitIndex ?? b.order) || a.order - b.order)
    .map((root, index) => ({
      id: safeId((sourceName ?? "presentation") + "-" + (root.explicitIndex ?? index + 1)),
      index,
      sourceName,
      source: sourceName,
      title: root.title || titleFromHtml(root.html, fileTitle + " " + (index + 1)),
      html: root.html,
    }));
}

/** Parse several exported files while preserving file and slide order. */
export function parsePptHtmlFiles(files: readonly PptHtmlFile[]): PptSlide[] {
  const slides: PptSlide[] = [];
  for (const file of files) {
    const parsed = parseOpenDesignSlides(file.html, file.name);
    for (const slide of parsed) slides.push({ ...slide, index: slides.length });
  }
  return slides;
}

export const parsePptSlides = parseOpenDesignSlides;
