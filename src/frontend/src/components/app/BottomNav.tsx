import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import { Camera, Home, MapIcon, Trophy, User } from "lucide-react";

interface BottomNavProps {
  onSpotClick: () => void;
}

export function BottomNav({ onSpotClick }: BottomNavProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isActive = (path: string) => currentPath.startsWith(path);

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 glass-nav"
      style={{ maxWidth: "480px", margin: "0 auto" }}
    >
      <div
        className="flex items-center justify-around h-16 px-2 pb-safe"
        style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
      >
        {/* Feed */}
        <Link
          to="/feed"
          data-ocid="nav.feed_link"
          className={cn(
            "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all",
            isActive("/feed")
              ? "text-neon-cyan"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">Feed</span>
        </Link>

        {/* Map */}
        <Link
          to="/map"
          data-ocid="nav.map_link"
          className={cn(
            "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all",
            isActive("/map")
              ? "text-neon-cyan"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <MapIcon className="w-5 h-5" />
          <span className="text-[10px] font-medium">Map</span>
        </Link>

        {/* Center Spot CTA */}
        <button
          type="button"
          data-ocid="nav.spot_button"
          onClick={onSpotClick}
          className={cn(
            "relative flex items-center justify-center",
            "-mt-6 w-14 h-14 rounded-full",
            "bg-gradient-to-br from-neon-cyan to-neon-blue",
            "shadow-glow-cyan animate-pulse-glow",
            "transition-transform active:scale-95",
          )}
          aria-label="Spot a car"
        >
          <Camera className="w-6 h-6 text-background font-bold" />
        </button>

        {/* Leaderboard */}
        <Link
          to="/leaderboard"
          data-ocid="nav.leaderboard_link"
          className={cn(
            "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all",
            isActive("/leaderboard")
              ? "text-neon-cyan"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Trophy className="w-5 h-5" />
          <span className="text-[10px] font-medium">Ranks</span>
        </Link>

        {/* Profile */}
        <Link
          to="/profile"
          data-ocid="nav.profile_link"
          className={cn(
            "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all",
            isActive("/profile")
              ? "text-neon-cyan"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium">Profile</span>
        </Link>
      </div>
    </nav>
  );
}
