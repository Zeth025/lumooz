"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AccessoryId, BuddyId } from "@/lib/buddies";
import { ACCESSORIES } from "@/lib/buddies";
import { localISODate, yesterdayISO } from "@/lib/sessions";
import type { Locale } from "@/lib/i18n";

export type SessionRecord = {
  id: string;
  durationMinutes: number;
  date: string;
  iso: string;
  ambientSoundsUsed: string[];
  kind: string;
};

export type Tab = "home" | "explore" | "timer" | "insights" | "profile";

export type ActivityReminder = {
  id: string;
  title: string;
  time: string;
  days: number[];
  enabled: boolean;
};

type TimerConfig = {
  minutes: number;
  kind: string;
  title: string;
  cue: string;
};

type State = {
  hasOnboarded: boolean;
  name: string;
  avatarId: BuddyId;
  totalFocusMinutes: number;
  currentStreak: number;
  lastSessionDate: string | null;
  focusPoints: number;
  sessions: SessionRecord[];
  owned: AccessoryId[];
  equipped: AccessoryId[];
  reminders: boolean;
  quietHours: boolean;
  nightMode: boolean;
  locale: Locale;
  buddyVolume: number;
  activityReminders: ActivityReminder[];
  tab: Tab;
  timer: TimerConfig;
  hydrateDone: boolean;
  completeOnboarding: (name: string, avatarId: BuddyId) => void;
  updateAvatar: (avatarId: BuddyId) => void;
  setName: (name: string) => void;
  setTab: (tab: Tab) => void;
  prepareTimer: (config: TimerConfig) => void;
  completeSession: (durationMinutes: number, ambientSoundsUsed: string[]) => void;
  buyAccessory: (id: AccessoryId) => boolean;
  toggleEquip: (id: AccessoryId) => void;
  unequipAll: () => void;
  toggleReminders: () => void;
  toggleQuietHours: () => void;
  toggleNightMode: () => void;
  setNightMode: (night: boolean) => void;
  setLocale: (locale: Locale) => void;
  setBuddyVolume: (volume: number) => void;
  addReminder: (item: Omit<ActivityReminder, "id" | "enabled">) => void;
  toggleReminderItem: (id: string) => void;
  removeReminder: (id: string) => void;
  resetData: () => void;
};

const START_POINTS = 200;

const defaults = {
  hasOnboarded: false,
  name: "",
  avatarId: "mallow" as BuddyId,
  totalFocusMinutes: 0,
  currentStreak: 0,
  lastSessionDate: null as string | null,
  focusPoints: START_POINTS,
  sessions: [] as SessionRecord[],
  owned: [] as AccessoryId[],
  equipped: [] as AccessoryId[],
  reminders: true,
  quietHours: true,
  nightMode: false,
  locale: "en" as Locale,
  buddyVolume: 0.85,
  activityReminders: [] as ActivityReminder[],
  tab: "home" as Tab,
  timer: {
    minutes: 25,
    kind: "deep",
    title: "Focus Session",
    cue: "Find a rhythm that feels easy."
  }
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...defaults,
      hydrateDone: false,
      completeOnboarding: (name, avatarId) =>
        set({
          hasOnboarded: true,
          name: name.trim() || "Friend",
          avatarId,
          tab: "home",
          focusPoints: START_POINTS
        }),
      updateAvatar: (avatarId) => set({ avatarId }),
      setName: (name) => set({ name }),
      setTab: (tab) => set({ tab }),
      prepareTimer: (timer) => set({ timer, tab: "timer" }),
      completeSession: (durationMinutes, ambientSoundsUsed) => {
        if (durationMinutes <= 0) return;
        const today = localISODate();
        const last = get().lastSessionDate;
        let streak = get().currentStreak;
        if (last === today) {
          // already counted today
        } else if (last === yesterdayISO()) {
          streak += 1;
        } else {
          streak = 1;
        }
        const rec: SessionRecord = {
          id: `${Date.now()}`,
          durationMinutes,
          date: today,
          iso: new Date().toISOString(),
          ambientSoundsUsed,
          kind: get().timer.kind
        };
        set({
          sessions: [rec, ...get().sessions].slice(0, 200),
          totalFocusMinutes: get().totalFocusMinutes + durationMinutes,
          currentStreak: streak,
          lastSessionDate: today,
          focusPoints: get().focusPoints + durationMinutes,
          tab: "home"
        });
      },
      buyAccessory: (id) => {
        const item = ACCESSORIES.find((a) => a.id === id);
        if (!item) return false;
        if (get().owned.includes(id)) return true;
        if (get().focusPoints < item.cost) return false;
        set({
          focusPoints: get().focusPoints - item.cost,
          owned: [...get().owned, id],
          equipped: [...get().equipped, id]
        });
        return true;
      },
      toggleEquip: (id) => {
        if (!get().owned.includes(id)) return;
        const equipped = get().equipped.includes(id)
          ? get().equipped.filter((x) => x !== id)
          : [...get().equipped, id];
        set({ equipped });
      },
      unequipAll: () => set({ equipped: [] }),
      toggleReminders: () => set({ reminders: !get().reminders }),
      toggleQuietHours: () => set({ quietHours: !get().quietHours }),
      toggleNightMode: () => set({ nightMode: !get().nightMode }),
      setNightMode: (nightMode) => set({ nightMode }),
      setLocale: (locale) => set({ locale }),
      setBuddyVolume: (volume) =>
        set({ buddyVolume: Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : 0.85)) }),
      addReminder: (item) =>
        set({
          activityReminders: [
            ...get().activityReminders,
            { ...item, id: `${Date.now()}`, enabled: true }
          ]
        }),
      toggleReminderItem: (id) =>
        set({
          activityReminders: get().activityReminders.map((r) =>
            r.id === id ? { ...r, enabled: !r.enabled } : r
          )
        }),
      removeReminder: (id) =>
        set({ activityReminders: get().activityReminders.filter((r) => r.id !== id) }),
      resetData: () => set({ ...defaults, hydrateDone: true })
    }),
    {
      name: "lumooz-store-v1",
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return {
          ...current,
          ...p,
          locale: p.locale === "id" || p.locale === "en" ? p.locale : "en",
          buddyVolume:
            typeof p.buddyVolume === "number" ? Math.min(1, Math.max(0, p.buddyVolume)) : 0.85,
          activityReminders: Array.isArray(p.activityReminders) ? p.activityReminders : [],
          focusPoints: typeof p.focusPoints === "number" ? p.focusPoints : START_POINTS
        };
      },
      partialize: (s) => ({
        hasOnboarded: s.hasOnboarded,
        name: s.name,
        avatarId: s.avatarId,
        totalFocusMinutes: s.totalFocusMinutes,
        currentStreak: s.currentStreak,
        lastSessionDate: s.lastSessionDate,
        focusPoints: s.focusPoints,
        sessions: s.sessions,
        owned: s.owned,
        equipped: s.equipped,
        reminders: s.reminders,
        quietHours: s.quietHours,
        nightMode: s.nightMode,
        locale: s.locale,
        buddyVolume: s.buddyVolume,
        activityReminders: s.activityReminders
      }),
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrateDone: true });
      }
    }
  )
);
