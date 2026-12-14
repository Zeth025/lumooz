import type { AccessoryId } from "@/lib/buddies";

const LEGEND: AccessoryId[] = ["cape", "scarf"];
const RARE: AccessoryId[] = ["flower", "glasses", "headphones", "star"];

export type WearTier = "none" | "rare" | "legend";

export function wearTier(equipped: AccessoryId[]): WearTier {
  if (equipped.some((id) => LEGEND.includes(id))) return "legend";
  if (equipped.some((id) => RARE.includes(id))) return "rare";
  return "none";
}
