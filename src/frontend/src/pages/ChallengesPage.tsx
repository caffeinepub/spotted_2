import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  Calendar,
  CalendarDays,
  ChevronLeft,
  Star,
  Target,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { RarityTier } from "../backend.d";
import { useMySpots } from "../hooks/useQueries";
import { useCars } from "../lib/CarsContext";

interface Challenge {
  id: string;
  title: string;
  progress: number;
  total: number;
  reward: string;
}

function ChallengeCard({
  challenge,
  index,
  type,
}: {
  challenge: Challenge;
  index: number;
  type: "daily" | "weekly";
}) {
  const pct = Math.round((challenge.progress / challenge.total) * 100);
  const isComplete = challenge.progress >= challenge.total;

  return (
    <motion.div
      data-ocid={`challenges.item.${index + 1}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className={cn(
        "p-4 rounded-xl border",
        isComplete
          ? "bg-neon-cyan/10 border-neon-cyan/40 glow-cyan"
          : "bg-card border-border",
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2.5">
          <div
            className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
              isComplete
                ? "bg-neon-cyan/20 border border-neon-cyan/40"
                : "bg-surface-3 border border-border",
            )}
          >
            {isComplete ? (
              <span className="text-neon-cyan text-base">✓</span>
            ) : (
              <Target
                className={cn(
                  "w-4 h-4",
                  type === "daily" ? "text-neon-blue" : "text-neon-purple",
                )}
              />
            )}
          </div>
          <div>
            <p
              className={cn(
                "text-sm font-semibold",
                isComplete && "line-through text-muted-foreground",
              )}
            >
              {challenge.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {challenge.progress} / {challenge.total} complete
            </p>
          </div>
        </div>

        {/* Reward */}
        <div className="text-right shrink-0">
          <div className="flex items-center gap-1 text-xs font-bold text-neon-gold">
            <Star className="w-3 h-3" />
            <span className="font-mono">{challenge.reward}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <Progress
        value={pct}
        className={cn(
          "h-1.5",
          isComplete
            ? "[&>div]:bg-neon-cyan bg-neon-cyan/20"
            : type === "daily"
              ? "[&>div]:bg-neon-blue bg-surface-3"
              : "[&>div]:bg-neon-purple bg-surface-3",
        )}
      />
      <p
        className={cn(
          "text-xs mt-1.5 text-right font-mono",
          isComplete ? "text-neon-cyan" : "text-muted-foreground",
        )}
      >
        {pct}%
      </p>
    </motion.div>
  );
}

export function ChallengesPage() {
  const navigate = useNavigate();
  const { data: mySpots = [] } = useMySpots(0);
  const { carsMap } = useCars();

  // Time boundaries
  const now = Date.now();
  const todayStart = now - (now % 86400000); // start of today UTC
  const weekStart = now - 7 * 86400000;

  // Spots today & this week
  const spotsToday = mySpots.filter(
    (s) => Number(s.timestamp) / 1_000_000 >= todayStart,
  );
  const spotsThisWeek = mySpots.filter(
    (s) => Number(s.timestamp) / 1_000_000 >= weekStart,
  );

  // Count by rarity
  const rareSpotsCounts = {
    rare: spotsToday.filter((s) => {
      const car = carsMap.get(s.carId);
      return car?.rarityTier === RarityTier.rare;
    }).length,
    legendary: mySpots.filter((s) => {
      const car = carsMap.get(s.carId);
      return car?.rarityTier === RarityTier.legendary;
    }).length,
  };

  // Count unique makes this week
  const uniqueMakesThisWeek = new Set(
    spotsThisWeek.map((s) => carsMap.get(s.carId)?.make).filter(Boolean),
  ).size;

  // Total likes on my spots
  const totalLikesOnMySpots = mySpots.reduce(
    (sum, s) => sum + s.likes.length,
    0,
  );

  const challenges = {
    daily: [
      {
        id: "d1",
        title: "Spot 3 cars today",
        progress: Math.min(spotsToday.length, 3),
        total: 3,
        reward: "150 XP",
      },
      {
        id: "d2",
        title: "Spot a Rare car",
        progress: Math.min(rareSpotsCounts.rare, 1),
        total: 1,
        reward: "500 XP + Rare Badge",
      },
      {
        id: "d3",
        title: "Spot a European brand",
        progress: Math.min(
          spotsToday.filter((s) => {
            const make = carsMap.get(s.carId)?.make ?? "";
            return [
              "BMW",
              "Mercedes-Benz",
              "Audi",
              "Volkswagen",
              "Porsche",
              "Ferrari",
              "Lamborghini",
              "McLaren",
              "Bugatti",
              "Pagani",
              "Koenigsegg",
            ].includes(make);
          }).length,
          3,
        ),
        total: 3,
        reward: "200 XP",
      },
    ],
    weekly: [
      {
        id: "w1",
        title: "Spot 10 different makes",
        progress: Math.min(uniqueMakesThisWeek, 10),
        total: 10,
        reward: "1000 XP",
      },
      {
        id: "w2",
        title: "Spot a Legendary car",
        progress: Math.min(rareSpotsCounts.legendary, 1),
        total: 1,
        reward: "5000 XP + Legend Badge",
      },
      {
        id: "w3",
        title: "Get 50 likes on your spots",
        progress: Math.min(totalLikesOnMySpots, 50),
        total: 50,
        reward: "800 XP",
      },
    ],
  };

  const totalChallenges = challenges.daily.length + challenges.weekly.length;
  const completedChallenges = [
    ...challenges.daily,
    ...challenges.weekly,
  ].filter((c) => c.progress >= c.total).length;

  return (
    <div
      data-ocid="challenges.panel"
      className="flex flex-col h-[100dvh] bg-background pb-16 overflow-y-auto scroll-hide"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border sticky top-0 bg-background z-10">
        <button
          type="button"
          onClick={() => navigate({ to: "/profile" })}
          className="p-2 -ml-2 rounded-full hover:bg-surface-3 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="font-display font-bold text-xl">Challenges</h1>
          <p className="text-xs text-muted-foreground">
            {completedChallenges} / {totalChallenges} completed
          </p>
        </div>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-neon-cyan/10 border border-neon-cyan/30">
          <Zap className="w-3.5 h-3.5 text-neon-cyan" />
          <span className="text-xs font-mono font-bold text-neon-cyan">
            {completedChallenges * 100} XP
          </span>
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Progress overview */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-surface-2 border border-border"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold">Overall Progress</span>
            <span className="text-xs font-mono text-neon-cyan">
              {Math.round((completedChallenges / totalChallenges) * 100)}%
            </span>
          </div>
          <Progress
            value={(completedChallenges / totalChallenges) * 100}
            className="h-2 bg-surface-3 [&>div]:bg-gradient-to-r [&>div]:from-neon-cyan [&>div]:to-neon-blue"
          />
        </motion.div>

        {/* Daily Challenges */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-neon-blue/20 border border-neon-blue/40 flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 text-neon-blue" />
            </div>
            <h2 className="font-display font-bold text-base">Daily</h2>
            <span className="text-xs text-muted-foreground ml-auto">
              Resets in{" "}
              <span className="font-mono text-foreground">
                {new Date().getHours() < 12
                  ? `${12 - new Date().getHours()}h`
                  : `${36 - new Date().getHours()}h`}
              </span>
            </span>
          </div>
          <div className="space-y-3">
            {challenges.daily.map((c, i) => (
              <ChallengeCard key={c.id} challenge={c} index={i} type="daily" />
            ))}
          </div>
        </div>

        {/* Weekly Challenges */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-neon-purple/20 border border-neon-purple/40 flex items-center justify-center">
              <CalendarDays className="w-3.5 h-3.5 text-neon-purple" />
            </div>
            <h2 className="font-display font-bold text-base">Weekly</h2>
            <span className="text-xs text-muted-foreground ml-auto">
              {7 - new Date().getDay()} days left
            </span>
          </div>
          <div className="space-y-3">
            {challenges.weekly.map((c, i) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                index={i + challenges.daily.length}
                type="weekly"
              />
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="p-4 rounded-xl bg-surface-2 border border-border space-y-2">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            💡 Tips
          </h3>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li>• Rare cars give up to 10x XP bonus</li>
            <li>• Maintain your streak for daily bonus XP</li>
            <li>• Public spots earn more interaction XP</li>
            <li>• First spotter of a model gets a discovery badge</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
