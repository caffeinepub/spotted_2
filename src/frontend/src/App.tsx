import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { BottomNav } from "./components/app/BottomNav";
import { SpotFlow } from "./components/app/SpotFlow";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useMyProfile } from "./hooks/useQueries";
import { CarsProvider } from "./lib/CarsContext";
import { AuthPage } from "./pages/AuthPage";
import { ChallengesPage } from "./pages/ChallengesPage";
import { FeedPage } from "./pages/FeedPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { MapPage } from "./pages/MapPage";
import { ProfilePage } from "./pages/ProfilePage";

// ─── Layout component ────────────────────────────────────────────────

function AppLayout() {
  const [showSpotFlow, setShowSpotFlow] = useState(false);

  return (
    <div className="relative min-h-dvh bg-background">
      <Outlet />
      <BottomNav onSpotClick={() => setShowSpotFlow(true)} />
      <AnimatePresence>
        {showSpotFlow && <SpotFlow onClose={() => setShowSpotFlow(false)} />}
      </AnimatePresence>
    </div>
  );
}

// ─── Routes ─────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: AppLayout,
});

const feedRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/feed",
  component: FeedPage,
});

const mapRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/map",
  component: MapPage,
});

const leaderboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/leaderboard",
  component: LeaderboardPage,
});

const profileRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/profile",
  component: ProfilePage,
});

const challengesRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/challenges",
  component: ChallengesPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => null,
  beforeLoad: () => {
    throw redirect({ to: "/feed" });
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  layoutRoute.addChildren([
    feedRoute,
    mapRoute,
    leaderboardRoute,
    profileRoute,
    challengesRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── Main App ────────────────────────────────────────────────────────

function AppWithAuth() {
  const { identity, isInitializing } = useInternetIdentity();
  const { isFetching: isActorFetching } = useActor();
  const {
    data: myProfile,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useMyProfile();

  const isAuthenticated = !!identity;
  const hasProfile = !!myProfile;

  // Show loading spinner while initializing or while authenticated actor is setting up
  if (
    isInitializing ||
    (isAuthenticated && (isActorFetching || profileLoading))
  ) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-neon-cyan border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground font-mono">LOADING...</p>
        </div>
      </div>
    );
  }

  // Not authenticated or no profile — show auth page
  if (!isAuthenticated || !hasProfile) {
    return (
      <AuthPage
        onAuthenticated={() => {
          refetchProfile();
        }}
      />
    );
  }

  return (
    <>
      <CarsProvider>
        <RouterProvider router={router} />
      </CarsProvider>
      <Toaster
        position="top-center"
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.18 0.012 265)",
            border: "1px solid oklch(0.28 0.015 265)",
            color: "oklch(0.97 0.005 265)",
          },
        }}
      />
    </>
  );
}

export default function App() {
  // Set HTML attributes for dark mode
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.setAttribute("data-theme", "dark");
    // Update meta theme color
    const meta =
      document.querySelector('meta[name="theme-color"]') ||
      document.createElement("meta");
    (meta as HTMLMetaElement).name = "theme-color";
    (meta as HTMLMetaElement).content = "#0e1015";
    if (!document.querySelector('meta[name="theme-color"]')) {
      document.head.appendChild(meta);
    }
    // Update title
    document.title = "Spotted — Car Hunter";
  }, []);

  return <AppWithAuth />;
}
