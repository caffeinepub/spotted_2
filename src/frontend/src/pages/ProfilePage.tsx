import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Car, Flame, Settings, Shield, Star, Target, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Spot, UserProfile } from "../backend.d";
import { RarityBadge } from "../components/app/RarityBadge";
import { SpotDetailModal } from "../components/app/SpotDetailModal";
import { resolveBlobUrl } from "../hooks/useBlobStorage";
import {
  useFollowers,
  useFollowing,
  useMyProfile,
  useMySpots,
  useUpdateProfile,
} from "../hooks/useQueries";
import { useCars } from "../lib/CarsContext";
import { getLevelTitle, getXPForLevel, getXPProgress } from "../lib/mockData";

function SpotThumb({ spot, onClick }: { spot: Spot; onClick: () => void }) {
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

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="aspect-square rounded-lg overflow-hidden bg-surface-3 relative"
    >
      {photoUrl ? (
        <img src={photoUrl} alt="spot" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Car className="w-6 h-6 text-muted-foreground" />
        </div>
      )}
      {car && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      )}
      {car && (
        <div className="absolute bottom-1 left-1">
          <RarityBadge
            tier={car.rarityTier}
            size="sm"
            className="text-[8px] px-1"
          />
        </div>
      )}
    </motion.button>
  );
}

function EditProfileSheet({
  profile,
  onClose,
}: { profile: UserProfile; onClose: () => void }) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [city, setCity] = useState(profile.city);
  const [bio, setBio] = useState(profile.bio);
  const updateProfile = useUpdateProfile();

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({ displayName, city, bio });
      toast.success("Profile updated!");
      onClose();
    } catch {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        <Label>Display Name</Label>
        <Input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="bg-surface-3 border-border"
        />
      </div>
      <div className="space-y-2">
        <Label>City</Label>
        <Input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="bg-surface-3 border-border"
        />
      </div>
      <div className="space-y-2">
        <Label>Bio</Label>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="bg-surface-3 border-border resize-none"
          rows={3}
          placeholder="Tell the world about your hunt..."
        />
      </div>
      <Button
        onClick={handleSave}
        disabled={updateProfile.isPending}
        className="w-full bg-neon-cyan text-background font-bold hover:bg-neon-cyan/90"
      >
        {updateProfile.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
}

interface ProfilePageProps {
  userId?: string;
}

export function ProfilePage({ userId }: ProfilePageProps) {
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const { data: myProfile } = useMyProfile();

  const isOwnProfile = !userId;
  const profile = isOwnProfile ? myProfile : null;

  const profileId = myProfile?.id ?? null;

  const mySpots = useMySpots();
  const followersQuery = useFollowers(profileId);
  const followingQuery = useFollowing(profileId);

  const spots = mySpots.data ?? [];
  const followers = followersQuery.data ?? [];
  const following = followingQuery.data ?? [];

  const level = Number(profile?.level ?? 1);
  const xp = Number(profile?.xp ?? 0);
  const xpProgress = getXPProgress(xp, level);
  const levelTitle = getLevelTitle(level);
  const xpForNextLevel = getXPForLevel(level);

  if (!profile && isOwnProfile) {
    return (
      <div className="flex flex-col h-[100dvh] bg-background pb-16">
        <div className="space-y-4 p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-background pb-16 overflow-y-auto scroll-hide">
      {/* Profile Header */}
      <div className="relative">
        {/* Background gradient */}
        <div
          className="absolute inset-0 h-32"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.2 0.05 192 / 0.6) 0%, oklch(0.2 0.05 265 / 0.4) 100%)",
          }}
        />

        <div className="relative px-4 pt-4 pb-0">
          <div className="flex items-start justify-between mb-4">
            <Avatar className="w-20 h-20 border-3 border-neon-cyan/50 ring-2 ring-neon-cyan/20">
              <AvatarFallback className="bg-surface-3 text-2xl font-bold text-neon-cyan">
                {(profile?.displayName ?? "?").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex gap-2 mt-2">
              {isOwnProfile ? (
                <Sheet open={editOpen} onOpenChange={setEditOpen}>
                  <SheetTrigger asChild>
                    <Button
                      data-ocid="profile.edit_button"
                      variant="outline"
                      size="sm"
                      className="border-border text-sm"
                    >
                      <Settings className="w-4 h-4 mr-1.5" />
                      Edit
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="bottom"
                    className="bg-card border-border rounded-t-2xl"
                  >
                    <SheetHeader>
                      <SheetTitle className="font-display font-bold">
                        Edit Profile
                      </SheetTitle>
                    </SheetHeader>
                    {profile && (
                      <EditProfileSheet
                        profile={profile}
                        onClose={() => setEditOpen(false)}
                      />
                    )}
                  </SheetContent>
                </Sheet>
              ) : null}
              {isOwnProfile && (
                <Link to="/challenges">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border text-sm"
                  >
                    <Target className="w-4 h-4 mr-1.5" />
                    Challenges
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Name & bio */}
          <div className="mb-4">
            <h1 className="font-display font-bold text-xl text-foreground">
              {profile?.displayName ?? "Hunter"}
            </h1>
            <p className="text-sm text-muted-foreground">
              @{profile?.username ?? "..."}
            </p>
            {profile?.city && (
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                <Shield className="w-3 h-3" />
                {profile.city}
              </p>
            )}
            {profile?.bio && (
              <p className="text-sm text-foreground/80 mt-2">{profile.bio}</p>
            )}
          </div>

          {/* Level & XP */}
          <div className="mb-4 p-3 rounded-xl bg-surface-2 border border-border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="px-2 py-0.5 rounded-full bg-neon-cyan/10 border border-neon-cyan/30">
                  <span className="text-xs font-mono font-bold text-neon-cyan">
                    Lv.{level}
                  </span>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {levelTitle}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Zap className="w-3 h-3 text-neon-cyan" />
                <span className="font-mono font-bold text-neon-cyan">
                  {xp.toLocaleString()}
                </span>
                <span>/ {xpForNextLevel.toLocaleString()} XP</span>
              </div>
            </div>
            <Progress
              value={xpProgress}
              className="h-1.5 bg-surface-3 [&>div]:bg-neon-cyan"
            />
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            <div className="bg-surface-2 rounded-xl p-2.5 text-center border border-border">
              <div className="flex items-center justify-center gap-1 text-neon-cyan">
                <Car className="w-3.5 h-3.5" />
                <span className="font-mono font-bold text-sm">
                  {Number(profile?.totalSpots ?? 0)}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Spots</p>
            </div>
            <div className="bg-surface-2 rounded-xl p-2.5 text-center border border-border">
              <div className="flex items-center justify-center gap-1 text-neon-blue">
                <Star className="w-3.5 h-3.5" />
                <span className="font-mono font-bold text-sm">
                  {Number(profile?.rareSpots ?? 0)}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Rare</p>
            </div>
            <div className="bg-surface-2 rounded-xl p-2.5 text-center border border-border">
              <div className="flex items-center justify-center gap-1 text-neon-gold">
                <Star className="w-3.5 h-3.5" />
                <span className="font-mono font-bold text-sm">
                  {Number(profile?.gears ?? 0)}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Gears</p>
            </div>
            <div className="bg-surface-2 rounded-xl p-2.5 text-center border border-border">
              <div className="flex items-center justify-center gap-1 text-neon-green">
                <Flame className="w-3.5 h-3.5" />
                <span className="font-mono font-bold text-sm">
                  {Number(profile?.spotStreak ?? 0)}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Streak</p>
            </div>
          </div>

          {/* Badges */}
          {(profile?.badges?.length ?? 0) > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Badges
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(profile?.badges ?? []).map((badge) => (
                  <span
                    key={badge}
                    className="text-xs px-2.5 py-1 rounded-full bg-neon-gold/10 text-neon-gold border border-neon-gold/30"
                  >
                    ✦ {badge}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="spots" className="flex-1 flex flex-col">
        <div className="px-4 sticky top-0 bg-background z-10 pt-2 pb-0">
          <TabsList className="grid grid-cols-3 bg-surface-3 rounded-xl w-full h-10">
            <TabsTrigger
              data-ocid="profile.spots_tab"
              value="spots"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              Spots
            </TabsTrigger>
            <TabsTrigger
              data-ocid="profile.following_tab"
              value="following"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              Following
            </TabsTrigger>
            <TabsTrigger
              data-ocid="profile.followers_tab"
              value="followers"
              className="data-[state=active]:bg-neon-cyan/20 data-[state=active]:text-neon-cyan rounded-lg text-sm font-medium"
            >
              Followers
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Spots Grid */}
        <TabsContent value="spots" className="mt-3 px-4 pb-4">
          {mySpots.isLoading ? (
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="aspect-square rounded-lg" />
              ))}
            </div>
          ) : spots.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-5xl mb-3">📸</div>
              <p className="text-sm text-muted-foreground">
                No spots yet. Start hunting!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {spots.map((spot) => (
                <SpotThumb
                  key={spot.id}
                  spot={spot}
                  onClick={() => setSelectedSpot(spot)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Following */}
        <TabsContent value="following" className="mt-3 px-4 pb-4">
          {following.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-5xl mb-3">👥</div>
              <p className="text-sm text-muted-foreground">
                Not following anyone yet
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {following.map((user) => (
                <UserRow key={user.username} user={user} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Followers */}
        <TabsContent value="followers" className="mt-3 px-4 pb-4">
          {followers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-5xl mb-3">👁️</div>
              <p className="text-sm text-muted-foreground">No followers yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {followers.map((user) => (
                <UserRow key={user.username} user={user} />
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

function UserRow({ user }: { user: UserProfile }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
      <Avatar className="w-10 h-10">
        <AvatarFallback className="bg-surface-3 font-bold text-sm">
          {user.displayName.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-sm truncate">
          {user.displayName}
        </p>
        <p className="text-xs text-muted-foreground">
          @{user.username} · Lv.{Number(user.level)}
        </p>
      </div>
      <div className="flex items-center gap-1 text-xs font-mono text-neon-cyan">
        <Car className="w-3 h-3" />
        {Number(user.totalSpots)}
      </div>
    </div>
  );
}
