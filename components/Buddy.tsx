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

/** Fitted 1000×1000 layers from Drive zip — stack full-bleed, no CSS offset. */
const LAYER_ORDER: Exclude<AccessoryId, "blush">[] = [
  "cape",
  "scarf",
  "bow",
  "glasses",
  "headphones",
  "hat",
  "leaf",
  "flower",
  "star"
];

const ASSET = 8;

const TAP_MS: Record<BuddyId, number> = {
  terra: 760,
  mallow: 920,
  blueprint: 520,
  sprout: 740,
  clover: 840,
  sage: 980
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
  const [pop, setPop] = useState(false);
  const timer = useRef<number | null>(null);
  const worn = wornList(accessories);
  const pieces = LAYER_ORDER.filter((a) => worn.includes(a));
  const rosy = worn.includes("blush");
  const legendary = worn.includes("cape") || worn.includes("scarf");
  const rare =
    !legendary &&
    (worn.includes("flower") ||
      worn.includes("glasses") ||
      worn.includes("headphones") ||
      worn.includes("star"));

  const onTap = (e: MouseEvent | KeyboardEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    playBuddyChirp(key);
    onSpeak?.();
    setPop(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPop(false), TAP_MS[key]);
  };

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
      className={`${interactive ? "cursor-pointer" : ""} ${className}`}
      style={{ width: size, height: size, position: "relative", overflow: "visible" }}
    >
      {pop && (
        <span className={`buddy-burst buddy-burst-${key}`} aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
      )}
      <div
        className={pop ? `buddy-pop buddy-pop-${key}` : breathing ? "breathe" : "floaty"}
        style={{ width: size, height: size, position: "relative" }}
      >
        <div
          className="pointer-events-none absolute left-[18%] right-[18%] bottom-[4%] h-[10%] rounded-[100%] opacity-25"
          style={{ background: buddy.accent, filter: "blur(6px)" }}
        />
        {(legendary || rare) && (
          <img
            src={legendary ? "/aura/ssj-purple.png?v=2" : "/aura/ssj-gold.png?v=2"}
            alt=""
            draggable={false}
            aria-hidden
            className={`ssj-aura ${legendary ? "legend" : "rare"}`}
          />
        )}
        <img
          src={`/fitted/${key}/_base.png?v=${ASSET}`}
          alt={buddy.name}
          draggable={false}
          className="relative z-[1] h-full w-full object-contain select-none"
        />
        <div className="absolute inset-0 z-[2]">
          {rosy && (
            <img
              src={`/fitted/${key}/blush.png?v=${ASSET}`}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain select-none"
            />
          )}
          {pieces.map((a) => (
            <img
              key={a}
              src={`/fitted/${key}/${a}.png?v=${ASSET}`}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain select-none"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
