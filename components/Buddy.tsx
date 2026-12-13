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

type Slot = { top: string; left: string; w: string };
type Blush = { top: string; left: string; right: string; w: string };

/** Cape (hollow) sits under other wear; clips sit last. */
const LAYER_ORDER: Exclude<AccessoryId, "blush">[] = [
  "cape",
  "scarf",
  "headphones",
  "hat",
  "leaf",
  "bow",
  "glasses",
  "flower",
  "star"
];

/**
 * Per-buddy slots from clay landmarks in /fit.
 * eyes → glasses/blush; crown → hat/leaf/bow; side → flower/star; body → scarf/cape.
 */
const FIT: Record<
  BuddyId,
  Record<Exclude<AccessoryId, "blush">, Slot> & { blush: Blush }
> = {
  mallow: {
    hat: { top: "-14%", left: "30%", w: "46%" },
    headphones: { top: "2%", left: "22%", w: "58%" },
    glasses: { top: "18.8%", left: "40.1%", w: "41.5%" },
    bow: { top: "-2%", left: "42%", w: "24%" },
    leaf: { top: "-18%", left: "32%", w: "36%" },
    flower: { top: "10%", left: "70%", w: "16%" },
    star: { top: "8%", left: "34%", w: "20%" },
    scarf: { top: "20%", left: "12%", w: "76%" },
    cape: { top: "-6%", left: "-2%", w: "104%" },
    blush: { top: "31%", left: "44%", right: "16%", w: "13%" }
  },
  terra: {
    hat: { top: "-18%", left: "18%", w: "62%" },
    headphones: { top: "0%", left: "12%", w: "74%" },
    glasses: { top: "20.4%", left: "27.6%", w: "50.5%" },
    bow: { top: "-6%", left: "36%", w: "28%" },
    leaf: { top: "-20%", left: "28%", w: "40%" },
    flower: { top: "12%", left: "68%", w: "17%" },
    star: { top: "12%", left: "16%", w: "20%" },
    scarf: { top: "38%", left: "14%", w: "72%" },
    cape: { top: "-4%", left: "-4%", w: "108%" },
    blush: { top: "36%", left: "30%", right: "22%", w: "13%" }
  },
  blueprint: {
    hat: { top: "-8%", left: "26%", w: "48%" },
    headphones: { top: "10%", left: "18%", w: "64%" },
    glasses: { top: "36.1%", left: "26.2%", w: "46.7%" },
    bow: { top: "2%", left: "36%", w: "26%" },
    leaf: { top: "-10%", left: "28%", w: "38%" },
    flower: { top: "26%", left: "64%", w: "16%" },
    star: { top: "22%", left: "22%", w: "18%" },
    scarf: { top: "48%", left: "14%", w: "72%" },
    cape: { top: "2%", left: "2%", w: "96%" },
    blush: { top: "52%", left: "28%", right: "24%", w: "12%" }
  },
  clover: {
    hat: { top: "8%", left: "32%", w: "36%" },
    headphones: { top: "22%", left: "20%", w: "60%" },
    glasses: { top: "40.1%", left: "31.4%", w: "36.2%" },
    bow: { top: "16%", left: "34%", w: "24%" },
    leaf: { top: "-2%", left: "32%", w: "32%" },
    flower: { top: "16%", left: "58%", w: "16%" },
    star: { top: "14%", left: "24%", w: "18%" },
    scarf: { top: "50%", left: "18%", w: "64%" },
    cape: { top: "4%", left: "2%", w: "96%" },
    blush: { top: "52%", left: "30%", right: "26%", w: "11%" }
  },
  sage: {
    hat: { top: "-10%", left: "34%", w: "36%" },
    headphones: { top: "0%", left: "28%", w: "48%" },
    glasses: { top: "16%", left: "37.7%", w: "31.1%" },
    bow: { top: "-4%", left: "40%", w: "22%" },
    leaf: { top: "-16%", left: "36%", w: "28%" },
    flower: { top: "4%", left: "62%", w: "14%" },
    star: { top: "4%", left: "28%", w: "16%" },
    scarf: { top: "16%", left: "24%", w: "52%" },
    cape: { top: "-8%", left: "10%", w: "80%" },
    blush: { top: "26%", left: "38%", right: "28%", w: "11%" }
  },
  sprout: {
    hat: { top: "8%", left: "6%", w: "30%" },
    headphones: { top: "18%", left: "0%", w: "42%" },
    glasses: { top: "33.1%", left: "5.9%", w: "28.6%" },
    bow: { top: "6%", left: "12%", w: "20%" },
    leaf: { top: "-8%", left: "8%", w: "26%" },
    flower: { top: "18%", left: "28%", w: "14%" },
    star: { top: "18%", left: "4%", w: "16%" },
    scarf: { top: "28%", left: "0%", w: "42%" },
    cape: { top: "-4%", left: "-6%", w: "92%" },
    blush: { top: "44%", left: "8%", right: "62%", w: "10%" }
  }
};

function wornList(raw: AccessoryId[]): AccessoryId[] {
  const set = new Set(raw);
  if (set.has("hat")) {
    set.delete("leaf");
    set.delete("bow");
  }
  return Array.from(set);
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
  const fit = FIT[key];
  const [pop, setPop] = useState(false);
  const timer = useRef<number | null>(null);
  const worn = wornList(accessories);
  const pieces = LAYER_ORDER.filter((a) => worn.includes(a));
  const rosy = worn.includes("blush");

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
      const s = fit[a];
      return (
        <img
          key={a}
          src={`/wear/${a}.png?v=3`}
          alt=""
          draggable={false}
          className="pointer-events-none absolute object-contain select-none drop-shadow-sm"
          style={{ top: s.top, left: s.left, width: s.w }}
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
      style={{ width: size, height: size, position: "relative", overflow: "hidden" }}
    >
      <div
        className="pointer-events-none absolute left-[18%] right-[18%] bottom-[4%] h-[10%] rounded-[100%] opacity-25"
        style={{ background: buddy.accent, filter: "blur(6px)" }}
      />
      <img
        src={`/buddies/${key}.png?v=3`}
        alt={buddy.name}
        draggable={false}
        className="relative z-[1] h-full w-full object-contain select-none"
      />
      <div className="absolute inset-0 z-[2]">
        {layer(pieces)}
        {rosy && (
          <>
            <span
              className="absolute rounded-full bg-[#FF9BB3]/70"
              style={{ top: fit.blush.top, left: fit.blush.left, width: fit.blush.w, height: "7%" }}
            />
            <span
              className="absolute rounded-full bg-[#FF9BB3]/70"
              style={{ top: fit.blush.top, right: fit.blush.right, width: fit.blush.w, height: "7%" }}
            />
          </>
        )}
      </div>
    </div>
  );
}
