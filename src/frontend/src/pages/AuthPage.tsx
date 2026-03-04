import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CameraIcon, Loader2, MapIcon, Trophy, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreateProfile } from "../hooks/useQueries";

type AuthView = "landing" | "register";

interface AuthPageProps {
  onAuthenticated: () => void;
}

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [view, setView] = useState<AuthView>("landing");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  const { login, isLoggingIn, isLoginSuccess, identity, isInitializing } =
    useInternetIdentity();
  const { isFetching: isActorLoading } = useActor();
  const createProfile = useCreateProfile();

  const handleLogin = () => {
    login();
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !displayName.trim() || !city.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      toast.error(
        "Username must be 3-20 chars, letters/numbers/underscore only",
      );
      return;
    }

    setIsCreatingProfile(true);
    try {
      await createProfile.mutateAsync({
        username: username.trim(),
        displayName: displayName.trim(),
        city: city.trim(),
        bio: bio.trim(),
      });
      onAuthenticated();
    } catch {
      toast.error("Failed to create profile. Username may be taken.");
      setIsCreatingProfile(false);
    }
  };

  // Show register form after login (useEffect to avoid setState-during-render)
  useEffect(() => {
    if (isLoginSuccess && identity && view !== "register") {
      setView("register");
    }
  }, [isLoginSuccess, identity, view]);

  const features = [
    { id: "f1", icon: CameraIcon, text: "Photograph rare cars in the wild" },
    { id: "f2", icon: Zap, text: "Earn XP & level up your hunter rank" },
    { id: "f3", icon: Trophy, text: "Compete on city & global leaderboards" },
    { id: "f4", icon: MapIcon, text: "Discover spots on the live map" },
  ];

  return (
    <div
      className="min-h-dvh flex flex-col relative overflow-hidden"
      style={{
        background:
          "linear-gradient(170deg, oklch(0.1 0.02 265) 0%, oklch(0.08 0.01 265) 50%, oklch(0.12 0.03 192) 100%)",
      }}
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/generated/spotted-hero-bg.dim_1080x1920.jpg"
          alt=""
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/95" />
      </div>

      <AnimatePresence mode="wait">
        {view === "landing" ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -40 }}
            className="relative z-10 flex flex-col min-h-dvh px-6 py-12"
          >
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-3 mb-12"
            >
              <img
                src="/assets/generated/spotted-logo-mark.dim_200x200.png"
                alt="Spotted"
                className="w-12 h-12 glow-cyan-sm"
              />
              <div>
                <h1 className="font-display font-bold text-3xl text-neon-cyan text-glow-cyan tracking-tight">
                  Spotted
                </h1>
                <p className="text-xs text-muted-foreground tracking-widest uppercase">
                  Car Hunter
                </p>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <h2 className="font-display font-bold text-4xl text-foreground leading-tight mb-3">
                Hunt Rare Cars.
                <br />
                <span className="text-neon-cyan">Earn Your Rank.</span>
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                Photograph real cars, collect them like rare characters, and
                compete with spotters worldwide.
              </p>
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-3 mb-10"
            >
              {features.map((f, i) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center shrink-0">
                    <f.icon className="w-4 h-4 text-neon-cyan" />
                  </div>
                  <p className="text-sm text-foreground/80">{f.text}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-auto space-y-3"
            >
              <Button
                data-ocid="auth.login_submit"
                onClick={handleLogin}
                disabled={isLoggingIn || isInitializing}
                className={cn(
                  "w-full h-14 text-base font-bold",
                  "bg-neon-cyan text-background hover:bg-neon-cyan/90",
                  "shadow-glow-cyan animate-pulse-glow",
                )}
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  "Start Hunting →"
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Secure login — no passwords needed
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="register"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="relative z-10 flex flex-col min-h-dvh px-6 py-12"
          >
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center">
                  <span className="text-neon-cyan text-sm">✓</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  Connected successfully
                </span>
              </div>
              <h2 className="font-display font-bold text-3xl text-foreground">
                Create Your Profile
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Set up your hunter identity
              </p>
            </div>

            <form onSubmit={handleCreateProfile} className="space-y-4 flex-1">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-medium">
                  Username *
                  <span className="text-muted-foreground font-normal ml-2 text-xs">
                    3-20 chars
                  </span>
                </Label>
                <Input
                  id="username"
                  data-ocid="auth.username_input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="@yourhandle"
                  className="bg-surface-3 border-border h-12 text-base"
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayName" className="text-sm font-medium">
                  Display Name *
                </Label>
                <Input
                  id="displayName"
                  data-ocid="auth.email_input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                  className="bg-surface-3 border-border h-12 text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city" className="text-sm font-medium">
                  City *
                </Label>
                <Input
                  id="city"
                  data-ocid="auth.password_input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Los Angeles"
                  className="bg-surface-3 border-border h-12 text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-sm font-medium">
                  Bio
                  <span className="text-muted-foreground font-normal ml-2 text-xs">
                    optional
                  </span>
                </Label>
                <Input
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Car enthusiast, hunter..."
                  className="bg-surface-3 border-border h-12 text-base"
                />
              </div>

              <div className="pt-4">
                <Button
                  data-ocid="auth.register_submit"
                  type="submit"
                  disabled={
                    isCreatingProfile ||
                    createProfile.isPending ||
                    isActorLoading
                  }
                  className="w-full h-14 text-base font-bold bg-neon-cyan text-background hover:bg-neon-cyan/90"
                >
                  {isActorLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : isCreatingProfile || createProfile.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Start Spotting →"
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
