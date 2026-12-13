export type BuddyId = "terra" | "mallow" | "blueprint" | "sprout" | "clover" | "sage";
export type Mood = "happy" | "calm" | "sad";
export type AccessoryId =
  | "leaf"
  | "hat"
  | "glasses"
  | "scarf"
  | "bow"
  | "headphones"
  | "flower"
  | "star"
  | "cape"
  | "blush";
export type ShopTone = "cozy" | "glow" | "playful";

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
    color: "#D98963",
    accent: "#C56A3E",
    highlight: "#F0B089"
  },
  {
    id: "mallow",
    name: "Mallow",
    role: "Soft",
    blurb: "Keeps your focus gentle and kind.",
    color: "#F3EEE6",
    accent: "#D5CBBE",
    highlight: "#FFFFFF"
  },
  {
    id: "blueprint",
    name: "Blueprint",
    role: "Clear",
    blurb: "Designs deep work into simple sessions.",
    color: "#3B5BDB",
    accent: "#2A3FA8",
    highlight: "#7B93F0"
  },
  {
    id: "sprout",
    name: "Sprout",
    role: "Curious",
    blurb: "Grows small habits into brighter days.",
    color: "#F08A3A",
    accent: "#D66A1E",
    highlight: "#FFC48A"
  },
  {
    id: "clover",
    name: "Clover",
    role: "Kind",
    blurb: "Makes rest feel like part of the work.",
    color: "#9BBF96",
    accent: "#6A9A66",
    highlight: "#D7F0D2"
  },
  {
    id: "sage",
    name: "Sage",
    role: "Calm",
    blurb: "Notices patterns and keeps you balanced.",
    color: "#8FCF6E",
    accent: "#5EA04A",
    highlight: "#C8ECA8"
  }
];

export const ACCESSORIES: {
  id: AccessoryId;
  name: string;
  cost: number;
  hint: string;
  tone: ShopTone;
  rarity: "Soft" | "Rare" | "Legend";
  wash: string;
}[] = [
  { id: "blush", name: "Rosy glow", cost: 35, hint: "A little warmth on the cheeks.", tone: "playful", rarity: "Soft", wash: "from-[#FFD6D6] to-[#FFE8F2]" },
  { id: "leaf", name: "Leaf halo", cost: 40, hint: "A tiny sprout of luck.", tone: "cozy", rarity: "Soft", wash: "from-[#D7F0D2] to-[#F3F8E4]" },
  { id: "bow", name: "Silk bow", cost: 55, hint: "Tied with extra care.", tone: "playful", rarity: "Soft", wash: "from-[#FFD0E4] to-[#FFE9C8]" },
  { id: "hat", name: "Soft beanie", cost: 70, hint: "For extra cozy focus.", tone: "cozy", rarity: "Soft", wash: "from-[#E7E2FF] to-[#F4E8D4]" },
  { id: "flower", name: "Bloom pin", cost: 80, hint: "A quiet garden on their head.", tone: "playful", rarity: "Rare", wash: "from-[#FFD9C2] to-[#F7E4FF]" },
  { id: "glasses", name: "Pixel visor", cost: 90, hint: "See the day in green pixels.", tone: "glow", rarity: "Rare", wash: "from-[#DCE4FF] to-[#F0F2FF]" },
  { id: "headphones", name: "Clay cans", cost: 110, hint: "Peach cushions for deep work.", tone: "glow", rarity: "Rare", wash: "from-[#FFD9C2] to-[#F6E8C8]" },
  { id: "star", name: "Star clip", cost: 120, hint: "A small wish for the session.", tone: "glow", rarity: "Rare", wash: "from-[#FFE58F] to-[#E7D7FF]" },
  { id: "scarf", name: "Cloud scarf", cost: 130, hint: "Wraps the buddy in calm.", tone: "cozy", rarity: "Legend", wash: "from-[#E4D9FF] to-[#F7F1FF]" },
  { id: "cape", name: "Dusk cape", cost: 160, hint: "For brave, quiet hours.", tone: "glow", rarity: "Legend", wash: "from-[#B4A0FF] to-[#2C2158]" }
];

export function getBuddy(id: string) {
  return BUDDIES.find((b) => b.id === id) ?? BUDDIES[1];
}
