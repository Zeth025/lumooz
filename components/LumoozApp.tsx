"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  CloudLightning,
  CloudRain,
  Coffee,
  Flame,
  Home,
  Leaf,
  Pause,
  Play,
  Settings,
  SkipForward,
  Sparkles,
  Trees,
  User,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  BarChart3,
  Compass,
  Music,
  Moon,
  Sun,
  Trash2,
  Clock
} from "lucide-react";
import Buddy from "@/components/Buddy";
import SceneFX from "@/components/SceneFX";
import { ACCESSORIES, BUDDIES, getBuddy, type AccessoryId, type BuddyId, type Mood } from "@/lib/buddies";
import {
  SESSION_KINDS,
  formatMinutes,
  localISODate,
  weekDays
} from "@/lib/sessions";
import { ambient, playBuddyChirp, setBuddyVoiceGain } from "@/lib/audio";
import { useStore, type Tab } from "@/store/useStore";
import { CUE_KEYS, translate } from "@/lib/i18n";
import { wearTier } from "@/lib/rarity";

function useT() {
  const locale = useStore((s) => s.locale);
  return (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars);
}

function greetKey() {
  const h = new Date().getHours();
  if (h < 12) return "greet.morning";
  if (h < 17) return "greet.afternoon";
  return "greet.evening";
}

function NickName({ name, className = "" }: { name: string; className?: string }) {
  const equipped = useStore((s) => s.equipped);
  const t = useT();
  const tier = wearTier(equipped);
  if (!name) return null;
  if (tier === "none") return <span className={className}>{name}</span>;
  return (
    <span className={`nick-wrap ${tier} ${className}`}>
      <span className="legend-foil" aria-hidden>
        <span />
      </span>
      <i className={`nick-gem ${tier}`} aria-hidden />
      <span className="relative z-[1]">{name}</span>
      <span className="nick-pill relative z-[1]">{t(tier === "legend" ? "shop.legend" : "shop.rare")}</span>
    </span>
  );
}

const QUIET = { lofi: 0, rain: 0, cafe: 0, forest: 0, waves: 0, storm: 0, fire: 0, wind: 0 };

const SOUNDS = [
  { id: "lofi", icon: Music },
  { id: "rain", icon: CloudRain },
  { id: "cafe", icon: Coffee },
  { id: "forest", icon: Trees },
  { id: "waves", icon: Waves },
  { id: "storm", icon: CloudLightning },
  { id: "fire", icon: Flame },
  { id: "wind", icon: Wind }
];

const SOUND_SCENES = [
  { id: "lofi", icon: Music, wash: "from-[#EED9FF] to-[#FFE9B8]", mix: { ...QUIET, lofi: 0.7 } },
  { id: "rain", icon: CloudRain, wash: "from-[#D7E4FF] to-[#C9B8FF]", mix: { ...QUIET, rain: 0.72 } },
  { id: "cafe", icon: Coffee, wash: "from-[#FFD9C2] to-[#F6E8C8]", mix: { ...QUIET, cafe: 0.7 } },
  { id: "forest", icon: Trees, wash: "from-[#D4F0D0] to-[#E8F6C8]", mix: { ...QUIET, forest: 0.75 } },
  { id: "waves", icon: Waves, wash: "from-[#C8E8FF] to-[#D7D4FF]", mix: { ...QUIET, waves: 0.72 } },
  { id: "storm", icon: CloudLightning, wash: "from-[#C9B8FF] to-[#8A7CFF]", mix: { ...QUIET, storm: 0.72 } },
  { id: "fire", icon: Flame, wash: "from-[#FFD0A8] to-[#F6C8A0]", mix: { ...QUIET, fire: 0.7 } },
  { id: "wind", icon: Wind, wash: "from-[#D7E8FF] to-[#E8EEF8]", mix: { ...QUIET, wind: 0.7 } }
];

function moodFor(streak: number, last: string | null): Mood {
  if (!last) return "calm";
  if (last === localISODate() || streak >= 2) return "happy";
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = localISODate(d);
  if (last !== y && last !== localISODate()) return "sad";
  return "calm";
}

function ProgressRing({
  value,
  size,
  children
}: {
  value: number;
  size: number;
  children?: React.ReactNode;
}) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B4A0FF" />
            <stop offset="55%" stopColor="#C9B8FF" />
            <stop offset="100%" stopColor="#FFE58F" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} stroke="#EEE7DC" strokeWidth="8" fill="none" />
        <circle
          cx="50"
          cy="50"
          r={r}
          stroke="url(#ring)"
          strokeWidth="8"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

function Phone({ children }: { children: React.ReactNode }) {
  const night = useStore((s) => s.nightMode);
  const locale = useStore((s) => s.locale);
  const buddyVolume = useStore((s) => s.buddyVolume);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", night ? "night" : "day");
  }, [night]);
  useEffect(() => {
    document.documentElement.lang = locale === "id" ? "id" : "en";
  }, [locale]);
  useEffect(() => {
    setBuddyVoiceGain(buddyVolume);
  }, [buddyVolume]);
  return (
    <div
      data-theme={night ? "night" : "day"}
      className="relative min-h-[100dvh] overflow-hidden"
      style={{ background: "linear-gradient(to bottom, var(--shell-from), var(--shell-via), var(--shell-to))" }}
    >
      <div className="pointer-events-none absolute -left-16 top-10 h-48 w-48 rounded-full bg-card/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 bottom-24 h-56 w-56 rounded-full bg-[#FFE58F]/30 blur-3xl" />
      <div className="mx-auto flex min-h-[100dvh] max-w-[430px] items-center justify-center p-0 sm:p-6">
        <div className="relative h-[100dvh] w-full overflow-hidden bg-cream sm:h-[min(852px,100dvh)] sm:rounded-[42px] sm:shadow-phone">
          {children}
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  className = ""
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-full bg-card/80 text-ink shadow-sm ${className}`}
    >
      {children}
    </button>
  );
}

function Onboarding() {
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const locale = useStore((s) => s.locale);
  const setLocale = useStore((s) => s.setLocale);
  const t = useT();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<BuddyId>("mallow");

  return (
    <div className="screen-pastel flex h-full flex-col px-6 pb-8 pt-14">
      <div className="mb-4 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-btn" : "bg-black/10"}`}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="w"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex flex-1 flex-col"
          >
            <p className="text-xs font-semibold tracking-[0.22em] text-lavender">{t("on.kicker")}</p>
            <div className="mt-3 flex gap-2">
              {(["en", "id"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`h-8 rounded-full px-3 text-xs font-semibold ${
                    locale === code ? "bg-btn text-btnfg" : "bg-card"
                  }`}
                >
                  {t(code === "en" ? "lang.en" : "lang.id")}
                </button>
              ))}
            </div>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.1] text-ink">
              {t("on.h1a")}
              <br />
              {t("on.h1b")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">{t("on.body")}</p>
            <div className="flex flex-1 items-center justify-center">
              <div className="relative">
                <div className="pulse-ring absolute inset-[-18px] rounded-full bg-lilac/40" />
                <div className="pulse-ring absolute inset-[-38px] rounded-full bg-peach/30" style={{ animationDelay: "0.6s" }} />
                <Buddy id="mallow" size={180} mood="happy" breathing />
              </div>
            </div>
            <button
              onClick={() => setStep(1)}
              className="mt-auto h-14 rounded-full bg-btn text-base font-semibold text-btnfg"
            >
              {t("on.begin")}
            </button>
          </motion.div>
        )}
        {step === 1 && (
          <motion.div
            key="n"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex flex-1 flex-col"
          >
            <h2 className="text-[30px] font-semibold leading-tight text-ink">{t("on.call")}</h2>
            <p className="mt-2 text-sm text-muted">{t("on.callSub")}</p>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("on.placeholder")}
              className="mt-8 h-14 rounded-2xl bg-card px-5 text-lg outline-none ring-1 ring-black/5 placeholder:text-muted/70"
            />
            <div className="mt-auto flex gap-3">
              <button onClick={() => setStep(0)} className="h-14 flex-1 rounded-full bg-card font-semibold">
                {t("on.back")}
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={!name.trim()}
                className="h-14 flex-[1.4] rounded-full bg-btn font-semibold text-btnfg disabled:opacity-40"
              >
                {t("on.next")}
              </button>
            </div>
          </motion.div>
        )}
        {step === 2 && (
          <motion.div
            key="a"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex flex-1 flex-col"
          >
            <h2 className="text-[28px] font-semibold leading-tight text-ink">{t("on.pick")}</h2>
            <p className="mt-2 text-sm text-muted">{t("on.pickSub")}</p>
            <div className="mt-4 flex flex-col items-center">
              <p className="speech-bubble mb-2">{t(`buddy.${avatar}.line0`)}</p>
              <Buddy id={avatar} size={140} mood="happy" breathing />
            </div>
            <p className="mt-1 text-center text-lg font-semibold">{getBuddy(avatar).name}</p>
            <p className="text-center text-sm text-muted">{t(`buddy.${avatar}.about`)}</p>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {BUDDIES.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setAvatar(b.id);
                    playBuddyChirp(b.id);
                  }}
                  className={`rounded-3xl bg-card p-2 ring-2 ${avatar === b.id ? "ring-ink" : "ring-transparent"}`}
                >
                  <Buddy id={b.id} size={72} className="mx-auto" interactive={false} />
                  <p className="mt-1 text-center text-[11px] font-semibold">{b.name}</p>
                </button>
              ))}
            </div>
            <div className="mt-auto flex gap-3 pt-4">
              <button onClick={() => setStep(1)} className="h-14 flex-1 rounded-full bg-card font-semibold">
                {t("on.back")}
              </button>
              <button
                onClick={() => completeOnboarding(name, avatar)}
                className="h-14 flex-[1.4] rounded-full bg-btn font-semibold text-btnfg"
              >
                {t("on.meet", { name: getBuddy(avatar).name })}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HomeScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  const t = useT();
  const name = useStore((s) => s.name);
  const avatarId = useStore((s) => s.avatarId);
  const sessions = useStore((s) => s.sessions);
  const streak = useStore((s) => s.currentStreak);
  const last = useStore((s) => s.lastSessionDate);
  const total = useStore((s) => s.totalFocusMinutes);
  const equipped = useStore((s) => s.equipped);
  const prepareTimer = useStore((s) => s.prepareTimer);
  const nightMode = useStore((s) => s.nightMode);
  const toggleNightMode = useStore((s) => s.toggleNightMode);
  const points = useStore((s) => s.focusPoints);

  const today = localISODate();
  const todayMinutes = sessions.filter((s) => s.date === today).reduce((a, s) => a + s.durationMinutes, 0);
  const todayCount = sessions.filter((s) => s.date === today).length;
  const goal = 120;
  const pct = Math.min(1, todayMinutes / goal);
  const mood = moodFor(streak, last);

  const featured = SESSION_KINDS[0];

  return (
    <div className="phone-scroll h-full overflow-y-auto pb-28">
      <div className="relative overflow-hidden px-5 pb-6 pt-12">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#FFE58F]/50 blur-2xl" />
        <div className="absolute left-10 top-24 h-28 w-28 rounded-full bg-lilac/40 blur-2xl" />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-sm text-muted">{t(greetKey())}</p>
            <h1 className="text-[28px] font-semibold leading-tight text-ink">
              {t("home.well")}
              {name ? (
                <>
                  , <NickName name={name.split(" ")[0]} />
                </>
              ) : null}
            </h1>
            <p className="mt-1 text-sm text-muted">{t("home.sub")}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="pts-chip rounded-full bg-butter px-3 py-2 text-xs font-semibold">{points} pts</div>
            <IconBtn onClick={toggleNightMode} className={nightMode ? "bg-btn text-btnfg" : ""}>
              {nightMode ? <Sun size={18} /> : <Moon size={18} />}
            </IconBtn>
            <IconBtn onClick={onOpenSettings}>
              <Settings size={18} />
            </IconBtn>
          </div>
        </div>

        <div className="relative mt-5 rounded-[32px] bg-card/80 p-5 shadow-card backdrop-blur">
          <div className="flex items-center gap-4">
            <ProgressRing value={pct} size={150}>
              <Buddy id={avatarId} size={96} mood={mood} breathing accessories={equipped} />
            </ProgressRing>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("home.balance")}</p>
              <p className="text-4xl font-semibold text-ink">{Math.round(pct * 100)}%</p>
              <p className="mt-1 text-sm text-muted">{t("home.presence")}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {t(todayCount === 1 ? "home.kindDay" : "home.kindDays", { min: todayMinutes, n: todayCount })}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          {[
            { k: t("home.mind"), v: streak > 0 ? t("home.calmer") : t("home.soft"), icon: Sparkles },
            { k: t("home.move"), v: `${Math.min(todayCount, 3)} / 3`, icon: Wind },
            { k: t("home.focus"), v: formatMinutes(todayMinutes || total), icon: Leaf },
            { k: t("home.mood"), v: mood === "happy" ? t("home.brighter") : mood === "sad" ? t("home.gentle") : t("home.steady"), icon: User }
          ].map((s) => (
            <div key={s.k} className="rounded-2xl bg-card/80 px-2 py-3 text-center">
              <s.icon size={16} className="mx-auto mb-1 text-lavender" />
              <p className="text-[10px] uppercase tracking-wide text-muted">{s.k}</p>
              <p className="text-[11px] font-semibold">{s.v}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5">
        <div className={`on-pastel relative overflow-visible rounded-[28px] bg-gradient-to-br ${featured.accent} p-5`}>
          <p className="on-pastel-sub text-[11px] font-semibold uppercase tracking-[0.16em]">{t("home.breath")}</p>
          <h3 className="mt-1 text-xl font-semibold leading-snug">{t(`sk.${featured.id}.c`)}</h3>
          <p className="on-pastel-sub mt-1 text-sm">{t("home.guided")}</p>
          <button
            onClick={() =>
              prepareTimer({
                minutes: featured.minutes,
                kind: featured.id,
                title: featured.title,
                cue: featured.cue
              })
            }
            className="mt-4 inline-flex h-11 items-center rounded-full bg-btn px-5 text-sm font-semibold text-btnfg"
          >
            {t("home.start")}
          </button>
          <div className="pointer-events-none absolute -bottom-4 -right-3 opacity-90">
            <Buddy id={avatarId} size={110} mood="calm" accessories={equipped} />
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <h3 className="text-lg font-semibold">{t("home.today")}</h3>
          <span className="text-sm text-muted">{t("home.seeAll")}</span>
        </div>
        <div className="mt-3 space-y-2">
          {[
            { t: "08:00", title: t("home.row1t"), sub: t("home.row1s"), kind: SESSION_KINDS[0] },
            { t: "12:30", title: t("home.row2t"), sub: t("home.row2s"), kind: SESSION_KINDS[4] },
            { t: "17:00", title: t("home.row3t"), sub: t("home.row3s"), kind: SESSION_KINDS[5] },
            { t: "21:00", title: t("home.row4t"), sub: t("home.row4s"), kind: SESSION_KINDS[1] }
          ].map((row, i) => (
            <button
              key={row.t}
              onClick={() =>
                prepareTimer({
                  minutes: row.kind.minutes,
                  kind: row.kind.id,
                  title: row.title,
                  cue: row.kind.cue
                })
              }
              className="flex w-full items-center gap-3 rounded-2xl bg-card px-3 py-3 text-left"
            >
              <span className="w-12 text-xs text-muted">{row.t}</span>
              <span className={`h-2.5 w-2.5 rounded-full ${i === 0 ? "bg-butter" : "bg-[#E6E0D6]"}`} />
              <div className="flex-1">
                <p className="text-sm font-semibold">{row.title}</p>
                <p className="text-xs text-muted">{row.sub}</p>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ExploreScreen() {
  const t = useT();
  const prepareTimer = useStore((s) => s.prepareTimer);
  const avatarId = useStore((s) => s.avatarId);
  return (
    <div className="phone-scroll h-full overflow-y-auto px-5 pb-28 pt-12">
      <p className="text-xs font-semibold tracking-[0.2em] text-lavender">{t("explore.kicker")}</p>
      <h1 className="mt-1 text-[28px] font-semibold">{t("explore.h1")}</h1>
      <p className="mt-1 text-sm text-muted">{t("explore.sub")}</p>
      <div className="mt-5 space-y-3">
        {SESSION_KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() =>
              prepareTimer({ minutes: k.minutes, kind: k.id, title: t(`sk.${k.id}.t`), cue: t(`sk.${k.id}.u`) })
            }
            className={`on-pastel w-full overflow-visible rounded-[28px] bg-gradient-to-br ${k.accent} p-5 text-left`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="rounded-full bg-card/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink">
                  {t("explore.min", { tag: t(`sk.${k.id}.g`), n: k.minutes })}
                </span>
                <h3 className="mt-2 text-lg font-semibold">{t(`sk.${k.id}.t`)}</h3>
                <p className="on-pastel-sub mt-1 text-sm">{t(`sk.${k.id}.c`)}</p>
              </div>
              <Buddy id={avatarId} size={64} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function InsightsScreen() {
  const t = useT();
  const locale = useStore((s) => s.locale);
  const sessions = useStore((s) => s.sessions);
  const days = weekDays();
  const byDay = days.map((d) => {
    const mins = sessions.filter((s) => s.date === d.key).reduce((a, s) => a + s.durationMinutes, 0);
    return { ...d, mins };
  });
  const max = Math.max(30, ...byDay.map((d) => d.mins));
  const weekMins = byDay.reduce((a, d) => a + d.mins, 0);
  const weekSessions = sessions.filter((s) => days.some((d) => d.key === s.date)).length;
  const helped = Object.entries(
    sessions.reduce<Record<string, number>>((acc, s) => {
      acc[s.kind] = (acc[s.kind] || 0) + 1;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const barColor = (mins: number) => {
    if (mins <= 0) return "#EEE8DE";
    if (mins < 20) return "#B4A0FF";
    if (mins < 40) return "#FFE58F";
    return "#A8E6CF";
  };

  return (
    <div className="phone-scroll h-full overflow-y-auto px-5 pb-28 pt-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-semibold">{t("insights.h1")}</h1>
          <p className="text-sm text-muted">{t("insights.sub")}</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-card px-2 py-1 text-xs text-muted">
          <ChevronLeft size={14} />
          {days[0].date.toLocaleDateString(locale === "id" ? "id-ID" : "en-US", { month: "short", day: "numeric" })}–
          {days[6].date.toLocaleDateString(locale === "id" ? "id-ID" : "en-US", { day: "numeric" })}
          <ChevronRight size={14} />
        </div>
      </div>

      <div className="mt-5 rounded-[28px] bg-card p-4 shadow-card">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">{t("insights.energy")}</p>
          <div className="flex gap-2 text-[10px] text-muted">
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-lavender" /> {t("insights.low")}
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-butter" /> {t("insights.okay")}
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-mint" /> {t("insights.full")}
            </span>
          </div>
        </div>
        <p className="text-xs text-muted">{t("insights.ratings")}</p>
        <div className="mt-4 flex h-36 items-end justify-between gap-2">
          {byDay.map((d) => (
            <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-28 w-full items-end justify-center">
                <div
                  className="w-6 rounded-md"
                  style={{
                    height: `${Math.max(8, (d.mins / max) * 100)}%`,
                    background: barColor(d.mins)
                  }}
                />
              </div>
              <span className="text-[10px] text-muted">{t(`wd.${d.label}`)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-[24px] bg-card p-4">
          <p className="text-3xl font-semibold">{weekSessions}</p>
          <p className="text-xs text-muted">{t("insights.sessions")}</p>
        </div>
        <div className="rounded-[24px] bg-card p-4">
          <p className="text-3xl font-semibold">{weekMins} min</p>
          <p className="text-xs text-muted">{t("insights.time")}</p>
        </div>
      </div>

      <h3 className="mt-6 text-lg font-semibold">{t("insights.helped")}</h3>
      <div className="mt-3 space-y-2">
        {helped.length === 0 && (
          <div className="rounded-[24px] bg-card p-4 text-sm text-muted">
            {t("insights.empty")}
          </div>
        )}
        {helped.map(([kind, n]) => {
          const meta = SESSION_KINDS.find((k) => k.id === kind);
          return (
            <div key={kind} className="flex items-center gap-3 rounded-[24px] bg-card p-3">
              <div className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${meta?.accent || "from-sand to-lilac"}`}>
                <Leaf size={18} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{meta ? t(`sk.${meta.id}.t`) : kind}</p>
                <p className="text-xs text-muted">
                  {t(n === 1 ? "insights.nSession" : "insights.nSessions", { n })}
                </p>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </div>
          );
        })}
        <div className="on-pastel relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#FFF1C9] to-[#F3E7FF] p-4">
          <p className="pr-16 text-sm font-medium">{t("insights.small")}</p>
          <div className="absolute -bottom-2 right-2">
            <Buddy id="sage" size={72} mood="happy" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileScreen() {
  const t = useT();
  const name = useStore((s) => s.name);
  const avatarId = useStore((s) => s.avatarId);
  const total = useStore((s) => s.totalFocusMinutes);
  const streak = useStore((s) => s.currentStreak);
  const points = useStore((s) => s.focusPoints);
  const last = useStore((s) => s.lastSessionDate);
  const owned = useStore((s) => s.owned);
  const equipped = useStore((s) => s.equipped);
  const updateAvatar = useStore((s) => s.updateAvatar);
  const buyAccessory = useStore((s) => s.buyAccessory);
  const toggleEquip = useStore((s) => s.toggleEquip);
  const unequipAll = useStore((s) => s.unequipAll);
  const resetData = useStore((s) => s.resetData);
  const setName = useStore((s) => s.setName);
  const mood = moodFor(streak, last);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [shopTone, setShopTone] = useState<"all" | "cozy" | "glow" | "playful">("all");
  const shopItems = ACCESSORIES.filter((a) => shopTone === "all" || a.tone === shopTone);
  const pal = getBuddy(avatarId);
  const [lineI, setLineI] = useState(0);
  const line = t(`buddy.${pal.id}.line${lineI % 3}`);

  return (
    <div className="phone-scroll h-full overflow-y-auto px-5 pb-28 pt-12">
      <h1 className="text-[28px] font-semibold">{t("profile.h1")}</h1>
      <p className="text-sm text-muted">{t("profile.sub")}</p>

      <div className="profile-hero mt-5 rounded-[32px] px-5 pb-5 pt-3 text-center shadow-card">
        <div className="mb-1 min-h-[44px]">
          <motion.p
            key={`${avatarId}-${lineI}`}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="speech-bubble"
          >
            {line}
          </motion.p>
        </div>
        <Buddy
          id={avatarId}
          size={188}
          mood={mood}
          breathing
          accessories={equipped}
          className="mx-auto"
          onSpeak={() => setLineI((n) => n + 1)}
        />
        <p className="mt-1 text-xl font-semibold">
          <NickName name={name} />
        </p>
        <p className="text-sm text-muted">{t("profile.with", { name: pal.name, role: t(`buddy.${pal.id}.role`) })}</p>
        <p className="mx-auto mt-2 max-w-[280px] text-[12px] leading-relaxed text-ink/65">{t(`buddy.${pal.id}.about`)}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-card py-3">
            <p className="text-lg font-semibold">{streak}</p>
            <p className="text-[10px] text-muted">{t("profile.streak")}</p>
          </div>
          <div className="rounded-2xl bg-card py-3">
            <p className="text-lg font-semibold">{formatMinutes(total)}</p>
            <p className="text-[10px] text-muted">{t("profile.total")}</p>
          </div>
          <div className="rounded-2xl bg-card py-3">
            <p className="text-lg font-semibold">{points}</p>
            <p className="text-[10px] text-muted">{t("profile.pts")}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setPicking((v) => !v)} className="h-10 flex-1 rounded-full bg-btn text-sm font-semibold text-btnfg">
            {t("profile.change")}
          </button>
          <button
            onClick={() => {
              setDraft(name);
              setEditing(true);
            }}
            className="h-10 flex-1 rounded-full bg-card text-sm font-semibold"
          >
            {t("profile.edit")}
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-3 rounded-[24px] bg-card p-4">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-11 w-full rounded-xl bg-mist px-3 outline-none"
          />
          <button
            onClick={() => {
              if (draft.trim()) setName(draft.trim());
              setEditing(false);
            }}
            className="mt-2 h-10 w-full rounded-full bg-btn text-sm font-semibold text-btnfg"
          >
            {t("profile.save")}
          </button>
        </div>
      )}

      {picking && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {BUDDIES.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                updateAvatar(b.id);
                playBuddyChirp(b.id);
                setPicking(false);
              }}
              className={`rounded-3xl bg-card p-2 ring-2 ${avatarId === b.id ? "ring-ink" : "ring-transparent"}`}
            >
              <Buddy id={b.id} size={70} className="mx-auto" interactive={false} />
              <p className="text-center text-[11px] font-semibold">{b.name}</p>
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{t("profile.atelier")}</h3>
          <p className="text-xs text-muted">{t("profile.atelierSub")}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="pts-chip rounded-full bg-butter px-3 py-1 text-xs font-semibold">{points} pts</div>
          {equipped.length > 0 && (
            <button
              type="button"
              onClick={unequipAll}
              className="rounded-full bg-card px-3 py-1 text-[11px] font-semibold text-ink ring-1 ring-ink/10"
            >
              {t("profile.unwear")}
            </button>
          )}
        </div>
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
        {(["all", "cozy", "glow", "playful"] as const).map((tone) => (
          <button
            key={tone}
            onClick={() => setShopTone(tone)}
            className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold capitalize ${shopTone === tone ? "bg-btn text-btnfg" : "bg-card"}`}
          >
            {t(`profile.${tone}`)}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {shopItems.map((a) => {
          const have = owned.includes(a.id);
          const on = equipped.includes(a.id);
          const legend = a.rarity === "Legend";
          const rare = a.rarity === "Rare";
          return (
            <div
              key={a.id}
              className={`overflow-hidden rounded-[28px] bg-gradient-to-br ${a.wash} p-3.5 shadow-card ring-2 ${
                a.id === "cape" ? "text-white" : "on-pastel"
              } ${legend ? "legend-card ring-[#E8C87A]/80" : on ? "ring-ink" : "ring-transparent"}`}
            >
              {legend && (
                <>
                  <div className="legend-foil" aria-hidden>
                    <span />
                  </div>
                  <i className="legend-spark" style={{ top: "14%", left: "10%", animationDelay: "0s" }} />
                  <i className="legend-spark" style={{ top: "22%", right: "12%", animationDelay: "0.7s" }} />
                  <i className="legend-spark" style={{ bottom: "28%", left: "16%", animationDelay: "1.3s" }} />
                  <i className="legend-spark" style={{ bottom: "18%", right: "14%", animationDelay: "1.9s" }} />
                </>
              )}
              <div className="relative flex items-start justify-between">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    legend ? "legend-badge" : rare ? "rare-badge" : "bg-card/80"
                  }`}
                >
                  {t(`shop.${a.rarity.toLowerCase()}`)}
                </span>
                <span className={`text-[10px] font-semibold ${a.id === "cape" ? "text-white/75" : "on-pastel-sub"}`}>{a.cost} pts</span>
              </div>
              <div className="relative mx-auto mt-2 grid h-32 place-items-center">
                <img
                  src={`/shop/${a.id}.png?v=2`}
                  alt={t(`acc.${a.id}`)}
                  className={`h-32 w-32 object-contain ${
                    legend
                      ? "drop-shadow-[0_10px_22px_rgba(232,200,122,0.45)]"
                      : "drop-shadow-[0_12px_18px_rgba(40,20,60,0.18)]"
                  }`}
                />
              </div>
              <p className="mt-1 text-center text-sm font-semibold">{t(`acc.${a.id}`)}</p>
              <p className={`mb-2 text-center text-[10px] leading-snug ${a.id === "cape" ? "text-white/70" : "on-pastel-sub"}`}>{t(`acc.${a.id}Hint`)}</p>
              {have ? (
                <button
                  onClick={() => toggleEquip(a.id)}
                  className={`h-9 w-full rounded-full text-xs font-semibold ${on ? "bg-btn text-btnfg" : "bg-card text-ink"}`}
                >
                  {on ? t("profile.wearing") : t("profile.wear")}
                </button>
              ) : (
                <button
                  onClick={() => buyAccessory(a.id)}
                  disabled={points < a.cost}
                  className="h-9 w-full rounded-full bg-btn text-xs font-semibold text-btnfg disabled:opacity-40"
                >
                  {t("profile.get")}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={() => {
          if (confirm(t("profile.resetAsk"))) resetData();
        }}
        className="mt-6 w-full text-center text-xs text-muted underline"
      >
        {t("profile.reset")}
      </button>
    </div>
  );
}

function TimerScreen() {
  const t = useT();
  const locale = useStore((s) => s.locale);
  const timer = useStore((s) => s.timer);
  const setTab = useStore((s) => s.setTab);
  const completeSession = useStore((s) => s.completeSession);
  const avatarId = useStore((s) => s.avatarId);
  const equipped = useStore((s) => s.equipped);
  const nightMode = useStore((s) => s.nightMode);
  const totalSeconds = timer.minutes * 60;
  const [left, setLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cue, setCue] = useState(timer.cue);
  const [mixer, setMixer] = useState(false);
  const [scene, setScene] = useState("lofi");
  const [vols, setVols] = useState<Record<string, number>>({ ...QUIET, lofi: 0.7 });
  const startedAt = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    setLeft(timer.minutes * 60);
    setRunning(false);
    setCue(translate(locale, `sk.${timer.kind}.u`));
    elapsedRef.current = 0;
    startedAt.current = null;
    ambient.pause();
  }, [timer, locale]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    const cueId = window.setInterval(() => {
      setCue(translate(locale, CUE_KEYS[Math.floor(Math.random() * CUE_KEYS.length)]));
    }, 20000);
    return () => {
      window.clearInterval(id);
      window.clearInterval(cueId);
    };
  }, [running, locale]);

  useEffect(() => {
    if (left !== 0 || !startedAt.current) return;
    const mins = Math.max(1, timer.minutes);
    const used = Object.entries(vols)
      .filter(([, v]) => v > 0.05)
      .map(([k]) => k);
    ambient.stopAll();
    completeSession(mins, used);
  }, [left]); // eslint-disable-line

  useEffect(() => {
    ambient.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    return () => {
      ambient.stopAll();
    };
  }, []);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const progress = 1 - left / totalSeconds;

  const applyVol = (id: string, v: number) => {
    setVols((s) => ({ ...s, [id]: v }));
    ambient.setVolume(id, v);
  };

  const pickScene = (id: string) => {
    const found = SOUND_SCENES.find((x) => x.id === id);
    if (!found) return;
    setScene(id);
    setVols({ ...found.mix });
    ambient.setMix(found.mix);
  };

  const toggleSound = (id: string) => {
    applyVol(id, (vols[id] ?? 0) > 0.05 ? 0 : 0.5);
  };

  const toggleRun = async () => {
    if (running) {
      ambient.pause();
      setRunning(false);
      return;
    }
    Object.entries(vols).forEach(([id, v]) => ambient.setVolume(id, v));
    if (!startedAt.current) startedAt.current = Date.now();
    await ambient.start();
    setRunning(true);
  };

  const endEarly = () => {
    const elapsed = startedAt.current ? Math.round((Date.now() - startedAt.current) / 60000) : 0;
    ambient.stopAll();
    if (elapsed >= 1) {
      const used = Object.entries(vols)
        .filter(([, v]) => v > 0.05)
        .map(([k]) => k);
      completeSession(elapsed, used);
    } else {
      setTab("home");
    }
  };

  return (
    <div className={`relative h-full overflow-hidden bg-gradient-to-b ${nightMode ? "from-[#24183A] via-[#2A2050] to-[#161226]" : "from-[#F8E7D6] via-[#F6E3FF] to-[#E8EEFF]"}`}>
      <SceneFX running={running} muted={muted} vols={vols} />
      <div className="relative z-[9] flex h-full flex-col overflow-y-auto phone-scroll">
      <div className="flex items-center justify-between px-5 pt-12">
        <IconBtn onClick={() => { ambient.stopAll(); setTab("home"); }}>
          <ChevronLeft size={18} />
        </IconBtn>
        <div className="text-center">
          <p className="text-sm font-semibold">{t("timer.focus")}</p>
        </div>
        <IconBtn onClick={() => setMuted((m) => !m)}>
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </IconBtn>
      </div>
      <div className="mt-3 flex justify-center">
        <span className="rounded-full bg-card/70 px-3 py-1 text-xs font-medium text-ink/70">
          {t(`sk.${timer.kind}.t`) === `sk.${timer.kind}.t` ? timer.title : t(`sk.${timer.kind}.t`)}
        </span>
      </div>

      <div className="relative mx-auto mt-6 grid place-items-center" style={{ width: 260, height: 260 }}>
        <div className="pulse-ring absolute h-[240px] w-[240px] rounded-full border-[18px] border-white/50" />
        <div className="pulse-ring absolute h-[200px] w-[200px] rounded-full border-[14px] border-[#F6D7B8]/70" style={{ animationDelay: "0.7s" }} />
        <Buddy
          id={avatarId}
          size={168}
          mood="calm"
          breathing={running}
          accessories={equipped}
          onSpeak={() => {
            setCue(t(`buddy.${avatarId}.line${Math.floor(Math.random() * 3)}`));
          }}
        />
      </div>

      <div className="mt-2 text-center">
        <p className="text-lg font-medium">{cue}</p>
        <p className="mt-1 font-semibold tabular-nums tracking-tight text-ink" style={{ fontSize: 64, lineHeight: 1 }}>
          {mm}:{ss}
        </p>
        <p className="text-sm text-muted">{t("timer.remaining")}</p>
      </div>

      <div className="mx-5 mt-4 rounded-[24px] bg-card/80 p-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-mist">
            <Wind size={18} />
          </div>
          <div>
            <p className="font-semibold">{t("cue.2")}</p>
            <p className="text-sm text-muted">{t("cue.3")}</p>
          </div>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-sand">
          <div className="h-full bg-btn transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-3 px-5">
        <button
          onClick={toggleRun}
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-btn font-semibold text-btnfg"
        >
          {running ? <Pause size={18} /> : <Play size={18} />}
          {running ? t("timer.pause") : startedAt.current ? t("timer.resume") : t("timer.begin")}
        </button>
        <button onClick={endEarly} className="h-14 flex-1 rounded-full bg-card font-semibold ring-1 ring-black/5">
          {t("timer.endSession")}
        </button>
      </div>

      <div className="mx-5 mt-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("timer.choose")}</p>
        <div className="grid grid-cols-3 gap-2">
          {SOUND_SCENES.map((sc) => {
            const active = scene === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => pickScene(sc.id)}
                className={`on-pastel rounded-[22px] bg-gradient-to-br ${sc.wash} p-2.5 text-left ring-2 ${active ? "ring-ink" : "ring-transparent"}`}
              >
                <sc.icon size={16} />
                <p className="mt-1 text-[11px] font-semibold leading-tight">{t(`scene.${sc.id}`)}</p>
                <p className="on-pastel-sub text-[9px] leading-snug">{t(`scene.${sc.id}H`)}</p>
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => setMixer((v) => !v)}
        className="mt-3 text-center text-sm font-medium text-ink/70"
      >
        {mixer ? t("timer.hideFine") : t("timer.fine")}
      </button>

      <AnimatePresence>
        {mixer && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            className="mx-5 mb-6 mt-3 rounded-[24px] bg-card/90 p-4"
          >
            <p className="mb-3 text-xs text-muted">
              {running ? t("timer.blend") : t("timer.press")}
            </p>
            {SOUNDS.map((s) => {
              const on = (vols[s.id] ?? 0) > 0.05;
              return (
                <div key={s.id} className="mb-3 flex items-center gap-3 last:mb-0">
                  <button
                    type="button"
                    onClick={() => toggleSound(s.id)}
                    className={`grid h-9 w-9 place-items-center rounded-full ${on ? "bg-btn text-btnfg" : "bg-mist text-ink/70"}`}
                    aria-label={t(`sound.${s.id}`)}
                  >
                    <s.icon size={16} />
                  </button>
                  <span className="w-14 text-sm">{t(`sound.${s.id}`)}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={vols[s.id] ?? 0}
                    onChange={(e) => applyVol(s.id, Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="w-8 text-right text-xs text-muted">{Math.round((vols[s.id] ?? 0) * 100)}</span>
                </div>
              );
            })}
            <button
              onClick={() => {
                setLeft(0);
              }}
              className="mt-1 flex w-full items-center justify-center gap-1 text-xs text-muted"
            >
              <SkipForward size={12} /> {t("timer.skip")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

function ReminderEngine() {
  const remindersOn = useStore((s) => s.reminders);
  const quiet = useStore((s) => s.quietHours);
  const items = useStore((s) => s.activityReminders);
  const locale = useStore((s) => s.locale);
  const lastKey = useRef("");

  useEffect(() => {
    const tick = () => {
      if (!remindersOn) return;
      const now = new Date();
      const h = now.getHours();
      if (quiet && (h >= 22 || h < 7)) return;
      const time = `${String(h).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const day = now.getDay();
      const stamp = `${localISODate()}-${time}`;
      if (lastKey.current === stamp) return;
      const due = items.filter(
        (r) => r.enabled && r.time === time && (r.days.length === 0 || r.days.includes(day))
      );
      if (!due.length) return;
      lastKey.current = stamp;
      const title = translate(locale, "rem.notifyTitle");
      due.forEach((r) => {
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          try {
            new Notification(title, { body: r.title });
          } catch {
            /* ignore */
          }
        }
      });
    };
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, [remindersOn, quiet, items, locale]);

  return null;
}

function ReminderSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const items = useStore((s) => s.activityReminders);
  const addReminder = useStore((s) => s.addReminder);
  const toggleReminderItem = useStore((s) => s.toggleReminderItem);
  const removeReminder = useStore((s) => s.removeReminder);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("09:00");
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [perm, setPerm] = useState(
    typeof Notification === "undefined" ? "denied" : Notification.permission
  );

  if (!open) return null;

  const toggleDay = (d: number) => {
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));
  };

  const save = async () => {
    const name = title.trim();
    if (!name) return;
    addReminder({ title: name, time, days: days.length ? days : [0, 1, 2, 3, 4, 5, 6] });
    setTitle("");
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      const next = await Notification.requestPermission();
      setPerm(next);
    }
  };

  const askPerm = async () => {
    if (typeof Notification === "undefined") return;
    const next = await Notification.requestPermission();
    setPerm(next);
  };

  return (
    <div className="absolute inset-0 z-40 bg-black/20 p-4 pt-12" onClick={onClose}>
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88%] overflow-y-auto rounded-[28px] bg-card p-5 shadow-card"
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold">{t("rem.h1")}</p>
            <p className="text-xs text-muted">{t("rem.sub")}</p>
          </div>
          <Clock size={18} />
        </div>
        {perm !== "granted" && typeof Notification !== "undefined" && (
          <button
            type="button"
            onClick={askPerm}
            className="mb-3 w-full rounded-2xl bg-mist px-3 py-2 text-left text-xs text-muted"
          >
            {t("rem.perm")}
          </button>
        )}
        {items.length === 0 && <p className="mb-3 text-sm text-muted">{t("rem.empty")}</p>}
        <div className="space-y-2">
          {items.map((r) => (
            <div key={r.id} className="flex items-center gap-2 rounded-2xl bg-mist px-3 py-2">
              <button
                type="button"
                onClick={() => toggleReminderItem(r.id)}
                className={`h-7 w-12 rounded-full p-0.5 ${r.enabled ? "bg-butter" : "bg-[#E6E0D6]"}`}
              >
                <span className={`block h-6 w-6 rounded-full bg-card shadow ${r.enabled ? "ml-5" : ""}`} />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.title}</p>
                <p className="text-[11px] text-muted">
                  {r.time} ·{" "}
                  {r.days.length === 7 || r.days.length === 0
                    ? t("rem.every")
                    : r.days.map((d) => t(`rem.day${d}`)).join(" ")}
                </p>
              </div>
              <button type="button" onClick={() => removeReminder(r.id)} className="grid h-8 w-8 place-items-center text-muted">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm font-semibold">{t("rem.add")}</p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("rem.titlePh")}
          className="mt-2 h-11 w-full rounded-xl bg-mist px-3 text-sm outline-none"
        />
        <div className="mt-2 flex items-center gap-3">
          <label className="text-xs text-muted">{t("rem.time")}</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="h-10 flex-1 rounded-xl bg-mist px-3 text-sm outline-none"
          />
        </div>
        <p className="mt-3 text-xs text-muted">{t("rem.days")}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {[0, 1, 2, 3, 4, 5, 6].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => toggleDay(d)}
              className={`h-8 rounded-full px-2.5 text-[11px] font-semibold ${
                days.includes(d) ? "bg-btn text-btnfg" : "bg-mist"
              }`}
            >
              {t(`rem.day${d}`)}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!title.trim()}
          className="mt-4 h-11 w-full rounded-full bg-btn text-sm font-semibold text-btnfg disabled:opacity-40"
        >
          {t("rem.save")}
        </button>
      </motion.div>
    </div>
  );
}

function SettingsSheet({
  open,
  onClose,
  onOpenReminders
}: {
  open: boolean;
  onClose: () => void;
  onOpenReminders: () => void;
}) {
  const t = useT();
  const locale = useStore((s) => s.locale);
  const setLocale = useStore((s) => s.setLocale);
  const reminders = useStore((s) => s.reminders);
  const quietHours = useStore((s) => s.quietHours);
  const nightMode = useStore((s) => s.nightMode);
  const toggleReminders = useStore((s) => s.toggleReminders);
  const toggleQuietHours = useStore((s) => s.toggleQuietHours);
  const toggleNightMode = useStore((s) => s.toggleNightMode);
  const reminderCount = useStore((s) => s.activityReminders.length);
  const buddyVolume = useStore((s) => s.buddyVolume);
  const setBuddyVolume = useStore((s) => s.setBuddyVolume);
  const avatarId = useStore((s) => s.avatarId);
  const voicePreviewAt = useRef(0);

  if (!open) return null;
  return (
    <div className="absolute inset-0 z-30 bg-black/20 p-4 pt-16" onClick={onClose}>
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-[28px] bg-card p-5 shadow-card"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold">{t("settings.h1")}</p>
            <p className="text-xs text-muted">{t("settings.sub")}</p>
          </div>
          <Settings size={18} />
        </div>
        <div className="flex items-center gap-3 border-t border-sand py-3">
          <Sparkles size={18} className="text-muted" />
          <div className="flex-1">
            <p className="text-sm font-semibold">{t("lang.label")}</p>
            <p className="text-xs text-muted">{t("lang.sub")}</p>
            <div className="mt-2 flex gap-2">
              {(["en", "id"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`h-8 rounded-full px-3 text-xs font-semibold ${
                    locale === code ? "bg-btn text-btnfg" : "bg-mist"
                  }`}
                >
                  {t(code === "en" ? "lang.en" : "lang.id")}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-sand py-3">
          <Bell size={18} className="text-muted" />
          <button type="button" onClick={onOpenReminders} className="flex-1 text-left">
            <p className="text-sm font-semibold">{t("settings.reminders")}</p>
            <p className="text-xs text-muted">
              {t("settings.remindersSub")}
              {reminderCount ? ` · ${reminderCount}` : ""}
            </p>
          </button>
          <button
            onClick={toggleReminders}
            className={`h-7 w-12 rounded-full p-0.5 ${reminders ? "bg-butter" : "bg-[#E6E0D6]"}`}
          >
            <span className={`block h-6 w-6 rounded-full bg-card shadow ${reminders ? "ml-5" : ""}`} />
          </button>
        </div>
        <div className="flex items-center gap-3 border-t border-sand py-3">
          <Volume2 size={18} className="text-muted" />
          <div className="flex-1">
            <p className="text-sm font-semibold">{t("settings.voice")}</p>
            <p className="text-xs text-muted">{t("settings.voiceSub")}</p>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(buddyVolume * 100)}
              aria-label={t("settings.voice")}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                setBuddyVolume(v);
                setBuddyVoiceGain(v);
                const now = Date.now();
                if (now - voicePreviewAt.current > 180) {
                  voicePreviewAt.current = now;
                  playBuddyChirp(avatarId);
                }
              }}
              className="mt-2 w-full"
            />
          </div>
        </div>
        {[
          {
            title: t("settings.quiet"),
            sub: t("settings.quietSub"),
            on: quietHours,
            toggle: toggleQuietHours,
            icon: CloudRain
          },
          {
            title: t("settings.night"),
            sub: nightMode ? t("settings.nightOn") : t("settings.nightOff"),
            on: nightMode,
            toggle: toggleNightMode,
            icon: nightMode ? Sun : Moon
          }
        ].map((row) => (
          <div key={row.title} className="flex items-center gap-3 border-t border-sand py-3">
            <row.icon size={18} className="text-muted" />
            <div className="flex-1">
              <p className="text-sm font-semibold">{row.title}</p>
              <p className="text-xs text-muted">{row.sub}</p>
            </div>
            <button
              onClick={row.toggle}
              className={`h-7 w-12 rounded-full p-0.5 ${row.on ? "bg-butter" : "bg-[#E6E0D6]"}`}
            >
              <span className={`block h-6 w-6 rounded-full bg-card shadow ${row.on ? "ml-5" : ""}`} />
            </button>
          </div>
        ))}
        <div className="flex items-center gap-3 border-t border-sand py-3">
          <Leaf size={18} className="text-muted" />
          <div className="flex-1">
            <p className="text-sm font-semibold">{t("settings.areas")}</p>
            <p className="text-xs text-muted">{t("settings.areasSub")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-sand py-3">
          <Sparkles size={18} className="text-muted" />
          <div className="flex-1">
            <p className="text-sm font-semibold">{t("settings.appear")}</p>
            <p className="text-xs text-muted">{nightMode ? t("settings.nightWord") : t("settings.dayWord")}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function BottomNav() {
  const t = useT();
  const tab = useStore((s) => s.tab);
  const setTab = useStore((s) => s.setTab);
  const prepareTimer = useStore((s) => s.prepareTimer);
  const [compact, setCompact] = useState(false);
  const items: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: "home", label: t("nav.home"), icon: Home },
    { id: "explore", label: t("nav.explore"), icon: Compass },
    { id: "timer", label: t("nav.timer"), icon: Play },
    { id: "insights", label: t("nav.insights"), icon: BarChart3 },
    { id: "profile", label: t("nav.you"), icon: User }
  ];

  useEffect(() => {
    const root = document.querySelector(".phone-scroll");
    if (!root) {
      setCompact(false);
      return;
    }
    const onScroll = () => setCompact(root.scrollTop > 36);
    onScroll();
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [tab]);

  const startTimer = () =>
    prepareTimer({
      minutes: 25,
      kind: "deep",
      title: t("sk.deep.t"),
      cue: t("sk.deep.u")
    });

  const spring = { type: "spring" as const, stiffness: 380, damping: 28, mass: 0.8 };

  return (
    <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex justify-center pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
      <motion.nav
        layout
        transition={spring}
        animate={{
          width: compact ? "74%" : "92%",
          borderRadius: compact ? 40 : 28,
          paddingLeft: compact ? 10 : 8,
          paddingRight: compact ? 10 : 8,
          paddingTop: compact ? 8 : 10,
          paddingBottom: compact ? 8 : 10,
          y: compact ? 4 : 0
        }}
        className="pointer-events-auto relative flex items-end justify-between bg-card/85 shadow-[0_18px_40px_rgba(40,20,80,0.16)] backdrop-blur-2xl"
      >
        {items.map((it) => {
          const active = tab === it.id;
          if (it.id === "timer") {
            return (
              <motion.button
                key={it.id}
                layout
                transition={spring}
                whileTap={{ scale: 0.88, rotate: -8 }}
                onClick={startTimer}
                animate={{
                  width: compact ? 46 : tab === "home" ? 68 : 56,
                  height: compact ? 46 : tab === "home" ? 68 : 56,
                  y: compact ? -14 : -26
                }}
                className="grid shrink-0 place-items-center rounded-full bg-btn text-btnfg shadow-fab"
                aria-label="Start timer"
              >
                <motion.span
                  animate={{ scale: compact ? 0.85 : 1 }}
                  transition={spring}
                  className="grid place-items-center"
                >
                  <Play size={compact ? 16 : 22} fill="currentColor" />
                </motion.span>
              </motion.button>
            );
          }
          return (
            <motion.button
              key={it.id}
              layout
              whileTap={{ scale: 0.86 }}
              onClick={() => setTab(it.id)}
              className={`relative flex h-12 flex-1 flex-col items-center justify-center ${active ? "text-ink" : "text-muted"}`}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  transition={spring}
                  className="absolute inset-x-1 top-0 h-full rounded-full bg-lavender/35"
                />
              )}
              <motion.span
                animate={{ y: active ? -2 : 0, scale: active ? 1.12 : 1 }}
                transition={spring}
                className="relative z-10"
              >
                <it.icon size={compact ? 18 : 20} strokeWidth={active ? 2.6 : 1.8} />
              </motion.span>
              <AnimatePresence initial={false}>
                {!compact && (
                  <motion.span
                    initial={{ opacity: 0, y: 6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 12 }}
                    exit={{ opacity: 0, y: 6, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="relative z-10 text-[10px] font-semibold"
                  >
                    {it.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </motion.nav>
    </div>
  );
}

export default function LumoozApp() {
  const hasOnboarded = useStore((s) => s.hasOnboarded);
  const tab = useStore((s) => s.tab);
  const hydrateDone = useStore((s) => s.hydrateDone);
  const [settings, setSettings] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);

  useEffect(() => {
    const finish = () => useStore.setState({ hydrateDone: true });
    if (useStore.persist.hasHydrated()) finish();
    const unsub = useStore.persist.onFinishHydration(finish);
    const t = window.setTimeout(finish, 600);
    return () => {
      unsub();
      window.clearTimeout(t);
    };
  }, []);

  const screen = useMemo(() => {
    if (tab === "explore") return <ExploreScreen />;
    if (tab === "timer") return <TimerScreen />;
    if (tab === "insights") return <InsightsScreen />;
    if (tab === "profile") return <ProfileScreen />;
    return <HomeScreen onOpenSettings={() => setSettings(true)} />;
  }, [tab]);

  return (
    <Phone>
      {!hydrateDone ? (
        <div className="splash-pastel flex h-full flex-col items-center justify-center">
          <Buddy id="mallow" size={140} mood="happy" breathing />
          <p className="mt-4 text-sm font-semibold tracking-[0.22em] text-ink">LUMOOZ</p>
        </div>
      ) : !hasOnboarded ? (
        <Onboarding />
      ) : (
        <>
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="h-full"
            >
              {screen}
            </motion.div>
          </AnimatePresence>
          {tab !== "timer" && <BottomNav />}
          <SettingsSheet
            open={settings}
            onClose={() => setSettings(false)}
            onOpenReminders={() => {
              setSettings(false);
              setRemindersOpen(true);
            }}
          />
          <ReminderSheet open={remindersOpen} onClose={() => setRemindersOpen(false)} />
          <ReminderEngine />
        </>
      )}
    </Phone>
  );
}
