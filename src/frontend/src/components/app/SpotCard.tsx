import { cn } from "@/lib/utils";
import { Clock, Heart, MapPin, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Spot } from "../../backend.d";
import { resolveBlobUrl } from "../../hooks/useBlobStorage";
import { useLikeSpot } from "../../hooks/useQueries";
import { useCars } from "../../lib/CarsContext";
import { RARITY_CONFIG } from "../../lib/mockData";
import { RarityBadge } from "./RarityBadge";

interface SpotCardProps {
  spot: Spot;
  onTap?: (spot: Spot) => void;
  index?: number;
  "data-ocid"?: string;
}

function formatTimeAgo(timestamp: bigint): string {
  const now = Date.now();
  const ts = Number(timestamp) / 1_000_000; // nanoseconds to milliseconds
  const diff = now - ts;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export function SpotCard({
  spot,
  onTap,
  index = 0,
  "data-ocid": dataOcid,
}: SpotCardProps) {
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [liked, setLiked] = useState(false);
  const likeSpot = useLikeSpot();
  const { carsMap } = useCars();

  const car = carsMap.get(spot.carId);
  const rarityConfig = car ? RARITY_CONFIG[car.rarityTier] : null;

  useEffect(() => {
    if (spot.photoBlobId) {
      resolveBlobUrl(spot.photoBlobId)
        .then(setPhotoUrl)
        .catch(() => {});
    }
  }, [spot.photoBlobId]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await likeSpot.mutateAsync(spot.id);
      setLiked(true);
    } catch {
      toast.error("Failed to like spot");
    }
  };

  return (
    <motion.div
      data-ocid={dataOcid}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={cn(
        "rounded-xl overflow-hidden cursor-pointer",
        "bg-card border border-border",
        "shadow-card",
        rarityConfig?.glowClass.includes("legendary") && "animate-legendary",
      )}
      onClick={() => onTap?.(spot)}
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] bg-surface-3">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`${car?.make ?? "Car"} ${car?.model ?? ""}`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-2 to-surface-3">
            <span className="text-4xl">🚗</span>
          </div>
        )}
        {/* Rarity badge overlay */}
        {car && (
          <div className="absolute top-2 left-2">
            <RarityBadge tier={car.rarityTier} size="sm" />
          </div>
        )}
        {/* XP badge */}
        <div className="absolute top-2 right-2">
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-black/60 text-neon-cyan">
            +{spot.xpAwarded.toString()} XP
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display font-semibold text-sm text-foreground truncate">
              {car ? `${car.make} ${car.model}` : "Unknown Car"}
            </p>
            {car?.generation && (
              <p className="text-xs text-muted-foreground">{car.generation}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {spot.city}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatTimeAgo(spot.timestamp)}
          </span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground font-medium">
            @{spot.username}
          </span>
          <button
            type="button"
            onClick={handleLike}
            className={cn(
              "flex items-center gap-1.5 text-xs font-medium transition-colors",
              liked
                ? "text-red-400"
                : "text-muted-foreground hover:text-red-400",
            )}
          >
            <Heart className={cn("w-4 h-4", liked && "fill-current")} />
            <span>{spot.likes.length + (liked ? 1 : 0)}</span>
          </button>
        </div>

        {/* Bonuses */}
        {spot.bonuses.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {spot.bonuses.map((bonus) => (
              <span
                key={bonus}
                className="text-[10px] px-1.5 py-0.5 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 font-mono"
              >
                {bonus}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
