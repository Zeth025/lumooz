export type SessionKind = {
  id: string;
  title: string;
  minutes: number;
  tag: string;
  copy: string;
  cue: string;
  accent: string;
};

export const SESSION_KINDS: SessionKind[] = [
  {
    id: "reset",
    title: "5-minute reset",
    minutes: 5,
    tag: "Breathe",
    copy: "A calmer you in 5 minutes.",
    cue: "Let your shoulders drop.",
    accent: "from-[#F8E7D8] to-[#E7D7FF]"
  },
  {
    id: "softer",
    title: "A softer mind",
    minutes: 10,
    tag: "Meditate",
    copy: "Guided breathing for a lighter mind.",
    cue: "Breathe in slowly.",
    accent: "from-[#DDE7FF] to-[#E7D7FF]"
  },
  {
    id: "deep",
    title: "Deep work",
    minutes: 25,
    tag: "Focus",
    copy: "One gentle pomodoro. Nothing extra.",
    cue: "Find a rhythm that feels easy.",
    accent: "from-[#E7D7FF] to-[#FFE9B8]"
  },
  {
    id: "flow",
    title: "Flow block",
    minutes: 50,
    tag: "Flow",
    copy: "Room to think without rushing.",
    cue: "Stay with one thing.",
    accent: "from-[#D8F3E6] to-[#E7D7FF]"
  },
  {
    id: "walk",
    title: "Quiet walk",
    minutes: 15,
    tag: "Move",
    copy: "Breathe the light. Small steps count.",
    cue: "Unclench your jaw.",
    accent: "from-[#FFE9B8] to-[#D8F3E6]"
  },
  {
    id: "stretch",
    title: "Stretch break",
    minutes: 5,
    tag: "Rest",
    copy: "Loosen and reset between tasks.",
    cue: "Soft knees, long spine.",
    accent: "from-[#FFD9C8] to-[#FFF1C9]"
  }
];

export const CUES = [
  "Breathe in slowly.",
  "Let your shoulders drop.",
  "Find a rhythm that feels easy.",
  "Unclench your jaw.",
  "You can start again, softly.",
  "Small breaks still count."
];

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function localISODate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function yesterdayISO() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localISODate(d);
}

export function formatMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h <= 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function weekDays(from = new Date()) {
  const days: { key: string; label: string; date: Date }[] = [];
  const start = new Date(from);
  const day = start.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + mondayOffset);
  const labels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push({ key: localISODate(d), label: labels[i], date: d });
  }
  return days;
}
