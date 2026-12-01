import type { Customizations } from "./customize";
import { isMinor, tasksForDay } from "./plan";
import type { AreaId, Budget, Profile } from "./types";
import { PLAN_LENGTH } from "./types";

export interface ShoppingItem {
  id: string;
  area: AreaId;
  name: string;
  why: string;
  /** Rough price range in USD for the user's budget tier. */
  price: [number, number];
  essential: boolean;
}

type Range = [number, number];
const tiers = (low: Range, medium: Range, high: Range): Record<Budget, Range> => ({ low, medium, high });

interface Product {
  id: string;
  area: AreaId;
  name: (p: Profile) => string;
  why: string;
  price: Record<Budget, Range>;
  essential: boolean;
}

const oily = (p: Profile) => p.skinType === "oily" || p.skinType === "combination";

const PRODUCTS: Record<string, Product> = {
  cleanser: {
    id: "cleanser",
    area: "skin",
    name: (p) => (oily(p) ? "Gel or foaming cleanser" : "Gentle cream cleanser, fragrance-free"),
    why: "Removes sunscreen, oil and dirt without stripping your skin.",
    price: tiers([6, 10], [10, 16], [16, 30]),
    essential: true,
  },
  moisturizer: {
    id: "moisturizer",
    area: "skin",
    name: (p) => (oily(p) ? "Lightweight gel moisturizer" : "Cream moisturizer"),
    why: "Keeps your skin barrier healthy, morning and night.",
    price: tiers([8, 14], [14, 22], [22, 40]),
    essential: true,
  },
  spf: {
    id: "spf",
    area: "skin",
    name: () => "Broad-spectrum sunscreen, SPF 30 or higher",
    why: "The single best product for clear, younger-looking skin.",
    price: tiers([8, 14], [14, 22], [22, 40]),
    essential: true,
  },
  bha: {
    id: "bha",
    area: "skin",
    name: () => "2% salicylic acid (BHA) liquid or serum",
    why: "Clears pores and calms breakouts. Starts in week 2 of your plan.",
    price: tiers([7, 12], [12, 20], [20, 35]),
    essential: true,
  },
  retinol: {
    id: "retinol",
    area: "skin",
    name: () => "Retinol serum (0.2–0.5%) or adapalene 0.1% gel",
    why: "Smooths texture and fades marks. Starts slowly in week 2.",
    price: tiers([9, 15], [15, 25], [25, 50]),
    essential: true,
  },
  niacinamide: {
    id: "niacinamide",
    area: "skin",
    name: () => "Niacinamide serum (5–10%)",
    why: "Evens out tone and dark spots, and controls oil.",
    price: tiers([6, 10], [10, 18], [18, 35]),
    essential: true,
  },
  pillowcase: {
    id: "pillowcase",
    area: "skin",
    name: () => "A spare pillowcase or two",
    why: "Lets you swap to a clean one every week without waiting on laundry.",
    price: tiers([6, 10], [10, 20], [20, 40]),
    essential: false,
  },
  floss: {
    id: "floss",
    area: "teeth",
    name: () => "Dental floss",
    why: "Cleans where brushing can't reach, for fresher breath.",
    price: tiers([2, 4], [3, 5], [4, 8]),
    essential: true,
  },
  tongue: {
    id: "tongue",
    area: "teeth",
    name: () => "Tongue scraper",
    why: "Removes the main cause of bad breath in seconds.",
    price: tiers([3, 6], [5, 8], [6, 12]),
    essential: true,
  },
  whitening: {
    id: "whitening",
    area: "teeth",
    name: () => "Enamel-safe whitening strips",
    why: "Optional. Lifts surface stains in about two weeks.",
    price: tiers([20, 30], [30, 45], [40, 60]),
    essential: false,
  },
  shampoo: {
    id: "shampoo",
    area: "hair",
    name: (p) =>
      p.hairConcerns.includes("dandruff")
        ? "Anti-dandruff shampoo (zinc pyrithione or ketoconazole), plus conditioner"
        : p.hairType === "curly" || p.hairType === "coily"
          ? "Sulfate-free shampoo and a rich conditioner"
          : "Shampoo and conditioner for your hair type",
    why: "Your plan sets a wash schedule that suits your hair.",
    price: tiers([6, 12], [12, 24], [24, 50]),
    essential: true,
  },
  styling: {
    id: "styling",
    area: "hair",
    name: (p) =>
      ({
        straight: "Matte paste or clay (short hair) or texture spray (longer hair)",
        wavy: "Sea-salt spray or light styling cream",
        curly: "Curl cream or leave-in conditioner",
        coily: "Leave-in conditioner and a sealing cream or butter",
      })[p.hairType],
    why: "One product, used daily, is what makes a haircut look finished.",
    price: tiers([6, 12], [12, 22], [22, 35]),
    essential: true,
  },
  frizz: {
    id: "frizz",
    area: "hair",
    name: () => "Leave-in conditioner or a light hair oil",
    why: "Seals the ends so frizz settles down.",
    price: tiers([6, 10], [10, 18], [18, 35]),
    essential: true,
  },
  trimmer: {
    id: "trimmer",
    area: "grooming",
    name: () => "Beard trimmer with length guards",
    why: "Keeps your facial hair even and your lines sharp between barber visits.",
    price: tiers([20, 30], [30, 50], [50, 90]),
    essential: true,
  },
  beardOil: {
    id: "beardOil",
    area: "grooming",
    name: () => "Beard oil or balm, and a comb",
    why: "Stops itch and flakes and keeps the beard soft.",
    price: tiers([8, 12], [12, 20], [20, 35]),
    essential: true,
  },
  razor: {
    id: "razor",
    area: "grooming",
    name: () => "Razor with fresh blades and shaving gel",
    why: "A sharp blade means less irritation and fewer bumps.",
    price: tiers([8, 14], [14, 25], [25, 50]),
    essential: true,
  },
  tweezers: {
    id: "tweezers",
    area: "grooming",
    name: () => "Slanted tweezers",
    why: "For tidying stray brow hairs only.",
    price: tiers([3, 6], [6, 12], [12, 25]),
    essential: true,
  },
  nails: {
    id: "nails",
    area: "grooming",
    name: () => "Nail clippers and a file",
    why: "Short, clean nails every week.",
    price: tiers([3, 6], [6, 12], [12, 20]),
    essential: true,
  },
  bottle: {
    id: "bottle",
    area: "nutrition",
    name: () => "A reusable water bottle",
    why: "Keeping water in sight is the easiest way to drink enough.",
    price: tiers([5, 10], [10, 20], [20, 40]),
    essential: false,
  },
  scent: {
    id: "scent",
    area: "style",
    name: () => "Fragrance samples or a discovery set",
    why: "Test a few on your skin before buying a full bottle.",
    price: tiers([5, 15], [15, 30], [30, 60]),
    essential: false,
  },
  tailoring: {
    id: "tailoring",
    area: "style",
    name: () => "One basic that fits perfectly, or a tailoring fix",
    why: "Fit beats brand. One great-fitting piece upgrades every outfit.",
    price: tiers([10, 30], [30, 70], [70, 150]),
    essential: false,
  },
};

/** Which products each plan task needs. */
const TASK_PRODUCTS: Record<string, (p: Profile) => string[]> = {
  "skin-cleanse-am": () => ["cleanser"],
  "skin-cleanse-pm": () => ["cleanser"],
  "skin-moisturize-am": () => ["moisturizer"],
  "skin-moisturize-pm": () => ["moisturizer"],
  "skin-spf": () => ["spf"],
  "skin-bha": () => ["bha"],
  "skin-retinoid": () => ["retinol"],
  "skin-niacinamide": () => ["niacinamide"],
  "skin-pillowcase": () => ["pillowcase"],
  "teeth-brush": () => ["floss"],
  "teeth-tongue": () => ["tongue"],
  "teeth-whitening": () => ["whitening"],
  "hair-wash": () => ["shampoo"],
  "hair-style": () => ["styling"],
  "hair-frizz": () => ["frizz"],
  "groom-beard-oil": () => ["beardOil", "trimmer"],
  "groom-beard-trim": () => ["trimmer"],
  "groom-stubble": () => ["trimmer"],
  "groom-shave": () => ["razor"],
  "groom-brows": () => ["tweezers"],
  "groom-nails": () => ["nails"],
  water: () => ["bottle"],
  "style-scent": () => ["scent"],
  "style-upgrade": () => ["tailoring"],
};

/** Everything the user's 30-day plan calls for, in plan order, with prices for their budget. */
export function shoppingList(p: Profile, c?: Customizations): ShoppingItem[] {
  const hidden = new Set(c?.hidden ?? []);
  const ids: string[] = [];
  for (let day = 1; day <= PLAN_LENGTH; day++) {
    for (const task of tasksForDay(p, day)) {
      if (hidden.has(task.id)) continue;
      for (const id of TASK_PRODUCTS[task.id]?.(p) ?? []) if (!ids.includes(id)) ids.push(id);
    }
  }
  return ids
    .map((id) => PRODUCTS[id])
    // The plan already leaves these out for under-18s; double-check so the list can never suggest them.
    .filter((prod) => !(isMinor(p) && (prod.id === "retinol" || prod.id === "whitening")))
    .map((prod) => ({
      id: prod.id,
      area: prod.area,
      name: prod.name(p),
      why: prod.why,
      price: prod.price[p.budget],
      essential: prod.essential,
    }));
}

/** Sum of price ranges for the given items. */
export function totalCost(items: ShoppingItem[]): [number, number] {
  return items.reduce<[number, number]>((sum, i) => [sum[0] + i.price[0], sum[1] + i.price[1]], [0, 0]);
}
