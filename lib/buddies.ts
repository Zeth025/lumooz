export type BuddyId = "terra" | "mallow" | "blueprint" | "sprout" | "clover" | "sage";
export type Mood = "happy" | "calm" | "sad";
export type AccessoryId = "hat" | "glasses" | "scarf" | "leaf";

export type Buddy = {
  id: BuddyId;
  name: string;
  role: string;
  blurb: string;
  color: string;
  accent: string;
  highlight: string;
};

export const BUDDIES: Buddy[] = [
  {
    id: "terra",
    name: "Terra",
    role: "Steady",
    blurb: "Turns quiet minutes into real progress.",
    color: "#E8A07A",
    accent: "#C56A3E",
    highlight: "#F6D0B8"
  },
  {
    id: "mallow",
    name: "Mallow",
    role: "Soft",
    blurb: "Keeps your focus gentle and kind.",
    color: "#F3EEE6",
    accent: "#D2C4B3",
    highlight: "#FFFFFF"
  },
  {
    id: "blueprint",
    name: "Blueprint",
    role: "Clear",
    blurb: "Designs deep work into simple sessions.",
    color: "#4E6EF5",
    accent: "#2E48C9",
    highlight: "#A7B6FF"
  },
  {
    id: "sprout",
    name: "Sprout",
    role: "Curious",
    blurb: "Grows small habits into brighter days.",
    color: "#F2B15A",
    accent: "#D98A28",
    highlight: "#FFE0A8"
  },
  {
    id: "clover",
    name: "Clover",
    role: "Kind",
    blurb: "Makes rest feel like part of the work.",
    color: "#9FCB9A",
    accent: "#6A9A66",
    highlight: "#D7F0D2"
  },
  {
    id: "sage",
    name: "Sage",
    role: "Calm",
    blurb: "Notices patterns and keeps you balanced.",
    color: "#B7D6C6",
    accent: "#7EAB97",
    highlight: "#E5F4EC"
  }
];

export const ACCESSORIES: {
  id: AccessoryId;
  name: string;
  cost: number;
  hint: string;
}[] = [
  { id: "leaf", name: "Leaf halo", cost: 40, hint: "A tiny sprout of luck." },
  { id: "hat", name: "Soft beanie", cost: 70, hint: "For extra cozy focus." },
  { id: "glasses", name: "Kind specs", cost: 90, hint: "See the day a little clearer." },
  { id: "scarf", name: "Cloud scarf", cost: 120, hint: "Wraps the buddy in calm." }
];

export function getBuddy(id: string) {
  return BUDDIES.find((b) => b.id === id) ?? BUDDIES[1];
}
