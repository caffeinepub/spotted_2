import { type Car, RarityTier } from "../backend.d";

// Mock cars across all rarity tiers for the Spot flow car selector
export const MOCK_CARS: Car[] = [
  // Common
  {
    id: "car-001",
    make: "Toyota",
    model: "Camry",
    generation: "XV70",
    yearStart: BigInt(2018),
    yearEnd: BigInt(2024),
    rarityTier: RarityTier.common,
    baseXP: BigInt(50),
    category: "Sedan",
    engineType: "2.5L I4",
  },
  {
    id: "car-002",
    make: "Honda",
    model: "Civic",
    generation: "11th Gen",
    yearStart: BigInt(2022),
    rarityTier: RarityTier.common,
    baseXP: BigInt(55),
    category: "Sedan",
    engineType: "1.5L Turbo",
  },
  {
    id: "car-003",
    make: "Ford",
    model: "F-150",
    generation: "14th Gen",
    yearStart: BigInt(2021),
    rarityTier: RarityTier.common,
    baseXP: BigInt(50),
    category: "Truck",
    engineType: "3.5L V6 EcoBoost",
  },
  {
    id: "car-004",
    make: "Chevrolet",
    model: "Malibu",
    yearStart: BigInt(2019),
    rarityTier: RarityTier.common,
    baseXP: BigInt(45),
    category: "Sedan",
    engineType: "1.5L Turbo",
  },
  // Uncommon
  {
    id: "car-005",
    make: "BMW",
    model: "3 Series",
    generation: "G20",
    yearStart: BigInt(2019),
    rarityTier: RarityTier.uncommon,
    baseXP: BigInt(120),
    category: "Sedan",
    engineType: "2.0L Turbo",
  },
  {
    id: "car-006",
    make: "Mercedes-Benz",
    model: "C-Class",
    generation: "W206",
    yearStart: BigInt(2021),
    rarityTier: RarityTier.uncommon,
    baseXP: BigInt(130),
    category: "Sedan",
    engineType: "1.5L Mild Hybrid",
  },
  {
    id: "car-007",
    make: "Audi",
    model: "A4",
    generation: "B9",
    yearStart: BigInt(2016),
    rarityTier: RarityTier.uncommon,
    baseXP: BigInt(125),
    category: "Sedan",
    engineType: "2.0L TFSI",
  },
  {
    id: "car-008",
    make: "Volkswagen",
    model: "Golf GTI",
    generation: "Mk8",
    yearStart: BigInt(2020),
    rarityTier: RarityTier.uncommon,
    baseXP: BigInt(140),
    category: "Hot Hatch",
    engineType: "2.0L TSI",
  },
  // Rare
  {
    id: "car-009",
    make: "Porsche",
    model: "911",
    generation: "992",
    yearStart: BigInt(2019),
    rarityTier: RarityTier.rare,
    baseXP: BigInt(350),
    category: "Sports Car",
    engineType: "3.0L Flat-6",
  },
  {
    id: "car-010",
    make: "BMW",
    model: "M3",
    generation: "G80",
    yearStart: BigInt(2021),
    rarityTier: RarityTier.rare,
    baseXP: BigInt(380),
    category: "Sport Sedan",
    engineType: "3.0L S58",
  },
  {
    id: "car-011",
    make: "Ferrari",
    model: "Roma",
    yearStart: BigInt(2020),
    rarityTier: RarityTier.rare,
    baseXP: BigInt(500),
    category: "Grand Tourer",
    engineType: "3.9L V8",
  },
  {
    id: "car-012",
    make: "Lamborghini",
    model: "Huracán",
    generation: "EVO",
    yearStart: BigInt(2019),
    rarityTier: RarityTier.rare,
    baseXP: BigInt(480),
    category: "Supercar",
    engineType: "5.2L V10",
  },
  // Ultra Rare
  {
    id: "car-013",
    make: "Ferrari",
    model: "SF90 Stradale",
    yearStart: BigInt(2020),
    rarityTier: RarityTier.ultraRare,
    baseXP: BigInt(800),
    category: "Hybrid Supercar",
    engineType: "4.0L V8 Hybrid",
  },
  {
    id: "car-014",
    make: "Lamborghini",
    model: "Aventador SVJ",
    yearStart: BigInt(2018),
    yearEnd: BigInt(2021),
    rarityTier: RarityTier.ultraRare,
    baseXP: BigInt(850),
    category: "Supercar",
    engineType: "6.5L V12",
  },
  {
    id: "car-015",
    make: "McLaren",
    model: "765LT",
    yearStart: BigInt(2020),
    rarityTier: RarityTier.ultraRare,
    baseXP: BigInt(820),
    category: "Supercar",
    engineType: "4.0L M840T",
  },
  {
    id: "car-016",
    make: "Bugatti",
    model: "Chiron",
    yearStart: BigInt(2016),
    rarityTier: RarityTier.ultraRare,
    baseXP: BigInt(1200),
    category: "Hypercar",
    engineType: "8.0L W16",
  },
  // Legendary
  {
    id: "car-017",
    make: "Pagani",
    model: "Huayra Roadster BC",
    yearStart: BigInt(2019),
    yearEnd: BigInt(2021),
    rarityTier: RarityTier.legendary,
    baseXP: BigInt(2000),
    category: "Hypercar",
    engineType: "6.0L AMG V12",
  },
  {
    id: "car-018",
    make: "Koenigsegg",
    model: "Jesko",
    yearStart: BigInt(2020),
    rarityTier: RarityTier.legendary,
    baseXP: BigInt(2500),
    category: "Hypercar",
    engineType: "5.0L Twin-Turbo V8",
  },
  {
    id: "car-019",
    make: "Bugatti",
    model: "La Voiture Noire",
    yearStart: BigInt(2019),
    yearEnd: BigInt(2019),
    rarityTier: RarityTier.legendary,
    baseXP: BigInt(5000),
    category: "One-Off Hypercar",
    engineType: "8.0L W16",
  },
  {
    id: "car-020",
    make: "Ferrari",
    model: "Monza SP1",
    yearStart: BigInt(2018),
    yearEnd: BigInt(2019),
    rarityTier: RarityTier.legendary,
    baseXP: BigInt(3000),
    category: "Limited Series",
    engineType: "6.5L V12",
  },
];

export const CAR_MAKES = [...new Set(MOCK_CARS.map((c) => c.make))].sort();

export const RARITY_CONFIG = {
  [RarityTier.common]: {
    label: "Common",
    className: "rarity-badge-common",
    color: "#94a3b8",
    glowClass: "glow-common",
    multiplier: 1,
  },
  [RarityTier.uncommon]: {
    label: "Uncommon",
    className: "rarity-badge-uncommon",
    color: "oklch(0.72 0.19 145)",
    glowClass: "glow-uncommon",
    multiplier: 2.5,
  },
  [RarityTier.rare]: {
    label: "Rare",
    className: "rarity-badge-rare",
    color: "oklch(0.65 0.20 233)",
    glowClass: "glow-rare",
    multiplier: 7,
  },
  [RarityTier.ultraRare]: {
    label: "Ultra Rare",
    className: "rarity-badge-ultrarare",
    color: "oklch(0.65 0.25 295)",
    glowClass: "glow-ultrarare",
    multiplier: 17,
  },
  [RarityTier.legendary]: {
    label: "Legendary",
    className: "rarity-badge-legendary",
    color: "oklch(0.82 0.18 85)",
    glowClass: "glow-legendary animate-legendary",
    multiplier: 50,
  },
} as const;

export const LEVEL_TITLES = [
  { min: 1, max: 10, title: "Rookie" },
  { min: 11, max: 20, title: "Spotter" },
  { min: 21, max: 30, title: "Hunter" },
  { min: 31, max: 40, title: "Expert" },
  { min: 41, max: 50, title: "Legend" },
];

export function getLevelTitle(level: number): string {
  const tier = LEVEL_TITLES.find((t) => level >= t.min && level <= t.max);
  return tier?.title ?? "Legend";
}

export function getXPForLevel(level: number): number {
  return level * 1000;
}

export function getXPProgress(xp: number, level: number): number {
  const levelXP = getXPForLevel(level);
  const prevLevelXP = getXPForLevel(level - 1);
  const progress = ((xp - prevLevelXP) / (levelXP - prevLevelXP)) * 100;
  return Math.min(100, Math.max(0, progress));
}

export const MOCK_CHALLENGES = {
  daily: [
    {
      id: "d1",
      title: "Spot 3 cars today",
      progress: 1,
      total: 3,
      reward: "150 XP",
    },
    {
      id: "d2",
      title: "Spot a Rare car",
      progress: 0,
      total: 1,
      reward: "500 XP + Rare Badge",
    },
    {
      id: "d3",
      title: "Spot a European brand",
      progress: 2,
      total: 3,
      reward: "200 XP",
    },
  ],
  weekly: [
    {
      id: "w1",
      title: "Spot 10 different makes",
      progress: 4,
      total: 10,
      reward: "1000 XP",
    },
    {
      id: "w2",
      title: "Spot a Legendary car",
      progress: 0,
      total: 1,
      reward: "5000 XP + Legend Badge",
    },
    {
      id: "w3",
      title: "Get 50 likes on your spots",
      progress: 22,
      total: 50,
      reward: "800 XP",
    },
  ],
};
