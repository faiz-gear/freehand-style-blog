import { useEffect, useState } from "react";
export function ThemeSwitch({
  inMenu = false,
  onSelect,
}: {
  inMenu?: boolean;
  onSelect?: () => void;
}) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const update = () => setDark(html.dataset.theme === "ink");
    update();
    const observer = new MutationObserver(update);
    observer.observe(html, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  function toggleTheme() {
    const theme = dark ? "mint" : "ink";
    document.documentElement.dataset.theme = theme;
    onSelect?.();
    try {
      localStorage.setItem("lyle-theme", theme);
    } catch {
      // Private browsing can disable storage. The current tab still changes theme.
    }
  }

  if (inMenu)
    return (
      <button
        type="button"
        role="menuitem"
        onClick={toggleTheme}
        aria-label={dark ? "切换至浅色模式" : "切换至深色模式"}
        title={dark ? "切换至浅色模式" : "切换至深色模式"}
      >
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {dark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
            </>
          ) : (
            <path d="M20.8 13.6A9 9 0 0 1 10.4 3.2a9 9 0 1 0 10.4 10.4Z" />
          )}
        </svg>
      </button>
    );
  return (
    <button
      type="button"
      id="themes"
      role="switch"
      aria-checked={dark}
      aria-label="深色模式"
      title={dark ? "切换至浅色模式" : "切换至深色模式"}
      onClick={toggleTheme}
    >
      <span className="mode-track" aria-hidden="true">
        <svg className="sun" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
        <svg className="moon" viewBox="0 0 24 24">
          <path d="M20.8 13.6A9 9 0 0 1 10.4 3.2a9 9 0 1 0 10.4 10.4Z" />
        </svg>
      </span>
    </button>
  );
}
