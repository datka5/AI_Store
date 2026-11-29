import type { MemberTierInfo } from "@/types/store";

const TIERS = [
  { name: "Member" as const, min: 0 },
  { name: "Silver" as const, min: 500_000 },
  { name: "Gold" as const, min: 2_000_000 },
  { name: "Diamond" as const, min: 5_000_000 },
];

export function computeMemberTier(totalDeposited: number): MemberTierInfo {
  const safeTotal = Math.max(0, totalDeposited);
  let idx = 0;
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (safeTotal >= TIERS[i].min) {
      idx = i;
      break;
    }
  }

  const current = TIERS[idx];
  const next = TIERS[idx + 1] ?? null;

  if (!next) {
    return {
      currentTier: current.name,
      nextTier: null,
      nextThreshold: null,
      remainingToNext: 0,
      progressPercent: 100,
    };
  }

  const span = next.min - current.min;
  const progressed = safeTotal - current.min;
  const progressPercent = Math.min(100, Math.max(0, Math.round((progressed / span) * 100)));

  return {
    currentTier: current.name,
    nextTier: next.name,
    nextThreshold: next.min,
    remainingToNext: Math.max(0, next.min - safeTotal),
    progressPercent,
  };
}
