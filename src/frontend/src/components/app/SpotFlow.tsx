import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Star,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Car, Spot } from "../../backend.d";
import { useCamera } from "../../camera/useCamera";
import { useBlobStorage } from "../../hooks/useBlobStorage";
import { useSubmitSpot } from "../../hooks/useQueries";
import { useCars } from "../../lib/CarsContext";
import { RARITY_CONFIG } from "../../lib/mockData";
import { RarityBadge } from "./RarityBadge";

type Step = "camera" | "car" | "location" | "result";

interface SpotResult {
  spot: Spot;
  car: Car;
}

interface SpotFlowProps {
  onClose: () => void;
}

// Confetti component
function Confetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2 + Math.random() * 2,
    color: ["#00e5ff", "#ffd700", "#b347ff", "#00ff88", "#ff4757"][
      Math.floor(Math.random() * 5)
    ],
    size: 4 + Math.random() * 8,
    rotation: Math.random() * 360,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-sm"
          style={{
            left: `${p.x}%`,
            top: "-20px",
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            transform: `rotate(${p.rotation}deg)`,
            animation: `confetti-fall ${p.duration}s ${p.delay}s ease-in forwards`,
          }}
        />
      ))}
    </div>
  );
}

export function SpotFlow({ onClose }: SpotFlowProps) {
  const [step, setStep] = useState<Step>("camera");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [selectedMake, setSelectedMake] = useState<string>("");
  const [selectedCarId, setSelectedCarId] = useState<string>("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(
    null,
  );
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [result, setResult] = useState<SpotResult | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { carsMap, carsList } = useCars();
  const camera = useCamera({ facingMode: "environment" });
  const { upload, isUploading, uploadProgress } = useBlobStorage();
  const submitSpot = useSubmitSpot();

  // Start camera on mount
  // biome-ignore lint/correctness/useExhaustiveDependencies: only run on mount
  useEffect(() => {
    camera.startCamera();
    return () => {
      camera.stopCamera();
    };
  }, []);

  // Get filtered cars by make
  const carMakes = [...new Set(carsList.map((c) => c.make))].sort();
  const filteredCars = selectedMake
    ? carsList.filter((c) => c.make === selectedMake)
    : carsList;

  const selectedCar = carsMap.get(selectedCarId) ?? null;

  const handleCapture = useCallback(async () => {
    const file = await camera.capturePhoto();
    if (file) {
      setPhoto(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
      camera.stopCamera();
      setStep("car");
    } else {
      toast.error("Failed to capture photo");
    }
  }, [camera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
      camera.stopCamera();
      setStep("car");
    }
  };

  const handleGetLocation = () => {
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lon = Math.round(pos.coords.longitude * 100) / 100;
        setLocation({ lat, lon });
        setIsGettingLocation(false);
      },
      () => {
        setIsGettingLocation(false);
        toast.error("Could not get location. Please enter manually.");
      },
      { timeout: 8000 },
    );
  };

  const handleSubmit = async () => {
    if (!photo || !selectedCar || !city || !country) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      // Upload photo
      const photoBlobId = await upload(photo);

      // Submit spot
      const spotResult = await submitSpot.mutateAsync({
        carId: selectedCar.id,
        photoBlobId,
        approxLat: location?.lat ?? 0,
        approxLon: location?.lon ?? 0,
        city,
        country,
        isPublic,
      });

      setResult({ spot: spotResult, car: selectedCar });
      setStep("result");

      const isRare = ["rare", "ultraRare", "legendary"].includes(
        selectedCar.rarityTier,
      );
      if (isRare) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 4000);
      }
    } catch {
      toast.error("Failed to submit spot. Please try again.");
    }
  };

  const stepIndex = { camera: 0, car: 1, location: 2, result: 3 }[step];

  return (
    <>
      {showConfetti && <Confetti />}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 z-50"
      />

      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
        className="fixed inset-0 z-50 bg-background flex flex-col"
        style={{ maxWidth: "480px", margin: "0 auto" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border shrink-0">
          <button
            type="button"
            onClick={
              step === "camera"
                ? onClose
                : () => {
                    if (step === "car") {
                      camera.startCamera();
                      setStep("camera");
                    } else if (step === "location") setStep("car");
                    else if (step === "result") onClose();
                  }
            }
            className="p-2 -ml-2 rounded-full hover:bg-surface-3 transition-colors"
          >
            {step === "camera" || step === "result" ? (
              <X className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>

          <div className="flex flex-col items-center">
            <h2 className="font-display font-bold text-base">
              {step === "camera" && "Spot a Car"}
              {step === "car" && "Select Car"}
              {step === "location" && "Location"}
              {step === "result" && "Spotted! 🎉"}
            </h2>
            {step !== "result" && (
              <div className="flex gap-1.5 mt-1.5">
                {(["camera", "car", "location"] as const).map((s, i) => (
                  <div
                    key={s}
                    className={cn(
                      "h-1 rounded-full transition-all duration-300",
                      i <= stepIndex ? "bg-neon-cyan w-6" : "bg-border w-3",
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="w-9" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {/* STEP 1: Camera */}
            {step === "camera" && (
              <motion.div
                key="camera"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col"
              >
                {/* Viewfinder */}
                <div className="flex-1 relative bg-black">
                  {camera.error ? (
                    <div className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center">
                      <Camera className="w-16 h-16 text-muted-foreground" />
                      <p className="text-muted-foreground text-sm">
                        {camera.error.message}
                      </p>
                      <Button
                        variant="outline"
                        onClick={camera.retry}
                        size="sm"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Try Again
                      </Button>
                    </div>
                  ) : (
                    <>
                      <video
                        ref={camera.videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <canvas ref={camera.canvasRef} className="hidden" />

                      {/* Viewfinder overlay */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-64 h-48 border-2 border-neon-cyan/60 rounded-xl relative">
                          <div className="absolute -top-0.5 -left-0.5 w-4 h-4 border-t-2 border-l-2 border-neon-cyan rounded-tl" />
                          <div className="absolute -top-0.5 -right-0.5 w-4 h-4 border-t-2 border-r-2 border-neon-cyan rounded-tr" />
                          <div className="absolute -bottom-0.5 -left-0.5 w-4 h-4 border-b-2 border-l-2 border-neon-cyan rounded-bl" />
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 border-b-2 border-r-2 border-neon-cyan rounded-br" />
                        </div>
                      </div>

                      {camera.isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                          <div className="w-8 h-8 rounded-full border-2 border-neon-cyan border-t-transparent animate-spin" />
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-6 p-6 bg-background">
                  {/* Upload from gallery */}
                  <button
                    type="button"
                    data-ocid="spot_flow.upload_button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-border flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="text-xs">Gallery</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />

                  {/* Capture button */}
                  <button
                    type="button"
                    data-ocid="spot_flow.capture_button"
                    onClick={handleCapture}
                    disabled={!camera.isActive}
                    className={cn(
                      "w-20 h-20 rounded-full border-4 border-neon-cyan",
                      "flex items-center justify-center",
                      "bg-neon-cyan/20 hover:bg-neon-cyan/30 transition-all",
                      "active:scale-95",
                      "disabled:opacity-40 disabled:cursor-not-allowed",
                      "shadow-glow-cyan",
                    )}
                  >
                    <div className="w-14 h-14 rounded-full bg-neon-cyan/40" />
                  </button>

                  {/* Switch camera */}
                  <button
                    type="button"
                    onClick={() => camera.switchCamera()}
                    className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-border flex items-center justify-center">
                      <RotateCcw className="w-5 h-5" />
                    </div>
                    <span className="text-xs">Flip</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Car Selection */}
            {step === "car" && (
              <motion.div
                key="car"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                className="h-full flex flex-col overflow-y-auto scroll-hide"
              >
                <div className="p-4 space-y-5 flex-1">
                  {/* Photo preview */}
                  {photoPreview && (
                    <div className="aspect-[16/9] rounded-xl overflow-hidden bg-surface-3">
                      <img
                        src={photoPreview}
                        alt="Captured"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Make select */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Make</Label>
                    <Select
                      value={selectedMake}
                      onValueChange={(v) => {
                        setSelectedMake(v);
                        setSelectedCarId("");
                      }}
                    >
                      <SelectTrigger
                        data-ocid="spot_flow.make_select"
                        className="bg-surface-3 border-border"
                      >
                        <SelectValue placeholder="Select make..." />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {carMakes.map((make) => (
                          <SelectItem key={make} value={make}>
                            {make}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Model select */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Model</Label>
                    <Select
                      value={selectedCarId}
                      onValueChange={setSelectedCarId}
                      disabled={!selectedMake}
                    >
                      <SelectTrigger
                        data-ocid="spot_flow.model_select"
                        className="bg-surface-3 border-border"
                      >
                        <SelectValue
                          placeholder={
                            selectedMake
                              ? "Select model..."
                              : "Select make first"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {filteredCars.map((car) => (
                          <SelectItem key={car.id} value={car.id}>
                            {car.model}{" "}
                            {car.generation ? `(${car.generation})` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Selected car preview */}
                  {selectedCar && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "p-4 rounded-xl border bg-surface-2 space-y-3",
                        RARITY_CONFIG[selectedCar.rarityTier].glowClass,
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-display font-bold text-lg">
                            {selectedCar.make} {selectedCar.model}
                          </p>
                          {selectedCar.generation && (
                            <p className="text-sm text-muted-foreground">
                              {selectedCar.generation}
                            </p>
                          )}
                          {selectedCar.engineType && (
                            <p className="text-sm text-muted-foreground">
                              {selectedCar.engineType}
                            </p>
                          )}
                        </div>
                        <RarityBadge tier={selectedCar.rarityTier} size="lg" />
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <Zap className="w-4 h-4 text-neon-cyan" />
                          <span className="text-sm font-mono font-bold text-neon-cyan">
                            +{selectedCar.baseXP.toString()} XP
                          </span>
                        </div>
                        <span className="text-muted-foreground text-xs">
                          base reward
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="p-4 border-t border-border">
                  <Button
                    onClick={() => setStep("location")}
                    disabled={!selectedCarId}
                    className="w-full bg-neon-cyan text-background font-bold hover:bg-neon-cyan/90"
                  >
                    Continue
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Location & Privacy */}
            {step === "location" && (
              <motion.div
                key="location"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                className="h-full flex flex-col overflow-y-auto scroll-hide"
              >
                <div className="p-4 space-y-5 flex-1">
                  {/* GPS */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">
                        GPS Location
                      </Label>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleGetLocation}
                        disabled={isGettingLocation}
                        className="text-xs border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan/10"
                      >
                        {isGettingLocation ? (
                          <div className="w-3 h-3 rounded-full border-2 border-neon-cyan border-t-transparent animate-spin mr-1.5" />
                        ) : (
                          "📍"
                        )}
                        {location ? "Re-detect" : "Detect"}
                      </Button>
                    </div>
                    {location && (
                      <p className="text-xs text-muted-foreground font-mono bg-surface-3 px-3 py-2 rounded-lg">
                        {location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°
                        (approximate)
                      </p>
                    )}
                  </div>

                  {/* City */}
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-sm font-medium">
                      City *
                    </Label>
                    <Input
                      id="city"
                      data-ocid="spot_flow.city_input"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Los Angeles"
                      className="bg-surface-3 border-border"
                    />
                  </div>

                  {/* Country */}
                  <div className="space-y-2">
                    <Label htmlFor="country" className="text-sm font-medium">
                      Country *
                    </Label>
                    <Input
                      id="country"
                      data-ocid="spot_flow.country_input"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. United States"
                      className="bg-surface-3 border-border"
                    />
                  </div>

                  {/* Public toggle */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-surface-3">
                    <div>
                      <p className="text-sm font-medium">Public Spot</p>
                      <p className="text-xs text-muted-foreground">
                        Show on feed and map
                      </p>
                    </div>
                    <Switch
                      data-ocid="spot_flow.public_switch"
                      checked={isPublic}
                      onCheckedChange={setIsPublic}
                      className="data-[state=checked]:bg-neon-cyan"
                    />
                  </div>

                  {/* Privacy note */}
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-neon-cyan/5 border border-neon-cyan/20">
                    <span className="text-neon-cyan text-xs mt-0.5">🔒</span>
                    <p className="text-xs text-muted-foreground">
                      Exact GPS coordinates are never stored. Only approximate
                      locations are shared.
                    </p>
                  </div>
                </div>

                <div className="p-4 border-t border-border">
                  <Button
                    data-ocid="spot_flow.submit_button"
                    onClick={handleSubmit}
                    disabled={
                      !city || !country || submitSpot.isPending || isUploading
                    }
                    className="w-full bg-neon-cyan text-background font-bold hover:bg-neon-cyan/90 h-12"
                  >
                    {isUploading || submitSpot.isPending ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full border-2 border-background border-t-transparent animate-spin" />
                        {isUploading
                          ? `Uploading ${uploadProgress}%...`
                          : "Submitting..."}
                      </div>
                    ) : (
                      <>
                        <Camera className="w-4 h-4 mr-2" />
                        Submit Spot
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: Result */}
            {step === "result" && result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center p-6 text-center overflow-y-auto scroll-hide"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 12, delay: 0.2 }}
                  className="text-6xl mb-4"
                >
                  🎯
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="font-display font-bold text-2xl text-foreground mb-1"
                >
                  Spotted!
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-muted-foreground text-sm mb-6"
                >
                  {result.car.make} {result.car.model} added to your collection
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="w-full space-y-4 mb-8"
                >
                  {/* Car card */}
                  <div
                    className={cn(
                      "p-4 rounded-xl border bg-surface-2 text-left",
                      RARITY_CONFIG[result.car.rarityTier].glowClass,
                    )}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <p className="font-display font-bold text-lg">
                        {result.car.make} {result.car.model}
                      </p>
                      <RarityBadge tier={result.car.rarityTier} size="md" />
                    </div>

                    {/* Rewards */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-surface-3 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-neon-cyan font-mono font-bold text-lg">
                          <Zap className="w-4 h-4" />+
                          {result.spot.xpAwarded.toString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          XP Earned
                        </p>
                      </div>
                      <div className="bg-surface-3 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-neon-gold font-mono font-bold text-lg">
                          <Star className="w-4 h-4" />+
                          {result.spot.gearsAwarded.toString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Gears Earned
                        </p>
                      </div>
                    </div>

                    {/* Bonuses */}
                    {result.spot.bonuses.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {result.spot.bonuses.map((bonus) => (
                          <span
                            key={bonus}
                            className="text-xs px-2 py-0.5 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30"
                          >
                            ⚡ {bonus}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="w-full flex gap-3"
                >
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      const text = `Just spotted a ${result.car.make} ${result.car.model} (${RARITY_CONFIG[result.car.rarityTier].label})! +${result.spot.xpAwarded} XP 🚗 #Spotted`;
                      if (navigator.share) {
                        navigator
                          .share({ title: "Spotted!", text })
                          .catch(() => {});
                      } else {
                        navigator.clipboard
                          .writeText(text)
                          .then(() => toast.success("Copied!"))
                          .catch(() => {});
                      }
                    }}
                  >
                    Share
                  </Button>
                  <Button
                    data-ocid="spot_flow.done_button"
                    className="flex-1 bg-neon-cyan text-background font-bold hover:bg-neon-cyan/90"
                    onClick={onClose}
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Done
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
}
