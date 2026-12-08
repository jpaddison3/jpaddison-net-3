"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { COLORS, type ColorKey, Unboxed } from "./devices";
import styles from "./present.module.css";

const COLOR_ORDER: readonly ColorKey[] = [
  "spaceGray",
  "starlight",
  "blue",
  "purple",
];

/** Matches the iPad in JP's Apple bag. Will can try the others afterwards. */
const DEFAULT_COLOR: ColorKey = "spaceGray";

/* ───────────────────────── Torn paper ───────────────────────── */

type Point = readonly [number, number];

// Jagged seams across the paper, in percent. Both pass through (50, 50) so
// the four pieces tile the sheet exactly.
const V_SEAM: readonly Point[] = [
  [52, 0],
  [47, 9],
  [55, 18],
  [49, 29],
  [54, 40],
  [50, 50],
  [46, 61],
  [53, 72],
  [48, 83],
  [55, 92],
  [50, 100],
];
const H_SEAM: readonly Point[] = [
  [0, 48],
  [9, 53],
  [18, 46],
  [29, 54],
  [40, 47],
  [50, 50],
  [61, 55],
  [72, 46],
  [83, 53],
  [92, 47],
  [100, 51],
];

const vTop = V_SEAM.slice(0, 6);
const vBottom = V_SEAM.slice(5);
const hLeft = H_SEAM.slice(0, 6);
const hRight = H_SEAM.slice(5);

type PaperPiece = {
  points: readonly Point[];
  dx: number;
  dy: number;
  rot: number;
};

// In tearing order.
const PAPER_PIECES: readonly PaperPiece[] = [
  {
    points: [[100, 0], ...[...hRight].reverse(), ...[...vTop].reverse()],
    dx: 300,
    dy: -240,
    rot: 45,
  },
  {
    points: [...hLeft, ...vBottom, [0, 100]],
    dx: -300,
    dy: 260,
    rot: -40,
  },
  {
    points: [[0, 0], ...vTop, ...[...hLeft].reverse()],
    dx: -320,
    dy: -220,
    rot: -50,
  },
  {
    points: [...hRight, [100, 100], ...[...vBottom].reverse()],
    dx: 320,
    dy: 280,
    rot: 35,
  },
];

const toClipPath = (points: readonly Point[]) =>
  `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(", ")})`;

const PAPER_STYLE: CSSProperties = {
  backgroundColor: "#b91c1c",
  backgroundImage: [
    "radial-gradient(circle at 50% 50%, #fde68a 0 3px, transparent 3.5px)",
    "radial-gradient(circle at 50% 50%, #fef3c7 0 1.5px, transparent 2px)",
    "linear-gradient(135deg, rgb(255 255 255 / 0.08), rgb(0 0 0 / 0.18))",
  ].join(", "),
  backgroundSize: "34px 34px, 34px 34px, 100% 100%",
  backgroundPosition: "0 0, 17px 17px, 0 0",
};

const RIBBON_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(90deg, #ca8a04, #facc15 30%, #fef08a 50%, #facc15 70%, #ca8a04)",
};

/* ───────────────────────── Steps ───────────────────────── */

// 0 wrapped · 1 bow off · 2 ribbon off · 3–6 paper torn piece by piece
// (6 = bare box) · 7 opened.
const BARE_BOX_STEP = 2 + PAPER_PIECES.length;
const OPEN_STEP = BARE_BOX_STEP + 1;

const STAGE_W = 560;
const STAGE_H = 620;
/** The gift sits lower than the unboxed iPad, centered in the taller stage. */
const GIFT_OFFSET_Y = 50;

/* ───────────────────────── Confetti ───────────────────────── */

type ConfettiPiece = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
};

const CONFETTI_COLORS = [
  "#71eeb8",
  "#facc15",
  "#f87171",
  "#a78bfa",
  "#60a5fa",
  "#f9fafb",
];

function makeConfetti(count: number): ConfettiPiece[] {
  return Array.from({ length: count }, (_, id) => ({
    id,
    left: Math.random() * 100,
    delay: Math.random() * 0.8,
    duration: 2.6 + Math.random() * 2.2,
    color: CONFETTI_COLORS[id % CONFETTI_COLORS.length] ?? "#71eeb8",
    size: 6 + Math.random() * 7,
  }));
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ───────────────────────── Main component ───────────────────────── */

export function Present() {
  const [step, setStep] = useState(0);
  const [opened, setOpened] = useState(false);
  const [color, setColor] = useState<ColorKey>(DEFAULT_COLOR);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [scale, setScale] = useState(1);
  const giftRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () =>
      setScale(
        Math.min(
          1,
          (window.innerWidth - 24) / STAGE_W,
          (window.innerHeight - 130) / STAGE_H,
        ),
      );
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (step !== OPEN_STEP) return;
    const confettiTimer = setTimeout(
      () => setConfetti(makeConfetti(110)),
      2000,
    );
    const openTimer = setTimeout(() => setOpened(true), 2500);
    return () => {
      clearTimeout(confettiTimer);
      clearTimeout(openTimer);
    };
  }, [step]);

  const handleClick = () => {
    if (step >= OPEN_STEP) return;
    if (!prefersReducedMotion()) {
      const big = step === BARE_BOX_STEP;
      giftRef.current?.animate(
        [
          { transform: "translateX(0) rotate(0deg)" },
          { transform: `translateX(-${big ? 10 : 6}px) rotate(-3deg)` },
          { transform: `translateX(${big ? 10 : 6}px) rotate(3deg)` },
          { transform: "translateX(-3px) rotate(-1deg)" },
          { transform: "translateX(0) rotate(0deg)" },
        ],
        { duration: big ? 450 : 320, easing: "ease-in-out" },
      );
    }
    setStep((s) => s + 1);
  };

  const ipad = COLORS[color];
  const unwrapping = step < OPEN_STEP;

  return (
    <div className="flex w-full max-w-6xl flex-col items-center justify-center gap-10 lg:flex-row lg:gap-14">
      {confetti.length > 0 && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          {confetti.map((piece) => (
            <span
              key={piece.id}
              className={styles.confetti}
              style={{
                left: `${piece.left}%`,
                width: piece.size,
                height: piece.size * 0.4,
                backgroundColor: piece.color,
                animationDelay: `${piece.delay}s`,
                animationDuration: `${piece.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="flex shrink-0 flex-col items-center">
        <div
          className="relative"
          style={{ width: STAGE_W * scale, height: STAGE_H * scale }}
        >
          <div
            className={styles.stage}
            style={{ transform: `scale(${scale})` }}
          >
            {unwrapping && (
              <button
                type="button"
                onClick={handleClick}
                aria-label={
                  step === BARE_BOX_STEP
                    ? "Open the box"
                    : "Keep unwrapping your present"
                }
                className={`absolute inset-0 z-40 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-emerald-300 ${styles.clickable}`}
              />
            )}

            <div
              className={`absolute inset-0 ${unwrapping ? styles.lift : ""}`}
            >
              <div
                className={`absolute inset-0 ${step === 0 ? styles.invite : ""}`}
              >
                <div
                  ref={giftRef}
                  className="absolute inset-0"
                  style={{ top: GIFT_OFFSET_Y }}
                >
                  <Gift step={step} />
                </div>
              </div>
            </div>

            {step >= OPEN_STEP && <Unboxed ipad={ipad} />}
          </div>
        </div>

        {opened && <ColorPicker selected={color} onSelect={setColor} />}
      </div>

      {opened && <Card />}
    </div>
  );
}

/* ───────────────────────── The wrapped gift ───────────────────────── */

// Paper covers 372×304 at (94, 148); the bare box sits underneath it.
const PAPER_BOX = { left: 94, top: 148, width: 372, height: 304 } as const;

function Gift({ step }: { step: number }) {
  const opening = step >= OPEN_STEP;

  return (
    <>
      {/* Floor shadow */}
      <div
        className={`absolute rounded-[50%] bg-black/40 blur-lg ${opening ? styles.boxSink : ""}`}
        style={{ left: 110, top: 436, width: 340, height: 34 }}
      />

      {/* Bare box: body, then lid */}
      <div
        className={`absolute z-20 ${opening ? styles.boxSink : ""}`}
        style={{ left: 108, top: 206, width: 344, height: 244 }}
      >
        <div className="h-full w-full rounded-b-lg bg-gradient-to-b from-white to-stone-200 shadow-2xl">
          <div className="absolute inset-x-[52px] top-[58px] bottom-[34px] rounded-[18px] border border-stone-300/70 shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)]" />
        </div>
      </div>
      <div
        className={`absolute z-30 ${opening ? styles.lidOff : ""}`}
        style={{ left: 96, top: 150, width: 368, height: 74 }}
      >
        <div className="h-full w-full rounded-md bg-gradient-to-b from-white to-stone-100 shadow-[0_6px_10px_-4px_rgb(0_0_0/0.35)]" />
      </div>

      {/* Wrapping paper, torn off one piece per click */}
      <div className="absolute z-30" style={PAPER_BOX}>
        {PAPER_PIECES.map((piece, i) => {
          const torn = step >= 3 + i;
          const flyVars = {
            "--dx": `${piece.dx}px`,
            "--dy": `${piece.dy}px`,
            "--rot": `${piece.rot}deg`,
          } as CSSProperties; // CSS custom properties aren't in CSSProperties' keys.
          return (
            <div
              key={i}
              className={`${styles.tornPiece} ${step >= 3 ? styles.tornEdges : ""} ${torn ? styles.flyOff : ""}`}
              style={flyVars}
            >
              <div
                className="h-full w-full rounded-md"
                style={{ ...PAPER_STYLE, clipPath: toClipPath(piece.points) }}
              />
            </div>
          );
        })}
      </div>

      {/* Ribbon */}
      <div
        className={`absolute z-30 shadow-md ${step >= 2 ? styles.ribbonDropV : ""}`}
        style={{ ...RIBBON_STYLE, left: 262, top: 148, width: 36, height: 304 }}
      />
      <div
        className={`absolute z-30 shadow-md ${step >= 2 ? styles.ribbonDropH : ""}`}
        style={{
          backgroundImage:
            "linear-gradient(180deg, #ca8a04, #facc15 30%, #fef08a 50%, #facc15 70%, #ca8a04)",
          left: 94,
          top: 300,
          width: 372,
          height: 36,
        }}
      />

      {/* Bow and tag */}
      <div
        className={`absolute z-30 ${step >= 1 ? styles.bowOff : ""}`}
        style={{ left: 200, top: 76, width: 160, height: 100 }}
      >
        <Bow />
      </div>
      <div
        className={`absolute z-30 ${step >= 1 ? styles.tagOff : ""}`}
        style={{ left: 318, top: 96, transformOrigin: "0% 0%" }}
      >
        <Tag />
      </div>
    </>
  );
}

function Bow() {
  return (
    <svg viewBox="0 0 160 100" className="h-full w-full drop-shadow-lg">
      <defs>
        <linearGradient id="bow-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fef08a" />
          <stop offset="0.5" stopColor="#facc15" />
          <stop offset="1" stopColor="#a16207" />
        </linearGradient>
      </defs>
      {/* Tails */}
      <path d="M74 70 L52 100 L62 98 L66 104 L78 74 Z" fill="#ca8a04" />
      <path d="M86 70 L108 100 L98 98 L94 104 L82 74 Z" fill="#ca8a04" />
      {/* Loops */}
      <path
        d="M80 66 C 52 22, 8 30, 18 62 C 24 82, 58 80, 80 66 Z"
        fill="url(#bow-gold)"
        stroke="#a16207"
        strokeWidth="2"
      />
      <path
        d="M80 66 C 108 22, 152 30, 142 62 C 136 82, 102 80, 80 66 Z"
        fill="url(#bow-gold)"
        stroke="#a16207"
        strokeWidth="2"
      />
      <path
        d="M80 66 C 62 44, 36 44, 34 58"
        fill="none"
        stroke="#a16207"
        strokeWidth="2"
        opacity="0.5"
      />
      <path
        d="M80 66 C 98 44, 124 44, 126 58"
        fill="none"
        stroke="#a16207"
        strokeWidth="2"
        opacity="0.5"
      />
      {/* Knot */}
      <ellipse cx="80" cy="68" rx="13" ry="11" fill="url(#bow-gold)" />
      <ellipse cx="77" cy="64" rx="5" ry="3" fill="#fef9c3" opacity="0.8" />
    </svg>
  );
}

function Tag() {
  return (
    <div className="relative" style={{ transform: "rotate(14deg)" }}>
      {/* String */}
      <div className="absolute top-[-14px] left-[10px] h-[30px] w-[2px] rotate-[-40deg] bg-yellow-200/90" />
      <div
        className={`relative mt-3 rounded-md bg-amber-50 py-2 pr-5 pl-7 text-[26px] leading-[1.05] text-stone-800 shadow-lg ${styles.hand}`}
        style={{
          clipPath: "polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)",
        }}
      >
        <span className="absolute top-1/2 left-[14px] h-2 w-2 -translate-y-1/2 rounded-full bg-stone-400" />
        <div>To: Will</div>
        <div>From: JP</div>
      </div>
    </div>
  );
}

/* ───────────────────────── Color picker & card ───────────────────────── */

function ColorPicker({
  selected,
  onSelect,
}: {
  selected: ColorKey;
  onSelect: (color: ColorKey) => void;
}) {
  return (
    <div className={`mt-6 flex flex-col items-center gap-2 ${styles.fadeUp}`}>
      <div className="flex gap-3">
        {COLOR_ORDER.map((key) => {
          const c = COLORS[key];
          const active = key === selected;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-label={c.name}
              aria-pressed={active}
              className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 ${active ? "border-white ring-2 ring-white/40" : "border-white/30"}`}
              style={{
                background: `linear-gradient(135deg, ${c.light}, ${c.dark})`,
              }}
            />
          );
        })}
      </div>
      <p className="text-sm tracking-wide text-emerald-100/80">
        {COLORS[selected].name}
      </p>
    </div>
  );
}

function Card() {
  return (
    <aside
      className={`w-full max-w-sm rounded-2xl bg-amber-50 p-7 font-serif text-[17px] leading-relaxed text-stone-800 shadow-2xl ${styles.card}`}
    >
      <p>
        Merry Christmas, babe. This is only a proposal. You can say if
        you&apos;d rather have something else.
      </p>

      <p className="mt-4">I&apos;ve chosen these tech specs:</p>
      <ul className="mt-2 list-disc space-y-2 pl-6 marker:text-red-700">
        <li>
          iPad Air
          <span className="mt-0.5 block text-sm leading-snug text-stone-500">
            (second best to the Pro, but I think the Pro occupies less of a
            sweet spot between the computer and phone)
          </span>
        </li>
        <li>
          11&quot;
          <span className="mt-0.5 block text-sm leading-snug text-stone-500">
            (My size)
          </span>
        </li>
        <li>256GB storage</li>
      </ul>

      <div className={`mt-6 text-3xl leading-tight ${styles.hand}`}>
        <p>Love you,</p>
        <p>JP</p>
      </div>
    </aside>
  );
}
