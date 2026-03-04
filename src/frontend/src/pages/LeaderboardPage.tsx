import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Car, Crown, Medal, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { LeaderboardEntry } from "../backend.d";
import {
  Variant_allTime_daily_weekly,
  useLeaderboard,
} from "../hooks/useQueries";
import { useMyProfile } from "../hooks/useQueries";
import { getLevelTitle } from "../lib/mockData";

type TimeFilter = Variant_allTime_daily_weekly;

const TIME_FILTERS: { value: TimeFilter; label: string; ocid: string }[] = [
  {
    value: Variant_allTime_daily_weekly.daily,
    label: "Daily",
    ocid: "leaderboard.daily_toggle",
  },
  {
    value: Variant_allTime_daily_weekly.weekly,
    label: "Weekly",
    ocid: "leaderboard.weekly_toggle",
  },
  {
    value: Variant_allTime_daily_weekly.allTime,
    label: "All Time",
    ocid: "leaderboard.alltime_toggle",
  },
];

function PositionBadge({ position }: { position: number }) {
  if (position === 1) {
    return (
      <div className="w-8 h-8 rounded-full bg-neon-gold/20 border border-neon-gold/50 flex items-center justify-center shrink-0">
        <Crown className="w-4 h-4 text-neon-gold" />
      </div>
    );
  }
  if (position === 2) {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-400/20 border border-gray-400/50 flex items-center justify-center shrink-0">
        <Medal className="w-4 h-4 text-gray-400" />
      </div>
    );
  }
  if (position === 3) {
    return (
      <div className="w-8 h-8 rounded-full bg-amber-700/20 border border-amber-700/50 flex items-center justify-center shrink-0">
        <Medal className="w-4 h-4 text-amber-600" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-surface-3 flex items-center justify-center shrink-0">
      <span className="text-xs font-mono font-bold text-muted-foreground">
        #{position}
      </span>
    </div>
  );
}

function LeaderboardRow({
  entry,
  position,
  isCurrentUser,
  index,
}: {
  entry: LeaderboardEntry;
  position: number;
  isCurrentUser: boolean;
  index: number;
}) {
  const levelTitle = getLevelTitle(Number(entry.level));
  const isTop3 = position <= 3;

  return (
    <motion.div
      data-ocid={`leaderboard.row.${index + 1}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl transition-colors",
        isCurrentUser
          ? "bg-neon-cyan/10 border border-neon-cyan/30"
          : "bg-card border border-border",
        isTop3 &&
          !isCurrentUser && [
            position === 1 && "border-neon-gold/30 bg-neon-gold/5",
            position === 2 && "border-gray-400/30 bg-gray-400/5",
            position === 3 && "border-amber-600/30 bg-amber-600/5",
          ],
      )}
    >
      <PositionBadge position={position} />

      {/* Avatar */}
      <div
        className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0",
          isCurrentUser
            ? "bg-neon-cyan text-background"
            : "bg-surface-3 text-foreground",
        )}
      >
        {entry.displayName.charAt(0).toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p
            className={cn(
              "font-display font-semibold text-sm truncate",
              isCurrentUser && "text-neon-cyan",
              position === 1 && !isCurrentUser && "text-neon-gold",
            )}
          >
            {entry.displayName}
          </p>
          {isCurrentUser && (
            <span className="text-[10px] px-1 py-0.5 rounded bg-neon-cyan/20 text-neon-cyan font-mono shrink-0">
              you
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
          <span>@{entry.username}</span>
          <span>·</span>
          <span className="font-medium text-foreground/70">
            Lv.{entry.level.toString()} {levelTitle}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-col items-end gap-0.5 shrink-0">
        <div className="flex items-center gap-1 text-neon-cyan font-mono font-bold text-sm">
          <Zap className="w-3.5 h-3.5" />
          {Number(entry.xp).toLocaleString()}
        </div>
        <div className="flex items-center gap-1 text-muted-foreground text-xs">
          <Car className="w-3 h-3" />
          {entry.totalSpots.toString()}
        </div>
      </div>
    </motion.div>
  );
}

function LeaderboardList({
  scope,
  timeFilter,
  currentUserId,
}: {
  scope:
    | { __kind__: "city"; city: string }
    | { __kind__: "global"; global: null };
  timeFilter: TimeFilter;
  currentUserId?: string;
}) {
  const { data: entries = [], isLoading } = useLeaderboard(scope, timeFilter);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
          >
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="w-16 h-6" />
          </div>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Trophy className="w-12 h-12 text-muted-foreground mb-3" />
        <h3 className="font-display font-bold text-lg mb-1">No rankings yet</h3>
        <p className="text-sm text-muted-foreground">
          Be the first to appear on the leaderboard!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, i) => (
        <LeaderboardRow
          key={entry.userId.toString()}
          entry={entry}
          position={i + 1}
          isCurrentUser={entry.userId.toString() === currentUserId}
          index={i}
        />
      ))}
    </div>
  );
}

export function LeaderboardPage() {
  const [activeScope, setActiveScope] = useState<"global" | "city">("global");
  const [cityInput, setCityInput] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>(
    Variant_allTime_daily_weekly.allTime,
  );

  const { data: myProfile } = useMyProfile();

  const globalScope = { __kind__: "global" as const, global: null };
  const cityScope = {
    __kind__: "city" as const,
    city: cityInput || (myProfile?.city ?? ""),
  };

  // Kept for potential future use
  const _activeLeaderboardScope =
    activeScope === "global" ? globalScope : cityScope;

  return (
    <div className="flex flex-col h-[100dvh] bg-background pb-16">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="w-5 h-5 text-neon-gold" />
          <h1 className="font-display font-bold text-xl">Leaderboards</h1>
        </div>

        {/* Time filters */}
        <div className="flex gap-2">
          {TIME_FILTERS.map((tf) => (
            <button
              type="button"
              key={tf.value}
              data-ocid={tf.ocid}
              onClick={() => setTimeFilter(tf.value)}
              className={cn(
                "flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all",
                timeFilter === tf.value
                  ? "bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40"
                  : "bg-surface-3 text-muted-foreground hover:text-foreground",
              )}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scope tabs */}
      <Tabs
        value={activeScope}
        onValueChange={(v) => setActiveScope(v as "global" | "city")}
        className="flex-1 flex flex-col overflow-hidden"
      >
        <div className="px-4 pt-3 pb-0 shrink-0">
          <TabsList className="grid grid-cols-2 bg-surface-3 rounded-xl w-full h-10">
            <TabsTrigger
              data-ocid="leaderboard.global_tab"
              value="global"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              🌍 Global
            </TabsTrigger>
            <TabsTrigger
              data-ocid="leaderboard.city_tab"
              value="city"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              🏙️ City
            </TabsTrigger>
          </TabsList>

          {/* City input */}
          {activeScope === "city" && (
            <div className="mt-3">
              <Input
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder={`City (default: ${myProfile?.city ?? "your city"})`}
                className="bg-surface-3 border-border text-sm h-9"
              />
            </div>
          )}
        </div>

        <TabsContent
          value="global"
          className="flex-1 overflow-y-auto scroll-hide mt-3 px-4 pb-4"
        >
          <LeaderboardList
            scope={globalScope}
            timeFilter={timeFilter}
            currentUserId={undefined}
          />
        </TabsContent>

        <TabsContent
          value="city"
          className="flex-1 overflow-y-auto scroll-hide mt-3 px-4 pb-4"
        >
          <LeaderboardList
            scope={cityScope}
            timeFilter={timeFilter}
            currentUserId={undefined}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
