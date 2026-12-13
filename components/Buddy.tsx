"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { AccessoryId, BuddyId } from "@/lib/buddies";
import { getBuddy } from "@/lib/buddies";
import { playBuddyChirp } from "@/lib/audio";

type Props = {
  id: BuddyId | string;
  size?: number;
  mood?: "happy" | "calm" | "sad";
  breathing?: boolean;
  accessories?: AccessoryId[];
  className?: string;
  interactive?: boolean;
  onSpeak?: () => void;
};

const BUDDIES_OK: BuddyId[] = ["terra", "mallow", "blueprint", "sprout", "clover", "sage"];

type Slot = { top: string; left: string; w: string; rotate?: number; behind?: boolean };

/** Tight wearable slots — sized to sit on the figure, not cover it. */
const BASE: Record<Exclude<AccessoryId, "blush">, Slot> = {
  cape: { top: "46%", left: "10%", w: "80%", behind: true },
  hat: { top: "2%", left: "27%", w: "46%" },
  headphones: { top: "10%", left: "14%", w: "72%" },
  glasses: { top: "26%", left: "24%", w: "52%" },
  bow: { top: "0%", left: "34%", w: "32%" },
  flower: { top: "16%", left: "62%", w: "20%" },
  star: { top: "14%", left: "16%", w: "18%" },
  leaf: { top: "-2%", left: "36%", w: "28%" },
  scarf: { top: "50%", left: "22%", w: "56%" }
};

const TWEAK: Partial<Record<BuddyId, Partial<Record<AccessoryId, Partial<Slot>>>>> = {
  terra: {
    hat: { top: "-2%", left: "26%", w: "48%" },
    glasses: { top: "14%", left: "24%", w: "52%" },
    headphones: { top: "2%", left: "12%", w: "76%" },
    leaf: { top: "-6%" },
    bow: { top: "-6%" },
    scarf: { top: "48%" }
  },
  mallow: {
    hat: { top: "4%", left: "28%", w: "44%" },
    glasses: { top: "28%", left: "26%", w: "48%" },
    headphones: { top: "12%", left: "16%", w: "68%" },
    leaf: { top: "2%", left: "37%", w: "26%" },
    blush: { top: "36%" }
  },
  blueprint: {
    hat: { top: "4%", w: "44%", left: "28%" },
    glasses: { top: "30%" },
    headphones: { top: "14%" }
  },
  clover: {
    hat: { top: "-8%", left: "28%", w: "44%" },
    glasses: { top: "32%" },
    headphones: { top: "16%" },
    leaf: { top: "-10%" },
    bow: { top: "-10%" }
  },
  sage: {
    hat: { top: "-8%", left: "30%", w: "40%" },
    glasses: { top: "12%", left: "28%", w: "44%" },
    headphones: { top: "0%", left: "18%", w: "64%" },
    scarf: { top: "36%" },
    leaf: { top: "-10%" }
  },
  sprout: {
    hat: { top: "2%", left: "12%", w: "40%" },
    glasses: { top: "18%", left: "10%", w: "42%" },
    headphones: { top: "6%", left: "4%", w: "58%" },
    leaf: { top: "-4%", left: "18%", w: "24%" }
  }
};

const BLUSH: Record<BuddyId, { top: string; left: string; right: string; w: string }> = {
  mallow: { top: "38%", left: "24%", right: "24%", w: "12%" },
  terra: { top: "24%", left: "22%", right: "22%", w: "12%" },
  blueprint: { top: "40%", left: "24%", right: "24%", w: "11%" },
  clover: { top: "42%", left: "24%", right: "24%", w: "12%" },
  sage: { top: "20%", left: "28%", right: "28%", w: "10%" },
  sprout: { top: "28%", left: "14%", right: "40%", w: "10%" }
};

function slotFor(buddy: BuddyId, acc: Exclude<AccessoryId, "blush">): Slot {
  return { ...BASE[acc], ...(TWEAK[buddy]?.[acc] ?? {}) };
}

export default function Buddy({
  id,
  size = 140,
  breathing = false,
  accessories = [],
  className = "",
  interactive = true,
  onSpeak
}: Props) {
  const buddy = getBuddy(id);
  const key = (BUDDIES_OK.includes(id as BuddyId) ? id : "mallow") as BuddyId;
  const [pop, setPop] = useState(false);
  const timer = useRef<number | null>(null);
  const worn = accessories.filter((a) => a !== "blush") as Exclude<AccessoryId, "blush">[];
  const behind = worn.filter((a) => slotFor(key, a).behind);
  const front = worn.filter((a) => !slotFor(key, a).behind);
  const rosy = accessories.includes("blush");
  const blush = BLUSH[key];

  const onTap = (e: MouseEvent | KeyboardEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    playBuddyChirp(key);
    onSpeak?.();
    setPop(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPop(false), 480);
  };

  const layer = (list: Exclude<AccessoryId, "blush">[]) =>
    list.map((a) => {
      const s = slotFor(key, a);
      return (
        <img
          key={a}
          src={`/wear/${a}.png?v=1`}
          alt=""
          draggable={false}
          className="pointer-events-none absolute object-contain select-none drop-shadow-sm"
          style={{
            top: s.top,
            left: s.left,
            width: s.w,
            transform: s.rotate ? `rotate(${s.rotate}deg)` : undefined
          }}
        />
      );
    });

  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${buddy.name} says hi` : undefined}
      onClick={onTap}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTap(e);
        }
      }}
      className={`${pop ? `buddy-pop buddy-pop-${key}` : breathing ? "breathe" : "floaty"} ${interactive ? "cursor-pointer" : ""} ${className}`}
      style={{ width: size, height: size, position: "relative" }}
    >
      <div
        className="pointer-events-none absolute left-[18%] right-[18%] bottom-[4%] h-[10%] rounded-[100%] opacity-25"
        style={{ background: buddy.accent, filter: "blur(6px)" }}
      />
      {layer(behind)}
      <img
        src={`/buddies/${key}.png?v=3`}
        alt={buddy.name}
        draggable={false}
        className="relative z-[1] h-full w-full object-contain select-none"
      />
      <div className="absolute inset-0 z-[2]">
        {layer(front)}
        {rosy && (
          <>
            <span
              className="absolute rounded-full bg-[#FF9BB3]/70"
              style={{ top: blush.top, left: blush.left, width: blush.w, height: "7%" }}
            />
            <span
              className="absolute rounded-full bg-[#FF9BB3]/70"
              style={{ top: blush.top, right: blush.right, width: blush.w, height: "7%" }}
            />
          </>
        )}
      </div>
    </div>
  );
}
