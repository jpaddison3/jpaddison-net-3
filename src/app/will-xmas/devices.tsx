import styles from "./present.module.css";

/* ───────────────────────── Colors ───────────────────────── */

export type IpadColor = {
  name: string;
  rim: string;
  light: string;
  dark: string;
  /** Lock-screen wallpaper: deep, mid, glow, accent. */
  wall: readonly [string, string, string, string];
};

export const COLORS = {
  spaceGray: {
    name: "Space Gray",
    rim: "#7d7e82",
    light: "#a4a5a9",
    dark: "#505155",
    wall: ["#101116", "#474a55", "#c9ccd6", "#8f7fe0"],
  },
  starlight: {
    name: "Starlight",
    rim: "#e0d8c8",
    light: "#f3ede2",
    dark: "#bfb39e",
    wall: ["#211a10", "#9c845c", "#f4e6c8", "#e7a95f"],
  },
  blue: {
    name: "Blue",
    rim: "#9db5cc",
    light: "#c0d3e5",
    dark: "#7189a3",
    wall: ["#0b1729", "#336aa3", "#b4d1f2", "#62d0ff"],
  },
  purple: {
    name: "Purple",
    rim: "#b2a7d8",
    light: "#d0c8ee",
    dark: "#8a7dbc",
    wall: ["#170f2b", "#6650b3", "#d6c8fa", "#ff9ad5"],
  },
} as const satisfies Record<string, IpadColor>;

export type ColorKey = keyof typeof COLORS;

const SYSTEM_FONT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', system-ui, sans-serif";

/* ───────────────────────── Layout (stage px) ───────────────────────── */

const TABLET_TOP = 34;
const DECK = { left: 50, top: 350, width: 460, height: 300 } as const;

/* ───────────────────────── Assembly ───────────────────────── */

export function Unboxed({ ipad }: { ipad: IpadColor }) {
  return (
    <>
      {/* Floor shadow under the keyboard */}
      <div
        className={`absolute rounded-[50%] bg-black/55 blur-xl ${styles.deckIn}`}
        style={{ left: 34, top: 588, width: 492, height: 30 }}
      />

      <div
        className={`absolute z-[6] ${styles.deckIn}`}
        style={{
          left: DECK.left,
          top: DECK.top,
          width: DECK.width,
          height: DECK.height,
        }}
      >
        <div className={styles.deckTilt}>
          <MagicKeyboard />
        </div>
      </div>

      <div className={styles.tabletWrap} style={{ zIndex: 10 }}>
        <div className={styles.tablet}>
          <div className={styles.face}>
            <IpadFront ipad={ipad} />
          </div>
          <div className={`${styles.face} ${styles.back}`}>
            <IpadBack ipad={ipad} />
          </div>
        </div>
      </div>

      <div
        className={`absolute z-[11] ${styles.pencilIn}`}
        style={{ left: 132, top: TABLET_TOP - 14 }}
      >
        <Pencil />
      </div>
    </>
  );
}

/* ───────────────────────── iPad, front ───────────────────────── */

function IpadFront({ ipad }: { ipad: IpadColor }) {
  const [deep, mid, glow, accent] = ipad.wall;
  return (
    <svg viewBox="0 0 460 322" className="h-full w-full drop-shadow-2xl">
      <defs>
        <linearGradient id="front-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ipad.light} />
          <stop offset="0.45" stopColor={ipad.rim} />
          <stop offset="1" stopColor={ipad.dark} />
        </linearGradient>
        <linearGradient id="wall-base" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.6" stopColor={mid} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <linearGradient id="ribbon-a" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={glow} stopOpacity="0.15" />
          <stop offset="0.5" stopColor={glow} stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="ribbon-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mid} stopOpacity="0.9" />
          <stop offset="1" stopColor={glow} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="ribbon-accent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={accent} stopOpacity="0" />
          <stop offset="0.5" stopColor={accent} stopOpacity="0.95" />
          <stop offset="1" stopColor={accent} stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id="wall-glow" cx="0.72" cy="0.3" r="0.55">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.13" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="screen">
          <rect x="19" y="19" width="422" height="284" rx="13" />
        </clipPath>
      </defs>

      {/* Aluminum rim with a chamfer highlight */}
      <rect width="460" height="322" rx="27" fill="url(#front-rim)" />
      <rect
        x="0.75"
        y="0.75"
        width="458.5"
        height="320.5"
        rx="26.25"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <rect
        x="2.4"
        y="2.4"
        width="455.2"
        height="317.2"
        rx="25"
        fill="none"
        stroke="#000"
        strokeOpacity="0.35"
        strokeWidth="0.8"
      />
      {/* Glass and bezel */}
      <rect x="3" y="3" width="454" height="316" rx="24.5" fill="#09090b" />

      <g clipPath="url(#screen)">
        <rect x="19" y="19" width="422" height="284" fill="url(#wall-base)" />
        {/* Flowing ribbons, after the iPad Air wallpaper */}
        <path
          d="M19 214 C 112 118, 196 160, 262 214 C 320 262, 380 210, 441 110 L441 168 C 388 252, 318 304, 250 262 C 184 220, 110 196, 19 272 Z"
          fill="url(#ribbon-a)"
        />
        <path
          d="M19 58 C 70 40, 112 70, 132 128 C 150 182, 192 250, 260 303 L 214 303 C 160 260, 118 206, 100 150 C 84 104, 56 84, 19 96 Z"
          fill="url(#ribbon-b)"
        />
        <path
          d="M60 303 C 140 200, 232 150, 441 196"
          fill="none"
          stroke="url(#ribbon-accent)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M19 234 C 120 140, 206 182, 266 232 C 324 278, 388 222, 441 130"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M19 76 C 78 62, 112 96, 118 136 C 128 190, 176 254, 238 303"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
        <path
          d="M290 19 C 320 80, 380 104, 441 96 L441 19 Z"
          fill={glow}
          fillOpacity="0.16"
        />
        <rect x="19" y="19" width="422" height="284" fill="url(#wall-glow)" />

        {/* Status bar */}
        <g fill="#fff" fillOpacity="0.92">
          <text
            x="30"
            y="31"
            fontSize="7.5"
            fontWeight="600"
            fontFamily={SYSTEM_FONT}
          >
            9:41
          </text>
          {/* Wi-Fi */}
          <path d="M393 27.5 a7 7 0 0 1 10 0 l-1.4 1.4 a5 5 0 0 0 -7.2 0 Z" />
          <path d="M395.6 30.1 a3.3 3.3 0 0 1 4.8 0 L398 32.4 Z" />
          {/* Battery */}
          <rect
            x="408"
            y="25.3"
            width="17"
            height="8"
            rx="2.2"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
          <rect x="409.6" y="26.9" width="12.6" height="4.8" rx="1.2" />
          <rect
            x="425.8"
            y="27.8"
            width="1.4"
            height="3"
            rx="0.7"
            fillOpacity="0.55"
          />
        </g>

        {/* Lock screen */}
        <text
          x="230"
          y="72"
          textAnchor="middle"
          fill="#fff"
          fillOpacity="0.9"
          fontSize="12.5"
          fontWeight="600"
          fontFamily={SYSTEM_FONT}
        >
          Friday, December 25
        </text>
        <text
          x="230"
          y="132"
          textAnchor="middle"
          fill="#fff"
          fillOpacity="0.95"
          fontSize="64"
          fontWeight="700"
          letterSpacing="-1.5"
          fontFamily={SYSTEM_FONT}
        >
          9:41
        </text>
        <rect
          x="190"
          y="293"
          width="80"
          height="4"
          rx="2"
          fill="#fff"
          fillOpacity="0.85"
        />
        <rect x="19" y="19" width="422" height="284" fill="url(#glass)" />
      </g>

      {/* Landscape front camera */}
      <circle cx="230" cy="11" r="2.6" fill="#1c1c22" />
      <circle cx="229.4" cy="10.4" r="0.9" fill="#3b4a6b" />
    </svg>
  );
}

/* ───────────────────────── iPad, back ───────────────────────── */

function IpadBack({ ipad }: { ipad: IpadColor }) {
  return (
    <svg viewBox="0 0 460 322" className="h-full w-full drop-shadow-2xl">
      <defs>
        <linearGradient id="back-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ipad.light} />
          <stop offset="0.55" stopColor={ipad.rim} />
          <stop offset="1" stopColor={ipad.dark} />
        </linearGradient>
        <radialGradient id="back-sheen" cx="0.3" cy="0.2" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lens" cx="0.4" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#3d4d78" />
          <stop offset="0.5" stopColor="#0d1020" />
          <stop offset="1" stopColor="#050507" />
        </radialGradient>
      </defs>
      <rect width="460" height="322" rx="27" fill="url(#back-body)" />
      <rect width="460" height="322" rx="27" fill="url(#back-sheen)" />
      <rect
        x="1.5"
        y="1.5"
        width="457"
        height="319"
        rx="25.5"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />

      {/* Camera bump, lens, flash and mic */}
      <circle cx="42" cy="40" r="15" fill={ipad.dark} />
      <circle
        cx="42"
        cy="40"
        r="14"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.25"
      />
      <circle cx="42" cy="40" r="11.5" fill="#151519" />
      <circle cx="42" cy="40" r="8" fill="url(#lens)" />
      <circle
        cx="42"
        cy="40"
        r="8"
        fill="none"
        stroke="#2b2b33"
        strokeWidth="1"
      />
      <circle cx="39" cy="37" r="1.8" fill="#9fb3e6" fillOpacity="0.7" />
      <circle cx="67" cy="33" r="3.2" fill="#f5f2e8" fillOpacity="0.85" />
      <circle cx="67" cy="45" r="1.1" fill="#1a1a1f" />

      {/* Engraving, as in the Apple bag */}
      <g
        textAnchor="middle"
        fontFamily={SYSTEM_FONT}
        fontWeight="500"
        letterSpacing="0.5"
      >
        <g fill="#000" fillOpacity="0.22" transform="translate(0.6 0.8)">
          <text x="230" y="206" fontSize="15">
            For Will
          </text>
          <text x="230" y="228" fontSize="15">
            Love, JP
          </text>
        </g>
        <g fill="#fff" fillOpacity="0.72">
          <text x="230" y="206" fontSize="15">
            For Will
          </text>
          <text x="230" y="228" fontSize="15">
            Love, JP
          </text>
        </g>
      </g>

      {/* Smart Connector */}
      {[218, 230, 242].map((cx) => (
        <circle key={cx} cx={cx} cy="307" r="2.4" fill={ipad.dark} />
      ))}
    </svg>
  );
}

/* ───────────────────────── Magic Keyboard (black) ───────────────────────── */

type KeySpec = {
  /** Width in key units; each row totals 14.5. */
  w: number;
  /** Centered legend, e.g. a letter. */
  main?: string;
  /** Upper legend on two-legend keys, e.g. "!" over "1". */
  top?: string;
  /** Small word legend, e.g. "tab". */
  mod?: string;
  /** Second line of a two-line word legend ("caps" / "lock"). */
  mod2?: string;
  align?: "left" | "right";
  shape?: "globe" | "lock" | "halfLeft" | "halfRight" | "upDown";
};

const pair = (top: string, main: string): KeySpec => ({ w: 1, top, main });
const letters = (s: string): KeySpec[] =>
  s.split("").map((main) => ({ w: 1, main }));

const FN_ROW: KeySpec[] = [
  "esc",
  "☼",
  "☼",
  "▦",
  "⌕",
  "◖",
  "☾",
  "◁◁",
  "▷‖",
  "▷▷",
  "◁",
  "◁)",
  "◁))",
].map((main) => ({ w: 14.5 / 14, main }));
FN_ROW.push({ w: 14.5 / 14, shape: "lock" });

const KEY_ROWS: readonly (readonly KeySpec[])[] = [
  FN_ROW,
  [
    pair("~", "`"),
    pair("!", "1"),
    pair("@", "2"),
    pair("#", "3"),
    pair("$", "4"),
    pair("%", "5"),
    pair("^", "6"),
    pair("&", "7"),
    pair("*", "8"),
    pair("(", "9"),
    pair(")", "0"),
    pair("_", "-"),
    pair("+", "="),
    { w: 1.5, mod: "delete", align: "right" },
  ],
  [
    { w: 1.5, mod: "tab", align: "left" },
    ...letters("QWERTYUIOP"),
    pair("{", "["),
    pair("}", "]"),
    pair("|", "\\"),
  ],
  [
    { w: 1.75, mod: "caps", mod2: "lock", align: "left" },
    ...letters("ASDFGHJKL"),
    pair(":", ";"),
    pair('"', "'"),
    { w: 1.75, mod: "return", align: "right" },
  ],
  [
    { w: 2.25, mod: "shift", align: "left" },
    ...letters("ZXCVBNM"),
    pair("<", ","),
    pair(">", "."),
    pair("?", "/"),
    { w: 2.25, mod: "shift", align: "right" },
  ],
  [
    { w: 1, shape: "globe" },
    { w: 1, top: "^", mod: "control", align: "left" },
    { w: 1, top: "⌥", mod: "option", align: "left" },
    { w: 1.25, top: "⌘", mod: "cmd", align: "left" },
    { w: 5 },
    { w: 1.25, top: "⌘", mod: "cmd", align: "left" },
    { w: 1, top: "⌥", mod: "opt", align: "left" },
    { w: 1, shape: "halfLeft" },
    { w: 1, shape: "upDown" },
    { w: 1, shape: "halfRight" },
  ],
];

const ROW_Y = [12, 30, 61, 92, 123, 154] as const;
const ROW_H = [14, 28, 28, 28, 28, 28] as const;
const KEYS_LEFT = 14;
const KEYS_WIDTH = 432;
const KEY_GAP = 3;
const LEGEND = "#e8e8ec";

function KeyCap({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx="3"
      fill="url(#keycap)"
      stroke="#46464c"
      strokeWidth="0.6"
    />
  );
}

function Key({
  spec,
  x,
  y,
  w,
  h,
  fnRow,
}: {
  spec: KeySpec;
  x: number;
  y: number;
  w: number;
  h: number;
  fnRow: boolean;
}) {
  const cx = x + w / 2;

  if (spec.shape === "halfLeft" || spec.shape === "halfRight") {
    const hy = y + h / 2 + 0.5;
    const hh = h / 2 - 0.5;
    const arrow =
      spec.shape === "halfLeft"
        ? `M${cx + 2} ${hy + hh / 2 - 2.5} L${cx - 2.5} ${hy + hh / 2} L${cx + 2} ${hy + hh / 2 + 2.5} Z`
        : `M${cx - 2} ${hy + hh / 2 - 2.5} L${cx + 2.5} ${hy + hh / 2} L${cx - 2} ${hy + hh / 2 + 2.5} Z`;
    return (
      <g>
        <KeyCap x={x} y={hy} w={w} h={hh} />
        <path d={arrow} fill={LEGEND} />
      </g>
    );
  }

  if (spec.shape === "upDown") {
    const hh = h / 2 - 0.5;
    const lowY = y + h / 2 + 0.5;
    return (
      <g>
        <KeyCap x={x} y={y} w={w} h={hh} />
        <KeyCap x={x} y={lowY} w={w} h={hh} />
        <path
          d={`M${cx - 2.5} ${y + hh / 2 + 1.5} L${cx} ${y + hh / 2 - 2} L${cx + 2.5} ${y + hh / 2 + 1.5} Z`}
          fill={LEGEND}
        />
        <path
          d={`M${cx - 2.5} ${lowY + hh / 2 - 1.5} L${cx} ${lowY + hh / 2 + 2} L${cx + 2.5} ${lowY + hh / 2 - 1.5} Z`}
          fill={LEGEND}
        />
      </g>
    );
  }

  return (
    <g>
      <KeyCap x={x} y={y} w={w} h={h} />
      {spec.shape === "globe" && (
        <g fill="none" stroke={LEGEND} strokeWidth="0.7">
          <circle cx={x + 7} cy={y + h - 7} r="3.6" />
          <ellipse cx={x + 7} cy={y + h - 7} rx="1.5" ry="3.6" />
          <path d={`M${x + 3.4} ${y + h - 7} h7.2`} />
        </g>
      )}
      {spec.shape === "lock" && (
        <g fill={LEGEND}>
          <rect
            x={cx - 2.6}
            y={y + h / 2 - 1}
            width="5.2"
            height="4.2"
            rx="0.8"
          />
          <path
            d={`M${cx - 1.6} ${y + h / 2 - 1} v-1.4 a1.6 1.6 0 0 1 3.2 0 v1.4`}
            fill="none"
            stroke={LEGEND}
            strokeWidth="0.8"
          />
        </g>
      )}
      {spec.main !== undefined && spec.top === undefined && (
        <text
          x={cx}
          y={fnRow ? y + h / 2 + 2 : y + h / 2 + 3.4}
          textAnchor="middle"
          fontSize={fnRow ? 5.6 : 9}
          fill={LEGEND}
        >
          {spec.main}
        </text>
      )}
      {spec.top !== undefined && spec.main !== undefined && (
        <>
          <text
            x={cx}
            y={y + 10.5}
            textAnchor="middle"
            fontSize="7"
            fill={LEGEND}
          >
            {spec.top}
          </text>
          <text
            x={cx}
            y={y + 21.5}
            textAnchor="middle"
            fontSize="7.5"
            fill={LEGEND}
          >
            {spec.main}
          </text>
        </>
      )}
      {spec.top !== undefined && spec.mod !== undefined && (
        <text x={x + 4} y={y + 10.5} fontSize="6.5" fill={LEGEND}>
          {spec.top}
        </text>
      )}
      {spec.mod !== undefined && (
        <text
          x={spec.align === "right" ? x + w - 4 : x + 4}
          y={y + h - (spec.mod2 === undefined ? 4.5 : 10.5)}
          textAnchor={spec.align === "right" ? "end" : "start"}
          fontSize="5.6"
          fill={LEGEND}
        >
          {spec.mod}
        </text>
      )}
      {spec.mod2 !== undefined && (
        <>
          <text x={x + 4} y={y + h - 4.5} fontSize="5.6" fill={LEGEND}>
            {spec.mod2}
          </text>
          <circle cx={x + 5} cy={y + 6} r="1" fill={LEGEND} />
        </>
      )}
    </g>
  );
}

function MagicKeyboard() {
  const keys: {
    spec: KeySpec;
    x: number;
    y: number;
    w: number;
    h: number;
    fnRow: boolean;
    id: string;
  }[] = [];
  KEY_ROWS.forEach((row, r) => {
    const y = ROW_Y[r] ?? 0;
    const h = ROW_H[r] ?? 0;
    let cursor = 0;
    row.forEach((spec, k) => {
      const x = KEYS_LEFT + (cursor / 14.5) * KEYS_WIDTH + KEY_GAP / 2;
      const w = (spec.w / 14.5) * KEYS_WIDTH - KEY_GAP;
      keys.push({ spec, x, y, w, h, fnRow: r === 0, id: `${r}-${k}` });
      cursor += spec.w;
    });
  });

  return (
    <svg
      width={DECK.width}
      height={DECK.height}
      viewBox={`0 0 ${DECK.width} ${DECK.height}`}
      fontFamily={SYSTEM_FONT}
    >
      <defs>
        <linearGradient id="deck-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2a2e" />
          <stop offset="1" stopColor="#38383c" />
        </linearGradient>
        <linearGradient id="keycap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#202024" />
          <stop offset="1" stopColor="#111113" />
        </linearGradient>
        <linearGradient id="trackpad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b2b30" />
          <stop offset="1" stopColor="#212125" />
        </linearGradient>
        <linearGradient id="tablet-shadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Deck with a front edge for thickness */}
      <rect x="0" y="6" width="460" height="294" rx="16" fill="#151517" />
      <rect
        x="0"
        y="0"
        width="460"
        height="294"
        rx="16"
        fill="url(#deck-top)"
      />
      <rect
        x="0.75"
        y="0.75"
        width="458.5"
        height="292.5"
        rx="15.5"
        fill="none"
        stroke="#55555b"
        strokeOpacity="0.6"
        strokeWidth="1"
      />

      {/* Keyboard well */}
      <rect x="10" y="8" width="440" height="178" rx="7" fill="#18181b" />

      {keys.map(({ id, ...key }) => (
        <Key key={id} {...key} />
      ))}

      {/* Trackpad */}
      <rect
        x="137"
        y="196"
        width="186"
        height="90"
        rx="6"
        fill="url(#trackpad)"
        stroke="#4a4a50"
        strokeWidth="0.8"
      />

      {/* Shadow cast by the floating iPad */}
      <rect
        x="0"
        y="0"
        width="460"
        height="26"
        rx="12"
        fill="url(#tablet-shadow)"
      />
    </svg>
  );
}

/* ───────────────────────── Apple Pencil Pro ───────────────────────── */

// Lies on the iPad's top edge, flat side down against the magnetic strip, so
// the "WILL" engraving faces away from the viewer.
function Pencil() {
  return (
    <svg
      width="296"
      height="16"
      viewBox="0 0 296 16"
      className="drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)]"
    >
      <defs>
        {/* Cylindrical shading: rim light, bright highlight, soft falloff */}
        <linearGradient id="pencil-barrel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4e1dd" />
          <stop offset="0.16" stopColor="#ffffff" />
          <stop offset="0.34" stopColor="#fbfaf9" />
          <stop offset="0.62" stopColor="#efedea" />
          <stop offset="0.84" stopColor="#d8d4cf" />
          <stop offset="1" stopColor="#bfbab3" />
        </linearGradient>
        <linearGradient id="pencil-tip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9e7e4" />
          <stop offset="0.2" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#f6f5f3" />
          <stop offset="1" stopColor="#c9c5bf" />
        </linearGradient>
        <linearGradient id="pencil-nib" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f1ee" />
          <stop offset="0.4" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d2cdc6" />
        </linearGradient>
        <linearGradient id="pencil-cap-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Barrel with a rounded cap end */}
      <path d="M8 1 H253 V15 H8 A7 7 0 0 1 8 1 Z" fill="url(#pencil-barrel)" />
      <path
        d="M8 1 H20 V15 H8 A7 7 0 0 1 8 1 Z"
        fill="url(#pencil-cap-shade)"
      />
      {/* Cap seam */}
      <path
        d="M9 1.5 Q 7.2 8 9 14.5"
        fill="none"
        stroke="#cbc7c1"
        strokeWidth="0.7"
      />

      {/* Flat side, facing down onto the magnetic strip */}
      <path d="M6 12.7 H253 V15 H8 Q 6.4 14.2 6 12.7 Z" fill="#e2dfdb" />
      <path d="M6.5 12.7 H253" stroke="#c9c5bf" strokeWidth="0.6" />

      {/* Specular highlights */}
      <rect x="12" y="3" width="236" height="1.3" rx="0.65" fill="#fff" />
      <rect
        x="40"
        y="5.1"
        width="180"
        height="0.7"
        rx="0.35"
        fill="#fff"
        opacity="0.7"
      />

      {/* Seam where the barrel meets the tip */}
      <rect x="252.4" y="1.2" width="1.1" height="13.6" fill="#cdc9c3" />

      {/* Conical tip */}
      <path
        d="M253.5 1.1 C 264 1.6, 276 5, 284.5 5.8 L 284.5 10.2 C 276 11, 264 14.4, 253.5 14.9 Z"
        fill="url(#pencil-tip)"
      />
      <path
        d="M255 3 C 264 3.4, 274 5.6, 283.5 6.5"
        fill="none"
        stroke="#fff"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M254 14.4 C 264 13.9, 276 10.9, 284.5 10.2"
        fill="none"
        stroke="#b7b2ab"
        strokeWidth="0.6"
      />

      {/* Nib: white plastic, like the rest of the tip */}
      <path
        d="M284.5 5.8 L 292.5 7.3 Q 294.6 8 292.5 8.7 L 284.5 10.2 Z"
        fill="url(#pencil-nib)"
      />
      {/* Faint joint where the replaceable tip meets the cone */}
      <path d="M284.5 5.9 V10.1" stroke="#d3cec8" strokeWidth="0.5" />
    </svg>
  );
}
