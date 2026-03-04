import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Car, MapPin, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useEffect } from "react";
import { RarityTier, type Spot } from "../backend.d";
import { RarityBadge } from "../components/app/RarityBadge";
import { SpotDetailModal } from "../components/app/SpotDetailModal";
import { resolveBlobUrl } from "../hooks/useBlobStorage";
import { usePublicSpots } from "../hooks/useQueries";
import { useCars } from "../lib/CarsContext";
import { RARITY_CONFIG } from "../lib/mockData";

type RarityFilter = "all" | "rare_plus" | "ultra_plus" | "legendary_only";
type TimeFilter = "all" | "today" | "week";

const RARITY_FILTER_OPTIONS: { value: RarityFilter; label: string }[] = [
  { value: "all", label: "All Rarities" },
  { value: "rare_plus", label: "Rare+" },
  { value: "ultra_plus", label: "Ultra Rare+" },
  { value: "legendary_only", label: "Legendary Only" },
];

const TIME_FILTER_OPTIONS: { value: TimeFilter; label: string }[] = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
];

function SpotMapCard({
  spot,
  onClick,
}: { spot: Spot; onClick: (s: Spot) => void }) {
  const [photoUrl, setPhotoUrl] = useState("");
  const { carsMap } = useCars();
  const car = carsMap.get(spot.carId);

  useEffect(() => {
    if (spot.photoBlobId) {
      resolveBlobUrl(spot.photoBlobId)
        .then(setPhotoUrl)
        .catch(() => {});
    }
  }, [spot.photoBlobId]);

  if (!car) return null;

  const config = RARITY_CONFIG[car.rarityTier];

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={() => onClick(spot)}
      className={cn(
        "w-full text-left rounded-xl overflow-hidden",
        "bg-card border border-border transition-all",
        config.glowClass,
      )}
    >
      <div className="aspect-square relative bg-surface-3">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`${car.make} ${car.model}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Car className="w-8 h-8 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute bottom-1.5 left-1.5 right-1.5">
          <RarityBadge tier={car.rarityTier} size="sm" />
        </div>
      </div>
      <div className="px-2 py-1.5">
        <p className="font-display font-semibold text-xs text-foreground truncate">
          {car.make} {car.model}
        </p>
        <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5">
          <MapPin className="w-2.5 h-2.5" />
          {spot.city}
        </p>
      </div>
    </motion.button>
  );
}

// Group spots by city
function groupByCity(spots: Spot[]): Record<string, Spot[]> {
  return spots.reduce(
    (acc, spot) => {
      const key = `${spot.city}, ${spot.country}`;
      if (!acc[key]) acc[key] = [];
      acc[key].push(spot);
      return acc;
    },
    {} as Record<string, Spot[]>,
  );
}

export function MapPage() {
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [makeFilter, setMakeFilter] = useState<string>("all");
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);

  const { data: spots = [], isLoading } = usePublicSpots();
  const { carsMap, carsList } = useCars();
  const carMakes = [...new Set(carsList.map((c) => c.make))].sort();

  const filteredSpots = spots.filter((spot) => {
    const car = carsMap.get(spot.carId);
    if (!car) return false;

    // Rarity filter
    if (rarityFilter === "rare_plus") {
      if (
        ![RarityTier.rare, RarityTier.ultraRare, RarityTier.legendary].includes(
          car.rarityTier,
        )
      )
        return false;
    } else if (rarityFilter === "ultra_plus") {
      if (
        ![RarityTier.ultraRare, RarityTier.legendary].includes(car.rarityTier)
      )
        return false;
    } else if (rarityFilter === "legendary_only") {
      if (car.rarityTier !== RarityTier.legendary) return false;
    }

    // Time filter
    if (timeFilter !== "all") {
      const ts = Number(spot.timestamp) / 1_000_000;
      const now = Date.now();
      if (timeFilter === "today" && now - ts > 86400000) return false;
      if (timeFilter === "week" && now - ts > 7 * 86400000) return false;
    }

    // Make filter
    if (makeFilter !== "all" && car.make !== makeFilter) return false;

    return true;
  });

  const cityGroups = groupByCity(filteredSpots);

  return (
    <div className="flex flex-col h-[100dvh] bg-background pb-16">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="w-5 h-5 text-neon-cyan" />
          <h1 className="font-display font-bold text-xl">Discovery Map</h1>
        </div>

        {/* Privacy note */}
        <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-lg bg-neon-cyan/5 border border-neon-cyan/20">
          <Shield className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
          <p className="text-[11px] text-muted-foreground">
            Exact locations are blurred for privacy
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto scroll-hide pb-1">
          <Select
            value={rarityFilter}
            onValueChange={(v) => setRarityFilter(v as RarityFilter)}
          >
            <SelectTrigger
              data-ocid="map.rarity_select"
              className="bg-surface-3 border-border h-8 text-xs min-w-[120px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {RARITY_FILTER_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-sm">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={timeFilter}
            onValueChange={(v) => setTimeFilter(v as TimeFilter)}
          >
            <SelectTrigger
              data-ocid="map.time_select"
              className="bg-surface-3 border-border h-8 text-xs min-w-[110px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {TIME_FILTER_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-sm">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={makeFilter} onValueChange={setMakeFilter}>
            <SelectTrigger
              data-ocid="map.make_select"
              className="bg-surface-3 border-border h-8 text-xs min-w-[110px]"
            >
              <SelectValue placeholder="All Makes" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all" className="text-sm">
                All Makes
              </SelectItem>
              {carMakes.map((make) => (
                <SelectItem key={make} value={make} className="text-sm">
                  {make}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Map area */}
      <div className="flex-1 overflow-y-auto scroll-hide px-4 py-3">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-xl overflow-hidden bg-card border border-border"
              >
                <Skeleton className="aspect-square w-full" />
                <div className="p-2 space-y-1.5">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredSpots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">🗺️</div>
            <h3 className="font-display font-bold text-xl mb-2">
              No spots found
            </h3>
            <p className="text-sm text-muted-foreground">
              Try changing your filters
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats bar */}
            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-full bg-surface-3 text-xs font-medium">
                <span className="text-neon-cyan font-bold">
                  {filteredSpots.length}
                </span>
                <span className="text-muted-foreground ml-1">spots</span>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-surface-3 text-xs font-medium">
                <span className="text-neon-cyan font-bold">
                  {Object.keys(cityGroups).length}
                </span>
                <span className="text-muted-foreground ml-1">cities</span>
              </div>
            </div>

            {/* City groups */}
            {Object.entries(cityGroups).map(([city, citySpots]) => (
              <div key={city}>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-neon-cyan" />
                  <h3 className="font-display font-semibold text-sm">{city}</h3>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {citySpots.length} spot{citySpots.length !== 1 ? "s" : ""}
                  </span>
                </div>

                {/* Heat indicator */}
                <div className="flex gap-1 mb-3">
                  {Array.from(
                    { length: Math.min(citySpots.length, 5) },
                    (_, i) => i,
                  ).map((i) => (
                    <div
                      key={`heat-${i}`}
                      className="h-1 flex-1 rounded-full"
                      style={{
                        background: `oklch(0.82 0.22 ${192 - i * 20} / ${0.4 + i * 0.12})`,
                      }}
                    />
                  ))}
                  {citySpots.length < 5 &&
                    Array.from(
                      { length: 5 - citySpots.length },
                      (_, i) => i,
                    ).map((i) => (
                      <div
                        key={`empty-heat-${i}`}
                        className="h-1 flex-1 rounded-full bg-surface-3"
                      />
                    ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {citySpots.slice(0, 6).map((spot) => (
                    <SpotMapCard
                      key={spot.id}
                      spot={spot}
                      onClick={setSelectedSpot}
                    />
                  ))}
                </div>
                {citySpots.length > 6 && (
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    +{citySpots.length - 6} more spots
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <SpotDetailModal
        spot={selectedSpot}
        onClose={() => setSelectedSpot(null)}
      />
    </div>
  );
}
