import { cn } from "@/lib/utils";
import { RarityTier } from "../../backend.d";
import { RARITY_CONFIG } from "../../lib/mockData";

interface RarityBadgeProps {
  tier: RarityTier;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function RarityBadge({
  tier,
  size = "md",
  className,
}: RarityBadgeProps) {
  const config = RARITY_CONFIG[tier];
  const sizeClasses = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2 py-0.5",
    lg: "text-sm px-3 py-1",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-mono font-semibold rounded-full tracking-wider uppercase",
        sizeClasses[size],
        config.className,
        className,
      )}
    >
      {tier === RarityTier.legendary && <span className="mr-1">✦</span>}
      {config.label}
    </span>
  );
}
