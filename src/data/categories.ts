import type { Category, CategorySlug } from "@/types/catalog";

export const CATEGORIES: Category[] = [
  {
    slug: "monster-trucks",
    name: "RC Monster Trucks",
    shortTitle: "Monster Trucks",
    tagline: "Oversized stance. High-clearance dominance.",
    description:
      "Deep-lugged tires, long-travel oil shocks, and reinforced chassis engineered to conquer rocky trails and backyard jumps.",
    editorialIntro:
      "Built around massive wheelbases and dramatic suspension travel, our Monster Truck showcase highlights rigs made for raw presence over rough ground.",
    heroImage: "/images/categories/monster-trucks.jpg",
    cardImage: "/images/categories/monster-trucks.jpg",
    accentLabel: "01 / Heavy Bash & Trail",
    terrainFocus: "Gravel, Mud, Ramps & Rough Ground",
    layoutVariant: "split-brutal",
  },
  {
    slug: "off-road",
    name: "RC Off-Road Cars",
    shortTitle: "Off-Road Cars",
    tagline: "Built for laterite dust and open dirt.",
    description:
      "Agile desert buggies and short-course trucks tuned for high-speed cornering across loose dirt, sand, and gravel tracks.",
    editorialIntro:
      "From wide-track buggies to trophy short-course silhouettes, Off-Road models balance suspension absorption with quick directional response.",
    heroImage: "/images/categories/off-road.jpg",
    cardImage: "/images/categories/off-road.jpg",
    accentLabel: "02 / Dirt & Baja Track",
    terrainFocus: "Red Dirt, Sand & Unpaved Trails",
    layoutVariant: "panoramic-dust",
  },
  {
    slug: "drift-cars",
    name: "RC Drift Cars",
    shortTitle: "Drift Cars",
    tagline: "Controlled angle. Precision tarmac balance.",
    description:
      "Low-slung street and widebody silhouettes designed for smooth sideways transitions on asphalt and polished indoor surfaces.",
    editorialIntro:
      "Inspired by street tuning and drift circuits, these chassis emphasize steering angle, weight transfer, and clean body styling.",
    heroImage: "/images/categories/drift-cars.jpg",
    cardImage: "/images/categories/drift-cars.jpg",
    accentLabel: "03 / Tarmac Sideways",
    terrainFocus: "Smooth Asphalt & Indoor Drift Tracks",
    layoutVariant: "asphalt-noir",
  },
  {
    slug: "racing-cars",
    name: "RC Racing Cars",
    shortTitle: "Racing Cars",
    tagline: "Low drag. Razor-sharp apex response.",
    description:
      "Aerodynamic touring and GT-inspired builds crafted for clean racing lines, predictable grip, and straight-line pace.",
    editorialIntro:
      "Every splitter, wing, and suspension geometry in the Racing Cars category focuses on asphalt composure and repeatable corner speed.",
    heroImage: "/images/categories/racing-cars.jpg",
    cardImage: "/images/categories/racing-cars.jpg",
    accentLabel: "04 / Circuit & Tarmac",
    terrainFocus: "Asphalt Circuits & Paved Open Lots",
    layoutVariant: "apex-telemetry",
  },
  {
    slug: "crawlers",
    name: "RC Crawlers",
    shortTitle: "Crawlers",
    tagline: "Slow torque. Technical boulder precision.",
    description:
      "High-articulation 4x4 trail rigs with scale overland details built to climb steep rock faces and technical woodland lines.",
    editorialIntro:
      "Crawling rewards patience and line choice. Expect locked-style traction geometry, beadlock wheel looks, and realistic scale bodywork.",
    heroImage: "/images/categories/crawlers.jpg",
    cardImage: "/images/categories/crawlers.jpg",
    accentLabel: "05 / Technical Trail",
    terrainFocus: "Granite Boulders, Roots & Steep Grades",
    layoutVariant: "rock-monolith",
  },
  {
    slug: "stunt-cars",
    name: "RC Stunt Cars",
    shortTitle: "Stunt Cars",
    tagline: "Big air. Wheelie bars and fearless landings.",
    description:
      "Punchy truggies and trick platforms built for ramp launches, wheelies, and playful high-energy driving sessions.",
    editorialIntro:
      "Designed for drivers who chase jumps, quick spins, and instant excitement, Stunt Cars pair protective geometry with responsive handling.",
    heroImage: "/images/categories/stunt-cars.jpg",
    cardImage: "/images/categories/stunt-cars.jpg",
    accentLabel: "06 / Ramp & Freestyle",
    terrainFocus: "Ramps, Parks & Open Hardpack",
    layoutVariant: "kinetic-angle",
  },
  {
    slug: "construction-toys",
    name: "RC Construction Toys",
    shortTitle: "Construction Toys",
    tagline: "Scale earthmoving. Working booms & tippers.",
    description:
      "Articulated RC excavators, heavy dump haulers, and front loaders built for realistic sandbox and backyard site operations.",
    editorialIntro:
      "Experience multi-channel boom control, tracked traction, and heavy-equipment realism with our RC Construction Toys showcase.",
    heroImage: "/images/categories/construction-toys.jpg",
    cardImage: "/images/categories/construction-toys.jpg",
    accentLabel: "07 / Heavy Earthmoving",
    terrainFocus: "Sandboxes, Gravel Yards & Indoor Sites",
    layoutVariant: "industrial-earth",
  },
  {
    slug: "rally-cars",
    name: "RC Rally Cars",
    shortTitle: "Rally Cars",
    tagline: "All-surface pace. Tarmac to loose gravel.",
    description:
      "Stage-ready RC rally machines and classic rally-raid rigs tuned for mixed-surface grip, dust slides, and nimble handling.",
    editorialIntro:
      "Bridging circuit speed and off-road travel, RC Rally Cars thrive where paved corners suddenly open onto gravel and dirt.",
    heroImage: "/images/categories/rally-cars.jpg",
    cardImage: "/images/categories/rally-cars.jpg",
    accentLabel: "08 / Mixed-Stage Rally",
    terrainFocus: "Gravel Stages, Dirt & Paved Hairpins",
    layoutVariant: "rally-gravel",
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((cat) => cat.slug === (slug as CategorySlug));
}
