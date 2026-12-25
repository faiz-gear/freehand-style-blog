// Adapted from Coquette Desktop Portfolio by Kedhareswer Naidu (MIT, see LICENSE).
import type { Project, FolderStyle } from "./model";
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const FOLDER_BACK =
  "M3 9a4 4 0 0 1 4-4h15.5a3 3 0 0 1 2.2 1l3.6 4H57a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z";

export function Bow({
  x,
  y,
  s = 1,
  r = 0,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  s?: number;
  r?: number;
  fill: string;
  stroke: string;
}) {
  return (
    <g
      transform={
        "translate(" +
        x +
        " " +
        y +
        ") rotate(" +
        r +
        ") scale(" +
        s +
        ") translate(-20 -14)"
      }
    >
      <path
        d="M19 15c-2 5-5 9-8 13l4.5-.6L20 16Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M21 15c2 5 5 9 8 13l-4.5-.6L20 16Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M20 14C14 4 2 2 3 12c1 8 11 6 17 2Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M20 14c6-10 18-12 17-2-1 8-11 6-17 2Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M18 13C13 8 7 8 7 11.5M22 13c5-5 11-5 11-1.5"
        fill="none"
        stroke={stroke}
        strokeWidth=".9"
        opacity=".6"
      />
      <ellipse
        cx="20"
        cy="14"
        rx="3.6"
        ry="4.1"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.3"
      />
    </g>
  );
}

export function FolderIcon({
  style,
  uid,
  size = 64,
}: {
  style: FolderStyle;
  uid: string;
  size?: number;
}) {
  const accent = "var(--cdp-accent)";
  const dark = style === "noir" || style === "ribbon" || style === "bows";
  const back = dark
    ? "var(--edge)"
    : "color-mix(in oklab, var(--cdp-accent) 88%, var(--deep))";
  const front = dark ? "var(--deep)" : accent;
  return (
    <svg
      viewBox="0 0 64 52"
      width={size}
      height={size * 0.8125}
      className="cdp-svg"
      aria-hidden="true"
    >
      <path d={FOLDER_BACK} fill={back} />
      {style === "noir" && (
        <path d={FOLDER_BACK} fill={"url(#" + uid + "-ging)"} />
      )}
      {style === "ribbon" && (
        <rect x="28" y="5" width="8" height="12" fill={accent} />
      )}
      <rect x="3" y="15" width="58" height="34" rx="4" fill={front} />
      {style === "blush" && (
        <rect
          x="3"
          y="15"
          width="58"
          height="34"
          rx="4"
          fill={"url(#" + uid + "-lace)"}
        />
      )}
      {style === "noir" && (
        <rect
          x="3"
          y="15"
          width="58"
          height="34"
          rx="4"
          fill={"url(#" + uid + "-ging)"}
        />
      )}
      {style === "bows" && (
        <rect
          x="3"
          y="15"
          width="58"
          height="34"
          rx="4"
          fill={"url(#" + uid + "-lace)"}
          opacity=".35"
        />
      )}
      {style === "ribbon" && (
        <rect x="28" y="15" width="8" height="34" fill={accent} />
      )}
      <rect
        x="4"
        y="16"
        width="56"
        height="1.4"
        rx=".7"
        fill="#fff"
        opacity={dark ? 0.14 : 0.55}
      />
      {style === "blush" && (
        <Bow x={51} y={11} s={0.5} r={12} fill="#fff" stroke="#bfbfc4" />
      )}
      {style === "noir" && (
        <Bow x={13} y={9} s={0.5} r={-10} fill="#ededf0" stroke="#8a8a90" />
      )}
      {style === "ribbon" && (
        <>
          <Bow x={32} y={16} s={0.44} fill={accent} stroke="var(--deep)" />
          <Bow
            x={12}
            y={23}
            s={0.36}
            r={-14}
            fill={accent}
            stroke="var(--deep)"
          />
          <Bow
            x={52}
            y={23}
            s={0.36}
            r={14}
            fill={accent}
            stroke="var(--deep)"
          />
        </>
      )}
      {style === "bows" && (
        <>
          <Bow
            x={14}
            y={17}
            s={0.42}
            r={-8}
            fill={accent}
            stroke="var(--deep)"
          />
          <Bow x={32} y={16} s={0.42} fill={accent} stroke="var(--deep)" />
          <Bow
            x={50}
            y={17}
            s={0.42}
            r={8}
            fill={accent}
            stroke="var(--deep)"
          />
        </>
      )}
    </svg>
  );
}

export function DocIcon({
  tone,
  size = 40,
}: {
  tone: "ink" | "accent";
  size?: number;
}) {
  const stroke =
    tone === "ink"
      ? "var(--color-foreground, #111)"
      : "color-mix(in oklab, var(--cdp-accent) 80%, var(--cdp-deep))";
  const fill =
    tone === "ink"
      ? "var(--color-background, #fff)"
      : "color-mix(in oklab, var(--cdp-accent) 16%, var(--color-background, #fff))";
  return (
    <svg
      viewBox="0 0 40 48"
      width={size}
      height={size * 1.2}
      className="cdp-svg"
      aria-hidden="true"
    >
      <path
        d="M9 3.5h15l10.5 10.5v28.5a2.5 2.5 0 0 1-2.5 2.5H9a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 9 3.5Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 3.5v8a2.5 2.5 0 0 0 2.5 2.5h8.5"
        fill="none"
        stroke={stroke}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DockIcon({
  app,
  uid,
  now,
}: {
  app: string;
  uid: string;
  now: Date;
}) {
  const deep = "var(--cdp-deep)";
  const accent = "var(--cdp-accent)";
  const tile = (fill: string) => (
    <rect
      x="1"
      y="1"
      width="46"
      height="46"
      rx="11"
      fill={fill}
      stroke="rgba(0,0,0,.08)"
    />
  );
  const month = now.toLocaleString("en", { month: "short" }).toUpperCase();
  let body: React.ReactNode = null;
  switch (app) {
    case "finder":
      body = (
        <>
          <rect
            x="1"
            y="1"
            width="46"
            height="46"
            rx="11"
            fill="var(--strong)"
          />
          <path
            d="M24 1h12a11 11 0 0 1 11 11v24a11 11 0 0 1-11 11H24Z"
            fill="var(--soft)"
          />
          <path
            d="M22 1c-3 9-4 17-1 25h3c-1 7 0 14 2 21"
            fill="none"
            stroke="var(--edge)"
            strokeWidth="1.8"
          />
          <path
            d="M14 15v6M33 15v6"
            stroke="var(--edge)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M12 32c7 5 17 5 24 0"
            fill="none"
            stroke="var(--edge)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
      break;
    case "launchpad":
      body = (
        <>
          {tile("var(--edge)")}
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <circle
                key={r + "-" + c}
                cx={14 + c * 10}
                cy={14 + r * 10}
                r="3.2"
                fill="#fff"
              />
            )),
          )}
        </>
      );
      break;
    case "about":
      body = (
        <>
          {tile("color-mix(in oklab, " + accent + " 70%, var(--deep))")}
          <text
            x="24"
            y="33"
            textAnchor="middle"
            fontSize="25"
            fontWeight="700"
            fill="#fff"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            A
          </text>
        </>
      );
      break;
    case "spotlight":
      body = (
        <>
          {tile("#fff")}
          <circle
            cx="24"
            cy="24"
            r="10.5"
            fill="none"
            stroke="#2b2b2e"
            strokeWidth="2.6"
          />
        </>
      );
      break;
    case "contact":
      body = (
        <>
          {tile("#fff")}
          <rect
            x="11"
            y="15"
            width="26"
            height="18"
            rx="2.5"
            fill="none"
            stroke={deep}
            strokeWidth="2.2"
          />
          <path
            d="M12 16.5 24 26l12-9.5"
            fill="none"
            stroke={deep}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </>
      );
      break;
    case "calendar":
      body = (
        <>
          {tile("#fff")}
          <text
            x="24"
            y="15"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="var(--deep)"
            fontFamily="system-ui, sans-serif"
          >
            {month}
          </text>
          <text
            x="24"
            y="36"
            textAnchor="middle"
            fontSize="19"
            fontWeight="500"
            fill="#222"
            fontFamily="system-ui, sans-serif"
          >
            {now.getDate()}
          </text>
        </>
      );
      break;
    case "messages":
      body = (
        <>
          {tile("#fff")}
          <path
            d="M24 12c-8 0-13.5 4.8-13.5 10.8 0 3.4 1.8 6.3 4.7 8.3L14 36.5l6.4-3.2c1.2.3 2.3.4 3.6.4 8 0 13.5-4.8 13.5-10.9S32 12 24 12Z"
            fill="none"
            stroke={deep}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </>
      );
      break;
    case "gallery":
      body = (
        <>
          <rect
            x="1"
            y="1"
            width="46"
            height="46"
            rx="11"
            fill={"url(#" + uid + "-grad)"}
          />
          <rect
            x="13"
            y="13"
            width="22"
            height="22"
            rx="4"
            fill="#fff"
            opacity=".35"
          />
        </>
      );
      break;
    case "notes":
      body = (
        <>
          {tile("#fff")}
          <text
            x="24"
            y="28"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="var(--deep)"
            fontFamily="system-ui, sans-serif"
          >
            {now.getFullYear()}
          </text>
        </>
      );
      break;
    case "music":
      body = (
        <>
          {tile(deep)}
          <circle cx="24" cy="24" r="13" fill="#fff" />
          <circle
            cx="24"
            cy="24"
            r="8.5"
            fill="none"
            stroke={deep}
            strokeWidth=".8"
            opacity=".5"
          />
          <circle cx="24" cy="24" r="3" fill={deep} />
        </>
      );
      break;
    case "skills":
      body = (
        <>
          {tile("color-mix(in oklab, " + accent + " 55%, #fff)")}
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <circle
                key={r + "-" + c}
                cx={15 + c * 9}
                cy={15 + r * 9}
                r="2.6"
                fill={deep}
              />
            )),
          )}
        </>
      );
      break;
    case "ppt":
      body = (
        <>
          {tile("#d24726")}
          <path d="M12 11h17.5a6.5 6.5 0 0 1 0 13H12z" fill="#fff" opacity=".96" />
          <path d="M12 11v26h7V29h10.5a6.5 6.5 0 0 0 0-13H19v-5z" fill="#fff" opacity=".96" />
          <path d="M19 16h9a2.8 2.8 0 0 1 0 5.6h-9z" fill="#d24726" />
        </>
      );
      break;
    case "trash":
      body = (
        <>
          {tile("#fff")}
          <rect x="15" y="15" width="18" height="18" rx="3" fill="#c81d56" />
        </>
      );
      break;
  }
  return (
    <svg
      viewBox="0 0 48 48"
      width="100%"
      height="100%"
      className="cdp-svg"
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}

/** A generated website screenshot for a project — layout and palette come from its name. */
export function ProjectArt({
  project,
  className,
  square,
}: {
  project: Project;
  className?: string;
  square?: boolean;
}) {
  const h = hashString(project.name);
  const PAL = [
    ["#e2f4ec", "#9ed3b9", "#265f75"],
    ["#253352", "#b0bdfb", "#fafafa"],
    ["#f6faf7", "#7dc0d9", "#1b4351"],
    ["#eef0fb", "#a9b0ed", "#33416a"],
  ] as const;
  const [bg, mid, ink] = PAL[h % PAL.length]!;
  const v = (h >>> 3) % 3;
  const initial = project.name.trim().charAt(0).toUpperCase();
  if (square)
    return (
      <svg
        viewBox="0 0 100 100"
        className={"cdp-svg " + (className ?? "")}
        aria-hidden="true"
      >
        <rect width="100" height="100" fill={bg} />
        <circle
          cx={v === 1 ? 78 : 22}
          cy={v === 2 ? 80 : 22}
          r="30"
          fill={mid}
          opacity=".55"
        />
        <text
          x="50"
          y="70"
          textAnchor="middle"
          fontSize="58"
          fontStyle="italic"
          fontWeight="700"
          fill={ink}
          fontFamily="'Times New Roman', Times, Georgia, serif"
        >
          {initial}
        </text>
        <Bow x={76} y={24} s={0.62} r={14} fill={mid} stroke={ink} />
      </svg>
    );
  return (
    <svg
      viewBox="0 0 160 100"
      className={"cdp-svg " + (className ?? "")}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="160" height="100" fill={bg} />
      <rect width="160" height="9" fill={ink} opacity=".08" />
      <circle cx="6" cy="4.5" r="1.6" fill="#ff5f57" />
      <circle cx="11" cy="4.5" r="1.6" fill="#febc2e" />
      <circle cx="16" cy="4.5" r="1.6" fill="#28c840" />
      <rect
        x="40"
        y="2.5"
        width="80"
        height="4"
        rx="2"
        fill={ink}
        opacity=".12"
      />
      {v === 0 && (
        <>
          <text
            x="12"
            y="46"
            fontSize="26"
            fontStyle="italic"
            fontWeight="700"
            fill={ink}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {project.name.split(" ")[0]?.slice(0, 5).toLowerCase()}
          </text>
          <rect
            x="12"
            y="54"
            width="60"
            height="3"
            rx="1.5"
            fill={ink}
            opacity=".35"
          />
          <rect
            x="12"
            y="60"
            width="44"
            height="3"
            rx="1.5"
            fill={ink}
            opacity=".25"
          />
          <rect x="12" y="70" width="26" height="9" rx="4.5" fill={mid} />
          <circle cx="122" cy="52" r="26" fill={mid} />
          <Bow x={122} y={52} s={0.9} fill="#fff" stroke={ink} />
        </>
      )}
      {v === 1 && (
        <>
          <text
            x="80"
            y="40"
            textAnchor="middle"
            fontSize="22"
            fontStyle="italic"
            fontWeight="700"
            fill={ink}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {project.name.toLowerCase()}
          </text>
          <rect
            x="58"
            y="46"
            width="44"
            height="3"
            rx="1.5"
            fill={ink}
            opacity=".3"
          />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={14 + i * 46}
              y="58"
              width="40"
              height="32"
              rx="3"
              fill={i === 1 ? mid : ink}
              opacity={i === 1 ? 1 : 0.1}
            />
          ))}
        </>
      )}
      {v === 2 && (
        <>
          <rect x="0" y="9" width="72" height="91" fill={mid} />
          <text
            x="36"
            y="66"
            textAnchor="middle"
            fontSize="48"
            fontStyle="italic"
            fontWeight="700"
            fill={bg}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {initial}
          </text>
          <rect
            x="84"
            y="28"
            width="60"
            height="5"
            rx="2.5"
            fill={ink}
            opacity=".7"
          />
          <rect
            x="84"
            y="39"
            width="52"
            height="3"
            rx="1.5"
            fill={ink}
            opacity=".3"
          />
          <rect
            x="84"
            y="45"
            width="46"
            height="3"
            rx="1.5"
            fill={ink}
            opacity=".3"
          />
          <rect x="84" y="58" width="28" height="9" rx="4.5" fill={ink} />
        </>
      )}
    </svg>
  );
}

export function Ribbon() {
  return (
    <svg viewBox="0 0 40 30" aria-hidden="true">
      <Bow x={20} y={14} r={-10} fill="var(--accent)" stroke="var(--edge)" />
    </svg>
  );
}
