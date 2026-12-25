import * as React from "react";
import {
  parseOpenDesignSlides,
  PPT_CATALOG_URL,
  PPT_RECENTS_KEY,
  type PptDeckEntry,
  type PptDeckPreview,
  type PptSlide,
} from "~/lib/ppt";

const FRAME_STYLE = "<style>html,body{width:100%;height:100%;margin:0!important;overflow:hidden!important;background:transparent}body{display:grid;place-items:center}</style><script>(()=>{function fit(){const stage=document.querySelector('.deck-stage');if(stage){const value=Math.min((innerWidth-32)/1920,(innerHeight-32)/1080);const scale=isFinite(value)&&value>0?value:1;const x=(innerWidth-1920*scale)/2;const y=(innerHeight-1080*scale)/2;stage.style.transformOrigin='top left';stage.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';return}const root=[...document.body.children].find(el=>!['SCRIPT','STYLE','LINK'].includes(el.tagName));if(!root)return;const box=root.getBoundingClientRect();if(!box.width||!box.height)return;const scale=Math.min(innerWidth/box.width,innerHeight/box.height);root.style.transformOrigin='center center';root.style.transform='scale('+scale+')'}addEventListener('load',fit);addEventListener('resize',fit);setTimeout(fit,0)})();</script>";

type PptNavigationAction = "go" | "next" | "prev" | "first" | "last";
type PptNavigationCommand = { action: PptNavigationAction; index?: number };

function withBase(html: string, source: string) {
  const base = new URL(source, window.location.href).href;
  return FRAME_STYLE + "<base href=\"" + base.replace(/\"/g, "&quot;") + "\">" + html;
}

function makeRecentIds(value: string | null, entries: PptDeckPreview[]) {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (id): id is string =>
        typeof id === "string" && entries.some((entry) => entry.id === id),
    );
  } catch {
    return [];
  }
}

export function PptView() {
  const [decks, setDecks] = React.useState<PptDeckPreview[]>([]);
  const [recentIds, setRecentIds] = React.useState<string[]>([]);
  const [selected, setSelected] = React.useState<PptDeckPreview | null>(null);
  const [slides, setSlides] = React.useState<PptSlide[]>([]);
  const [active, setActive] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [catalogError, setCatalogError] = React.useState("");
  const [presenting, setPresenting] = React.useState(false);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const deckFrameRef = React.useRef<HTMLIFrameElement | null>(null);
  const deckFrameReadyRef = React.useRef(false);
  const pendingCommandsRef = React.useRef<PptNavigationCommand[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      try {
        const response = await fetch(PPT_CATALOG_URL);
        if (!response.ok) throw new Error("Catalog request failed");
        const catalog = (await response.json()) as { decks?: PptDeckEntry[] };
        const entries = (Array.isArray(catalog.decks) ? catalog.decks : []).filter(
          (entry) =>
            typeof entry.id === "string" &&
            typeof entry.title === "string" &&
            typeof entry.source === "string" &&
            entry.source.startsWith("/ppt/") &&
            !entry.source.includes(".."),
        );
        const loaded = await Promise.all(
          entries.map(async (entry): Promise<PptDeckPreview> => {
            try {
              const slideResponse = await fetch(entry.source);
              if (!slideResponse.ok) throw new Error("Deck request failed");
              const sourceUrl = new URL(entry.source, window.location.href).href;
              const parsedSlides = parseOpenDesignSlides(
                await slideResponse.text(),
                sourceUrl,
              );
              return {
                ...entry,
                source: sourceUrl,
                slideCount: parsedSlides.length,
                slides: parsedSlides.map((slide, index) => ({
                  ...slide,
                  id: entry.id + "-" + index,
                  index,
                })),
              };
            } catch {
              return { ...entry, slides: [], error: "无法载入这份演示文稿" };
            }
          }),
        );
        if (cancelled) return;
        setDecks(loaded);
        try {
          setRecentIds(makeRecentIds(window.localStorage.getItem(PPT_RECENTS_KEY), loaded));
        } catch {
          setRecentIds([]);
        }
        if (loaded.length === 0) setCatalogError("目录中还没有可打开的演示文稿");
      } catch {
        if (!cancelled) setCatalogError("无法读取 PPT 资源目录");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const sendDeckAction = React.useCallback((command: PptNavigationCommand) => {
    const frameWindow = deckFrameRef.current?.contentWindow;
    if (!deckFrameReadyRef.current || !frameWindow) {
      pendingCommandsRef.current.push(command);
      return;
    }
    frameWindow.postMessage(
      { type: "od:slide", protocolVersion: 1, ...command },
      window.location.origin,
    );
  }, []);

  const handleDeckFrameLoad = React.useCallback(() => {
    const frame = deckFrameRef.current;
    if (!frame) return;
    deckFrameReadyRef.current = false;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (deckFrameRef.current !== frame) return;
        deckFrameReadyRef.current = true;
        const frameWindow = frame.contentWindow;
        const pendingCommands = pendingCommandsRef.current.splice(0);
        pendingCommands.forEach((command) => {
          frameWindow?.postMessage(
            { type: "od:slide", protocolVersion: 1, ...command },
            window.location.origin,
          );
        });
      });
    });
  }, []);

  const select = React.useCallback(
    (index: number) => {
      const nextIndex = Math.max(0, Math.min(index, slides.length - 1));
      setActive(nextIndex);
      sendDeckAction({ action: "go", index: nextIndex });
    },
    [sendDeckAction, slides.length],
  );

  const openDeck = (deck: PptDeckPreview) => {
    if (!deck.slides.length) return;
    deckFrameReadyRef.current = false;
    pendingCommandsRef.current = [{ action: "go", index: 0 }];
    setSelected(deck);
    setSlides(deck.slides);
    setActive(0);
    const next = [deck.id, ...recentIds.filter((id) => id !== deck.id)].slice(0, 8);
    setRecentIds(next);
    try {
      window.localStorage.setItem(PPT_RECENTS_KEY, JSON.stringify(next));
    } catch {
      // The in-memory recents list still works when storage is restricted.
    }
  };

  const toggleFullscreen = React.useCallback(async () => {
    if (!stageRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen?.();
      else await stageRef.current.requestFullscreen?.();
    } catch {
      // Browser fullscreen can be unavailable in embedded previews.
    }
  }, []);

  React.useEffect(() => {
    const frameWindow = deckFrameRef.current?.contentWindow;
    if (!selected || !frameWindow) return;
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== window.location.origin || event.source !== frameWindow) return;
      if (!event.data || typeof event.data !== "object") return;
      const data = event.data as { type?: unknown; protocolVersion?: unknown; active?: unknown; count?: unknown };
      if (data.type !== "od:slide-state" || data.protocolVersion !== 1) return;
      if (typeof data.active !== "number" || !Number.isFinite(data.active)) return;
      setActive(Math.max(0, Math.min(Math.floor(data.active), slides.length - 1)));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [selected, slides.length]);

  React.useEffect(() => {
    const onFullscreen = () => setPresenting(document.fullscreenElement === stageRef.current);
    const onKey = (event: KeyboardEvent) => {
      if (!selected) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("button,a,input,textarea,select,[contenteditable=true]")) return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        sendDeckAction({ action: "next" });
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        sendDeckAction({ action: "prev" });
      } else if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        sendDeckAction({ action: event.shiftKey ? "prev" : "next" });
      } else if (event.key === "Home") {
        event.preventDefault();
        sendDeckAction({ action: "first" });
      } else if (event.key === "End") {
        event.preventDefault();
        sendDeckAction({ action: "last" });
      } else if (event.key === "Escape" && document.fullscreenElement) {
        void document.exitFullscreen?.();
      }
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen);
      window.removeEventListener("keydown", onKey);
    };
  }, [selected, sendDeckAction]);

  const renderDeckCard = (deck: PptDeckPreview) => {
    const cover = deck.slides[0];
    return (
      <button
        type="button"
        key={deck.id}
        className="cdp-ppt-library-card"
        disabled={!cover}
        onClick={() => openDeck(deck)}
        aria-label={"打开 " + deck.title}
      >
        <span className="cdp-ppt-library-cover">
          {cover ? (
            <iframe
              title={deck.title + " 封面预览"}
              srcDoc={withBase(cover.html, deck.source)}
              tabIndex={-1}
            />
          ) : (
            <span className="cdp-ppt-library-cover-error">{deck.error ?? "正在载入"}</span>
          )}
          <span className="cdp-ppt-library-open-mark" aria-hidden="true">↗</span>
        </span>
        <span className="cdp-ppt-library-card-info">
          <strong>{deck.title}</strong>
          <span>{deck.slideCount} 张幻灯片 · OpenDesign HTML</span>
        </span>
      </button>
    );
  };

  if (!selected) {
    const recent = recentIds
      .map((id) => decks.find((deck) => deck.id === id))
      .filter((deck): deck is PptDeckPreview => Boolean(deck));
    const initialList = recent.length > 0 ? recent : decks;
    const remaining = recent.length > 0 ? decks.filter((deck) => !recentIds.includes(deck.id)) : [];
    return (
      <div className="cdp-ppt cdp-ppt-home">
        <header className="cdp-ppt-library-header">
          <span className="cdp-ppt-brand-mark" aria-hidden="true">P</span>
          <div><strong>PowerPoint</strong><span>网站演示文稿</span></div>
        </header>
        <main className="cdp-ppt-library-main">
          <div className="cdp-ppt-library-titlebar">
            <div><p>演示文稿</p><h2>{recent.length > 0 ? "最近使用" : "所有演示文稿"}</h2></div>
            <span>{decks.length} 份演示文稿</span>
          </div>
          {loading ? (
            <div className="cdp-ppt-library-message">正在载入 PPT 资源…</div>
          ) : catalogError ? (
            <div className="cdp-ppt-library-message is-error">{catalogError}</div>
          ) : (
            <>
              <section className="cdp-ppt-library-grid" aria-label="最近使用的演示文稿">
                {initialList.map(renderDeckCard)}
              </section>
              {remaining.length > 0 && (
                <section className="cdp-ppt-library-all">
                  <h3>所有演示文稿</h3>
                  <div className="cdp-ppt-library-grid">{remaining.map(renderDeckCard)}</div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className={"cdp-ppt" + (presenting ? " is-presenting" : "")}>
      <header className="cdp-ppt-ribbon">
        <div className="cdp-ppt-brand"><span className="cdp-ppt-brand-mark" aria-hidden="true">P</span><span>PowerPoint</span></div>
        <div className="cdp-ppt-center-title" title={selected.title}>{selected.title}</div>
        <div className="cdp-ppt-actions">
          <button type="button" className="cdp-ppt-back" onClick={() => { setSelected(null); deckFrameReadyRef.current = false; pendingCommandsRef.current = []; }}>← 最近</button>
          <button type="button" className="is-primary" onClick={() => void toggleFullscreen()}>{presenting ? "退出放映" : "▶ 放映"}</button>
        </div>
      </header>
      <div className="cdp-ppt-workspace">
        <aside className="cdp-ppt-sidebar" aria-label="幻灯片">
          <div className="cdp-ppt-side-head"><span>幻灯片</span><span>{slides.length}</span></div>
          <div className="cdp-ppt-thumbs">
            {slides.map((slide, index) => (
              <button
                type="button"
                key={slide.id}
                className={"cdp-ppt-thumb" + (index === active ? " is-active" : "")}
                onClick={() => select(index)}
                aria-label={"第 " + (index + 1) + " 张：" + slide.title}
                aria-current={index === active ? "true" : undefined}
              >
                <span className="cdp-ppt-thumb-number">{index + 1}</span>
                <span className="cdp-ppt-thumb-frame">
                  <iframe title={"第 " + (index + 1) + " 张预览"} srcDoc={withBase(slide.html, selected.source)} tabIndex={-1} />
                </span>
                <span className="cdp-ppt-thumb-title">{slide.title}</span>
              </button>
            ))}
          </div>
        </aside>
        <main className="cdp-ppt-main">
          <div ref={stageRef} className="cdp-ppt-stage" onDoubleClick={() => void toggleFullscreen()}>
            <iframe
              key={selected.id}
              ref={deckFrameRef}
              title={selected.title}
              src={selected.source}
              onLoad={handleDeckFrameLoad}
              allow="fullscreen"
            />
            <div className="cdp-ppt-present-controls">
              <button type="button" onClick={() => sendDeckAction({ action: "prev" })} aria-label="上一张">‹</button>
              <span>{active + 1} / {slides.length}</span>
              <button type="button" onClick={() => sendDeckAction({ action: "next" })} aria-label="下一张">›</button>
            </div>
          </div>
          <div className="cdp-ppt-status"><span>{selected.title}</span><span>空格 / ← → 翻页 · 点击画布切换</span></div>
        </main>
      </div>
    </div>
  );
}
