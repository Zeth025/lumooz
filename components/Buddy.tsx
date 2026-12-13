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

type Slot = { top: string; left: string; w: string; behind?: boolean };
type Blush = { top: string; left: string; right: string; w: string };

/** Head-fitted slots measured from each clay silhouette. */
const FIT: Record<
  BuddyId,
  Record<Exclude<AccessoryId, "blush">, Slot> & { blush: Blush }
> = {
  mallow: {
    hat: { top: "2%", left: "27%", w: "48%" },
    headphones: { top: "11%", left: "16%", w: "68%" },
    glasses: { top: "26%", left: "25%", w: "50%" },
    bow: { top: "0%", left: "36%", w: "28%" },
    leaf: { top: "0%", left: "38%", w: "24%" },
    flower: { top: "15%", left: "64%", w: "16%" },
    star: { top: "13%", left: "17%", w: "14%" },
    scarf: { top: "54%", left: "18%", w: "64%" },
    cape: { top: "50%", left: "6%", w: "88%", behind: true },
    blush: { top: "36%", left: "23%", right: "23%", w: "13%" }
  },
  terra: {
    hat: { top: "-6%", left: "16%", w: "66%" },
    headphones: { top: "-2%", left: "6%", w: "88%" },
    glasses: { top: "16%", left: "22%", w: "54%" },
    bow: { top: "-8%", left: "34%", w: "30%" },
    leaf: { top: "-8%", left: "36%", w: "26%" },
    flower: { top: "8%", left: "68%", w: "16%" },
    star: { top: "6%", left: "12%", w: "14%" },
    scarf: { top: "50%", left: "22%", w: "54%" },
    cape: { top: "46%", left: "8%", w: "84%", behind: true },
    blush: { top: "24%", left: "20%", right: "20%", w: "13%" }
  },
  blueprint: {
    hat: { top: "2%", left: "30%", w: "40%" },
    headphones: { top: "12%", left: "20%", w: "60%" },
    glasses: { top: "28%", left: "28%", w: "44%" },
    bow: { top: "0%", left: "38%", w: "24%" },
    leaf: { top: "0%", left: "40%", w: "20%" },
    flower: { top: "16%", left: "62%", w: "14%" },
    star: { top: "14%", left: "22%", w: "12%" },
    scarf: { top: "56%", left: "24%", w: "52%" },
    cape: { top: "50%", left: "12%", w: "76%", behind: true },
    blush: { top: "40%", left: "26%", right: "26%", w: "11%" }
  },
  clover: {
    hat: { top: "18%", left: "34%", w: "32%" },
    headphones: { top: "20%", left: "18%", w: "64%" },
    glasses: { top: "34%", left: "32%", w: "36%" },
    bow: { top: "14%", left: "38%", w: "24%" },
    leaf: { top: "-2%", left: "26%", w: "22%" },
    flower: { top: "8%", left: "58%", w: "16%" },
    star: { top: "6%", left: "18%", w: "14%" },
    scarf: { top: "58%", left: "24%", w: "52%" },
    cape: { top: "52%", left: "10%", w: "80%", behind: true },
    blush: { top: "42%", left: "26%", right: "26%", w: "11%" }
  },
  sage: {
    hat: { top: "-8%", left: "32%", w: "36%" },
    headphones: { top: "-4%", left: "22%", w: "56%" },
    glasses: { top: "10%", left: "30%", w: "40%" },
    bow: { top: "-10%", left: "38%", w: "24%" },
    leaf: { top: "-10%", left: "40%", w: "20%" },
    flower: { top: "4%", left: "60%", w: "14%" },
    star: { top: "2%", left: "24%", w: "12%" },
    scarf: { top: "34%", left: "28%", w: "44%" },
    cape: { top: "30%", left: "16%", w: "68%", behind: true },
    blush: { top: "18%", left: "30%", right: "30%", w: "10%" }
  },
  sprout: {
    hat: { top: "0%", left: "8%", w: "34%" },
    headphones: { top: "4%", left: "0%", w: "50%" },
    glasses: { top: "16%", left: "8%", w: "30%" },
    bow: { top: "-4%", left: "12%", w: "24%" },
    leaf: { top: "-4%", left: "14%", w: "22%" },
    flower: { top: "8%", left: "30%", w: "14%" },
    star: { top: "6%", left: "2%", w: "12%" },
    scarf: { top: "48%", left: "6%", w: "40%" },
    cape: { top: "40%", left: "2%", w: "70%", behind: true },
    blush: { top: "26%", left: "12%", right: "48%", w: "10%" }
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
  const pieces = worn.filter((a) => a !== "blush") as Exclude<AccessoryId, "blush">[];
  const behind = pieces.filter((a) => fit[a].behind);
  const front = pieces.filter((a) => !fit[a].behind);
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
          src={`/wear/${a}.png?v=1`}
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
