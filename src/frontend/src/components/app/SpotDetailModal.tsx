import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  Star,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Spot } from "../../backend.d";
import { resolveBlobUrl } from "../../hooks/useBlobStorage";
import { useAddComment, useLikeSpot } from "../../hooks/useQueries";
import { useCars } from "../../lib/CarsContext";
import { RarityBadge } from "./RarityBadge";

interface SpotDetailModalProps {
  spot: Spot | null;
  onClose: () => void;
}

function formatDate(timestamp: bigint): string {
  return new Date(Number(timestamp) / 1_000_000).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SpotDetailModal({ spot, onClose }: SpotDetailModalProps) {
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [comment, setComment] = useState("");
  const [liked, setLiked] = useState(false);
  const likeSpot = useLikeSpot();
  const addComment = useAddComment();
  const { carsMap } = useCars();

  const car = spot ? (carsMap.get(spot.carId) ?? null) : null;

  useEffect(() => {
    if (spot?.photoBlobId) {
      resolveBlobUrl(spot.photoBlobId)
        .then(setPhotoUrl)
        .catch(() => {});
    } else {
      setPhotoUrl("");
    }
  }, [spot?.photoBlobId]);

  const handleLike = async () => {
    if (!spot) return;
    try {
      await likeSpot.mutateAsync(spot.id);
      setLiked(true);
    } catch {
      toast.error("Failed to like");
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spot || !comment.trim()) return;
    try {
      await addComment.mutateAsync({ spotId: spot.id, text: comment.trim() });
      setComment("");
      toast.success("Comment added!");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  const handleShare = () => {
    const text = car
      ? `Just spotted a ${car.make} ${car.model} in ${spot?.city}! 🚗 #Spotted #${car.rarityTier}`
      : "Check out this spot on Spotted!";
    if (navigator.share) {
      navigator
        .share({ title: "Spotted!", text, url: window.location.href })
        .catch(() => {});
    } else {
      navigator.clipboard
        .writeText(text)
        .then(() => toast.success("Copied to clipboard!"))
        .catch(() => {});
    }
  };

  return (
    <AnimatePresence>
      {spot && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-card rounded-t-2xl max-h-[92vh] overflow-hidden"
            style={{ maxWidth: "480px", margin: "0 auto" }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-border" />
            </div>

            <ScrollArea className="h-[85vh]">
              <div className="pb-8">
                {/* Close button */}
                <div className="flex justify-end px-4 pb-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-surface-3 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Photo */}
                <div className="aspect-[4/3] bg-surface-3 mx-4 rounded-xl overflow-hidden">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Spot"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-6xl">🚗</span>
                    </div>
                  )}
                </div>

                <div className="px-4 mt-4 space-y-4">
                  {/* Car info */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display font-bold text-xl text-foreground">
                        {car ? `${car.make} ${car.model}` : "Unknown Car"}
                      </h2>
                      {car?.generation && (
                        <p className="text-sm text-muted-foreground">
                          {car.generation} · {car.yearStart.toString()}
                        </p>
                      )}
                      {car?.engineType && (
                        <p className="text-sm text-muted-foreground">
                          {car.engineType}
                        </p>
                      )}
                    </div>
                    {car && <RarityBadge tier={car.rarityTier} size="lg" />}
                  </div>

                  {/* Stats row */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-surface-3 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-neon-cyan font-mono font-bold">
                        <Zap className="w-4 h-4" />
                        {spot.xpAwarded.toString()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        XP
                      </div>
                    </div>
                    <div className="flex-1 bg-surface-3 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-neon-gold font-mono font-bold">
                        <Star className="w-4 h-4" />
                        {spot.gearsAwarded.toString()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Gears
                      </div>
                    </div>
                    <div className="flex-1 bg-surface-3 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-red-400 font-mono font-bold">
                        <Heart className="w-4 h-4" />
                        {spot.likes.length + (liked ? 1 : 0)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Likes
                      </div>
                    </div>
                  </div>

                  {/* Bonuses */}
                  {spot.bonuses.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {spot.bonuses.map((bonus) => (
                        <span
                          key={bonus}
                          className="text-xs px-2 py-1 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30"
                        >
                          ⚡ {bonus}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Location & time */}
                  <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-neon-cyan" />
                      <span>
                        {spot.city}, {spot.country}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-neon-cyan" />
                      <span>{formatDate(spot.timestamp)}</span>
                    </div>
                  </div>

                  {/* Spotter */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-surface-3 flex items-center justify-center text-sm font-bold">
                        {spot.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">
                        @{spot.username}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleLike}
                        className={cn(
                          liked && "text-red-400 border-red-400/50",
                        )}
                      >
                        <Heart
                          className={cn(
                            "w-4 h-4 mr-1",
                            liked && "fill-current",
                          )}
                        />
                        {liked ? "Liked" : "Like"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleShare}>
                        <Share2 className="w-4 h-4 mr-1" />
                        Share
                      </Button>
                    </div>
                  </div>

                  {/* Comments */}
                  <div className="space-y-3">
                    <h3 className="font-display font-semibold text-sm flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-neon-cyan" />
                      Comments ({spot.comments.length})
                    </h3>
                    {spot.comments.length > 0 ? (
                      <div className="space-y-3">
                        {spot.comments.map((c) => (
                          <div key={c.id} className="flex gap-2">
                            <div className="w-7 h-7 rounded-full bg-surface-3 flex items-center justify-center text-xs font-bold shrink-0">
                              {c.username.charAt(0).toUpperCase()}
                            </div>
                            <div className="bg-surface-3 rounded-xl px-3 py-2 min-w-0 flex-1">
                              <p className="text-xs font-semibold text-neon-cyan">
                                @{c.username}
                              </p>
                              <p className="text-sm text-foreground mt-0.5">
                                {c.text}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No comments yet. Be first!
                      </p>
                    )}

                    <form onSubmit={handleComment} className="flex gap-2">
                      <Input
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Add a comment..."
                        className="bg-surface-3 border-border text-sm"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        disabled={!comment.trim() || addComment.isPending}
                        className="bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 hover:bg-neon-cyan/30"
                      >
                        Post
                      </Button>
                    </form>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
