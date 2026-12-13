"use client";

import type { AccessoryId, BuddyId, Mood } from "@/lib/buddies";
import { getBuddy } from "@/lib/buddies";

type Props = {
  id: BuddyId | string;
  size?: number;
  mood?: Mood;
  breathing?: boolean;
  accessories?: AccessoryId[];
  className?: string;
};

export default function Buddy({
  id,
  size = 140,
  mood = "calm",
  breathing = false,
  accessories = [],
  className = ""
}: Props) {
  const buddy = getBuddy(id);
  const has = (a: AccessoryId) => accessories.includes(a);
  const eyeY = mood === "sad" ? 0.52 : 0.5;
  const mouth = mood === "happy" ? "smile" : mood === "sad" ? "sad" : "calm";
  const tall = id === "sage" || id === "blueprint";
  const bodyRx = tall ? 38 : 46;
  const bodyRy = tall ? 48 : 42;
  const bodyCy = tall ? 58 : 62;

  return (
    <div
      className={`${breathing ? "breathe" : "floaty"} ${className}`}
      style={{ width: size, height: size, position: "relative" }}
    >
      <svg viewBox="0 0 100 110" width={size} height={size} fill="none">
        <defs>
          <radialGradient id={`g-${buddy.id}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={buddy.highlight} />
            <stop offset="55%" stopColor={buddy.color} />
            <stop offset="100%" stopColor={buddy.accent} />
          </radialGradient>
          <filter id={`s-${buddy.id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor={buddy.accent} floodOpacity="0.28" />
          </filter>
        </defs>

        {id === "sprout" && (
          <>
            <ellipse cx="32" cy="22" rx="10" ry="16" fill="#7BBF6A" transform="rotate(-18 32 22)" />
            <ellipse cx="68" cy="22" rx="10" ry="16" fill="#8FD37C" transform="rotate(18 68 22)" />
          </>
        )}
        {id === "clover" && (
          <>
            <ellipse cx="30" cy="20" rx="9" ry="20" fill={buddy.color} />
            <ellipse cx="70" cy="20" rx="9" ry="20" fill={buddy.color} />
            <ellipse cx="30" cy="12" rx="5" ry="6" fill={buddy.highlight} />
            <ellipse cx="70" cy="12" rx="5" ry="6" fill={buddy.highlight} />
          </>
        )}

        {has("leaf") && (
          <ellipse cx="50" cy="14" rx="11" ry="8" fill="#8FD37C" />
        )}
        {has("hat") && (
          <>
            <ellipse cx="50" cy="28" rx="28" ry="8" fill="#1A1C29" />
            <rect x="32" y="8" width="36" height="22" rx="10" fill="#1A1C29" />
            <rect x="36" y="22" width="28" height="6" rx="3" fill="#FFE58F" />
          </>
        )}

        <ellipse cx="50" cy={bodyCy} rx={bodyRx} ry={bodyRy} fill={`url(#g-${buddy.id})`} filter={`url(#s-${buddy.id})`} />
        <ellipse cx="38" cy={bodyCy - 14} rx="14" ry="8" fill="#fff" opacity="0.35" />

        {id === "terra" && (
          <>
            <ellipse cx="34" cy="100" rx="8" ry="5" fill={buddy.accent} />
            <ellipse cx="66" cy="100" rx="8" ry="5" fill={buddy.accent} />
          </>
        )}

        {mood === "calm" || mood === "happy" ? (
          <>
            <path d={`M34 ${44 + eyeY * 8}c2.5 4 8 4 10.5 0`} stroke="#1A1C29" strokeWidth="3.2" strokeLinecap="round" />
            <path d={`M56 ${44 + eyeY * 8}c2.5 4 8 4 10.5 0`} stroke="#1A1C29" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="38" cy="54" r="3.2" fill="#1A1C29" />
            <circle cx="62" cy="54" r="3.2" fill="#1A1C29" />
          </>
        )}

        {mouth === "smile" && (
          <path d="M40 68c3.5 7 16.5 7 20 0" stroke="#1A1C29" strokeWidth="2.6" strokeLinecap="round" />
        )}
        {mouth === "calm" && (
          <path d="M44 68c2.5 4 9.5 4 12 0" stroke="#1A1C29" strokeWidth="2.4" strokeLinecap="round" />
        )}
        {mouth === "sad" && (
          <path d="M42 72c4-4 12-4 16 0" stroke="#1A1C29" strokeWidth="2.4" strokeLinecap="round" />
        )}

        {has("glasses") && (
          <>
            <circle cx="38" cy="54" r="9" stroke="#1A1C29" strokeWidth="2.2" fill="none" />
            <circle cx="62" cy="54" r="9" stroke="#1A1C29" strokeWidth="2.2" fill="none" />
            <path d="M47 54h6" stroke="#1A1C29" strokeWidth="2" />
          </>
        )}
        {has("scarf") && (
          <>
            <ellipse cx="50" cy="86" rx="28" ry="8" fill="#B4A0FF" />
            <rect x="58" y="86" width="10" height="18" rx="5" fill="#9B84F0" />
          </>
        )}
      </svg>
    </div>
  );
}
