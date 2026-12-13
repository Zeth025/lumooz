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
};

const BUDDIES_OK: BuddyId[] = ["terra", "mallow", "blueprint", "sprout", "clover", "sage"];

type Slot = { top: string; left: string; w: string; rotate?: number; behind?: boolean; z?: number };

const BASE_GEAR: Record<AccessoryId, Slot> = {
  cape: { top: "42%", left: "4%", w: "92%", behind: true },
  hat: { top: "-6%", left: "18%", w: "64%" },
  headphones: { top: "6%", left: "6%", w: "88%" },
  glasses: { top: "20%", left: "20%", w: "60%" },
  bow: { top: "-8%", left: "28%", w: "44%" },
  flower: { top: "4%", left: "58%", w: "34%" },
  star: { top: "2%", left: "6%", w: "32%" },
  leaf: { top: "-10%", left: "28%", w: "44%" },
  scarf: { top: "52%", left: "16%", w: "68%" },
  blush: { top: "28%", left: "24%", w: "52%" }
};

const TWEAK: Partial<Record<BuddyId, Partial<Record<AccessoryId, Partial<Slot>>>>> = {
  sage: {
    hat: { top: "-12%", w: "58%", left: "21%" },
    glasses: { top: "10%" },
    headphones: { top: "-2%" },
    scarf: { top: "38%" }
  },
  clover: {
    hat: { top: "-18%" },
    bow: { top: "-16%" },
    headphones: { top: "10%" },
    glasses: { top: "28%" }
  },
  sprout: {
    glasses: { top: "18%", left: "12%", w: "48%" },
    hat: { top: "-8%", left: "10%", w: "50%" },
    headphones: { top: "4%", left: "2%", w: "70%" }
  },
  terra: {
    glasses: { top: "14%" },
    hat: { top: "-10%" }
  }
};

function slotFor(buddy: BuddyId, acc: AccessoryId): Slot {
  return { ...BASE_GEAR[acc], ...(TWEAK[buddy]?.[acc] ?? {}) };
}

export default function Buddy({
  id,
  size = 140,
  breathing = false,
  accessories = [],
  className = "",
  interactive = true
}: Props) {
  const buddy = getBuddy(id);
  const key = (BUDDIES_OK.includes(id as BuddyId) ? id : "mallow") as BuddyId;
  const [pop, setPop] = useState(false);
  const timer = useRef<number | null>(null);
  const behind = accessories.filter((a) => slotFor(key, a).behind);
  const front = accessories.filter((a) => !slotFor(key, a).behind);

  const onTap = (e: MouseEvent | KeyboardEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    playBuddyChirp(key);
    setPop(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPop(false), 480);
  };

  const layer = (list: AccessoryId[]) =>
    list.map((a) => {
      const s = slotFor(key, a);
      return (
        <img
          key={a}
          src={`/shop/${a}.png?v=2`}
          alt=""
          draggable={false}
          className="pointer-events-none absolute object-contain select-none"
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
      aria-label={interactive ? `Play ${buddy.name}'s sound` : undefined}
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
      <div className="absolute inset-0 z-[2]">{layer(front)}</div>
    </div>
  );
}
