import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";
import { Flame, RefreshCw, Users } from "lucide-react";
import { BookOpen, Target } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Spot } from "../backend.d";
import { SpotCard } from "../components/app/SpotCard";
import { SpotDetailModal } from "../components/app/SpotDetailModal";
import { useActivityFeed, usePublicSpots } from "../hooks/useQueries";

export function FeedPage() {
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [activeTab, setActiveTab] = useState("discover");

  const publicSpots = usePublicSpots();
  const activityFeed = useActivityFeed();

  const isLoadingDiscover = publicSpots.isLoading;
  const isLoadingFollowing = activityFeed.isLoading;

  const discoverSpots = publicSpots.data ?? [];
  const followingSpots = activityFeed.data ?? [];

  const handleRefresh = () => {
    if (activeTab === "discover") {
      publicSpots.refetch();
    } else {
      activityFeed.refetch();
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background pb-16">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/generated/spotted-logo-mark.dim_200x200.png"
            alt="Spotted"
            className="w-8 h-8"
          />
          <h1 className="font-display font-bold text-xl text-neon-cyan">
            Spotted
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/challenges">
            <button
              type="button"
              className="p-2 rounded-full hover:bg-surface-3 transition-colors relative"
            >
              <Target className="w-5 h-5 text-muted-foreground" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-neon-cyan rounded-full" />
            </button>
          </Link>
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-full hover:bg-surface-3 transition-colors"
          >
            <RefreshCw className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col overflow-hidden"
      >
        <div className="px-4 pt-3 pb-0 shrink-0">
          <TabsList className="grid grid-cols-2 bg-surface-3 rounded-xl w-full h-10">
            <TabsTrigger
              data-ocid="feed.discover_tab"
              value="discover"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              <Flame className="w-4 h-4 mr-1.5" />
              Discover
            </TabsTrigger>
            <TabsTrigger
              data-ocid="feed.following_tab"
              value="following"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              <Users className="w-4 h-4 mr-1.5" />
              Following
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Discover Tab */}
        <TabsContent
          value="discover"
          className="flex-1 overflow-y-auto scroll-hide mt-3 px-4 pb-4"
        >
          {isLoadingDiscover ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-xl overflow-hidden bg-card border border-border"
                >
                  <Skeleton className="aspect-[4/3] w-full" />
                  <div className="p-3 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : discoverSpots.length === 0 ? (
            <motion.div
              data-ocid="feed.empty_state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="text-6xl mb-4">🚗</div>
              <h3 className="font-display font-bold text-xl mb-2">
                No spots yet
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                Be the first to spot a rare car! Hit the camera button to get
                started.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {discoverSpots.map((spot, i) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  index={i}
                  data-ocid={`feed.spot_card.${i + 1}`}
                  onTap={setSelectedSpot}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Following Tab */}
        <TabsContent
          value="following"
          className="flex-1 overflow-y-auto scroll-hide mt-3 px-4 pb-4"
        >
          {isLoadingFollowing ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-xl overflow-hidden bg-card border border-border"
                >
                  <Skeleton className="aspect-[4/3] w-full" />
                  <div className="p-3 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : followingSpots.length === 0 ? (
            <motion.div
              data-ocid="feed.empty_state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="text-6xl mb-4">👥</div>
              <h3 className="font-display font-bold text-xl mb-2">
                No activity yet
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                Follow other spotters to see their latest spots here.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {followingSpots.map((spot, i) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  index={i}
                  data-ocid={`feed.spot_card.${i + 1}`}
                  onTap={setSelectedSpot}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <SpotDetailModal
        spot={selectedSpot}
        onClose={() => setSelectedSpot(null)}
      />
    </div>
  );
}
