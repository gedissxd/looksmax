import { AREA_INFO, TIPS } from "./content";
import type { AreaId, FocusArea, Milestone, Profile, Task, Tip } from "./types";
import { PLAN_LENGTH } from "./types";

type CoachArea = Exclude<AreaId, "progress" | "custom">;

/** Order used to break ties: higher-impact areas first. */
const TIE_ORDER: CoachArea[] = [
  "skin",
  "body",
  "sleep",
  "hair",
  "style",
  "grooming",
  "nutrition",
  "confidence",
  "posture",
  "teeth",
];

export const isMinor = (p: Profile) => p.age < 18;

function areaScores(p: Profile): Record<CoachArea, number> {
  const goal = (g: Profile["goals"][number]) => p.goals.includes(g);
  const changingBody = p.bodyGoal !== "maintain";
  return {
    skin: 7 + (goal("skin") ? 4 : 0) + (p.skinConcerns.length ? 2 : 0),
    sleep: 6 + (p.skinConcerns.includes("dark-circles") ? 2 : 0),
    body: 5 + (goal("body") ? 4 : 0) + (changingBody ? 2 : 0),
    nutrition:
      4 +
      (changingBody ? 2 : 0) +
      (goal("body") ? 1 : 0) +
      (p.skinConcerns.some((c) => c === "acne" || c === "dullness") ? 1 : 0),
    hair: 5 + (goal("hair") ? 4 : 0) + (p.hairConcerns.length ? 1 : 0),
    grooming:
      4 +
      (goal("grooming") ? 4 : 0) +
      (p.facialHair === "beard" || p.facialHair === "stubble" ? 1 : 0),
    style: 5 + (goal("style") ? 4 : 0),
    posture: 3 + (goal("confidence") ? 3 : 0),
    confidence: 3 + (goal("confidence") ? 4 : 0),
    teeth: 3,
  };
}

/** The five changes with the biggest payoff for this person, best first. */
export function focusAreas(p: Profile): FocusArea[] {
  const scores = areaScores(p);
  return [...TIE_ORDER]
    .sort((a, b) => scores[b] - scores[a] || TIE_ORDER.indexOf(a) - TIE_ORDER.indexOf(b))
    .slice(0, 5)
    .map((id) => ({
      id,
      title: AREA_INFO[id].title,
      why: AREA_INFO[id].why(p),
      spend: AREA_INFO[id].spend[p.budget],
    }));
}

/** How many focus areas get daily extras, based on the time the user has. */
function activeAreas(p: Profile): Set<AreaId> {
  const count = p.minutes === 10 ? 3 : p.minutes === 20 ? 4 : 5;
  return new Set(focusAreas(p).slice(0, count).map((a) => a.id));
}

export const weekOf = (day: number) => Math.min(4, Math.ceil(day / 7));
/** 0–6, the position of the day inside its plan week. */
const dayOfWeek = (day: number) => (day - 1) % 7;

function skinTasks(p: Profile, day: number, extras: boolean): Task[] {
  const week = weekOf(day);
  const dow = dayOfWeek(day);
  const t: Task[] = [];
  const oily = p.skinType === "oily" || p.skinType === "combination";
  const dry = p.skinType === "dry" || p.skinType === "sensitive";

  t.push({
    id: "skin-cleanse-am",
    slot: "am",
    area: "skin",
    title: dry ? "Rinse face with lukewarm water" : "Wash face with a gentle cleanser",
    detail: dry
      ? "Dry and sensitive skin often does better without cleanser in the morning."
      : oily
        ? "A gel or foaming cleanser. 30 seconds, then pat dry."
        : "A gentle, fragrance-free cleanser. 30 seconds, then pat dry.",
  });

  if (extras && week >= 2 && p.skinConcerns.some((c) => c === "dark-spots" || c === "dullness")) {
    t.push({
      id: "skin-niacinamide",
      slot: "am",
      area: "skin",
      title: "Apply niacinamide serum",
      detail: "A few drops before moisturizer. Evens tone and calms oil over 6–8 weeks.",
    });
  }

  if (extras && p.skinConcerns.includes("dark-circles")) {
    t.push({
      id: "skin-cold-eyes",
      slot: "am",
      area: "skin",
      title: "Cool your under-eyes for 1 minute",
      detail: "Chilled spoons or a cold compress reduce morning puffiness. Sleep does the rest.",
    });
  }

  t.push({
    id: "skin-moisturize-am",
    slot: "am",
    area: "skin",
    title: "Moisturize",
    detail: oily
      ? "A lightweight gel moisturizer. Oily skin still needs it."
      : "A cream moisturizer while skin is still slightly damp.",
  });
  t.push({
    id: "skin-spf",
    slot: "am",
    area: "skin",
    title: "Apply SPF 30+ sunscreen",
    detail: "Two finger-lengths for face and neck. Every day, even when it's cloudy.",
  });

  t.push({
    id: "skin-cleanse-pm",
    slot: "pm",
    area: "skin",
    title: "Wash off the day",
    detail: "Cleanse to remove sunscreen, oil and dirt. Lukewarm water, not hot.",
  });

  if (extras && week >= 2) {
    const sensitive = p.skinType === "sensitive";
    if (p.skinConcerns.includes("acne")) {
      const nights =
        week === 2 ? (sensitive ? [0, 3] : [0, 2, 4]) : week === 3 && sensitive ? [0, 2, 4] : [0, 2, 4, 6];
      if (nights.includes(dow)) {
        t.push({
          id: "skin-bha",
          slot: "pm",
          area: "skin",
          title: "Apply 2% salicylic acid (BHA)",
          detail:
            "A thin layer on dry skin after cleansing. If it stings or peels, skip a night and go slower.",
        });
      }
    }
    if (!isMinor(p) && p.skinConcerns.some((c) => c === "texture" || c === "dark-spots")) {
      const nights = week === 2 ? [1, 5] : [1, 3, 5];
      if (nights.includes(dow)) {
        t.push({
          id: "skin-retinoid",
          slot: "pm",
          area: "skin",
          title: "Apply a pea-sized amount of retinol",
          detail:
            "On dry skin, then moisturizer on top. Start slow; mild dryness is normal, burning isn't. Always wear SPF the next day.",
        });
      }
    }
  }

  t.push({
    id: "skin-moisturize-pm",
    slot: "pm",
    area: "skin",
    title: "Moisturize",
    detail: "Seal everything in. Use a slightly richer cream at night if your skin feels tight.",
  });

  if (extras && p.skinConcerns.includes("acne") && dow === 6) {
    t.push({
      id: "skin-pillowcase",
      slot: "anytime",
      area: "skin",
      title: "Change your pillowcase",
      detail: "Oil and bacteria build up. Fresh pillowcase once a week, or flip it midweek.",
    });
  }
  return t;
}

function bodyTasks(p: Profile, day: number): Task[] {
  const week = weekOf(day);
  const dow = dayOfWeek(day);
  const minor = isMinor(p);
  const t: Task[] = [];

  const splitDays = p.bodyGoal === "build-muscle" && p.experience !== "new";
  const trainingDays = splitDays ? [0, 1, 3, 4] : [0, 2, 4];
  const progress = week >= 2 ? " Beat last week by one rep or a little weight." : "";
  const where =
    p.experience === "new"
      ? "Learn the movements with light weight or bodyweight."
      : "Leave 1–2 reps in the tank on each set.";

  if (trainingDays.includes(dow)) {
    if (splitDays) {
      const upper = dow === 0 || dow === 3;
      t.push({
        id: upper ? "body-upper" : "body-lower",
        slot: "anytime",
        area: "body",
        title: upper ? "Upper-body workout" : "Lower-body workout",
        detail:
          (upper
            ? "Bench or push-ups, rows, overhead press, pull-ups or pulldowns, lateral raises. 3 sets of 8–12."
            : "Squats, Romanian deadlifts, lunges, calf raises, planks. 3 sets of 8–12.") +
          " " +
          where +
          progress,
      });
    } else {
      t.push({
        id: "body-fullbody",
        slot: "anytime",
        area: "body",
        title: "Full-body workout, about 40 minutes",
        detail:
          "Squats, push-ups or bench, rows, lunges, plank. 3 sets of 8–12. " + where + progress,
      });
    }
  }

  if (p.bodyGoal === "lose-fat" || !trainingDays.includes(dow)) {
    const steps = p.bodyGoal === "lose-fat" ? [7000, 8000, 9000, 10000][week - 1] : 7000;
    t.push({
      id: "body-steps",
      slot: "anytime",
      area: "body",
      title: `Walk ${steps.toLocaleString("en-US")} steps`,
      detail: "Split it up: a walk after meals counts. Your phone tracks steps automatically.",
    });
  }

  if (p.bodyGoal !== "maintain") {
    t.push({
      id: "body-protein",
      slot: "anytime",
      area: "body",
      title: minor ? "Have protein with every meal" : "Hit your protein target",
      detail: minor
        ? "Eggs, milk, yogurt, chicken, fish, beans or tofu. You're still growing, so eat enough."
        : "About 1.6 g per kg of bodyweight (0.7 g per lb), spread over your meals.",
    });
  }

  if (!minor && p.bodyGoal === "lose-fat" && day === 2) {
    t.push({
      id: "body-calories",
      slot: "anytime",
      area: "body",
      title: "Set a gentle calorie target",
      detail:
        "Use a TDEE calculator to estimate your maintenance calories, then eat about 300–500 below. Aim to lose about 0.5 kg (1 lb) a week. Faster costs muscle and looks worse.",
    });
  }
  return t;
}

function hairTasks(p: Profile, day: number): Task[] {
  const dow = dayOfWeek(day);
  const t: Task[] = [];
  const styling: Record<Profile["hairType"], string> = {
    straight:
      "Towel-dry, then a pea-sized amount of matte paste or clay for short hair, or a light texture spray for longer hair.",
    wavy: "Sea-salt spray or a light cream on damp hair, then air-dry or diffuse. Don't brush once dry.",
    curly: "Leave-in conditioner or curl cream on soaking-wet hair, scrunch, and let it dry without touching.",
    coily:
      "Leave-in conditioner, then a cream or butter to seal in moisture. Define with your fingers or a brush.",
  };
  t.push({ id: "hair-style", slot: "am", area: "hair", title: "Style your hair", detail: styling[p.hairType] });

  const oilyScalp = p.hairConcerns.includes("oily-scalp");
  const washDays =
    p.hairType === "straight" || oilyScalp
      ? [0, 2, 4, 6]
      : p.hairType === "wavy"
        ? [0, 3, 5]
        : [0, 4];
  if (washDays.includes(dow)) {
    const dandruff = p.hairConcerns.includes("dandruff") && (dow === 0 || dow === washDays[1]);
    t.push({
      id: "hair-wash",
      slot: "anytime",
      area: "hair",
      title: dandruff ? "Wash with anti-dandruff shampoo" : "Shampoo and condition",
      detail: dandruff
        ? "Zinc pyrithione or ketoconazole shampoo. Leave it on your scalp for 3–5 minutes before rinsing."
        : p.hairType === "curly" || p.hairType === "coily"
          ? "Sulfate-free shampoo, then lots of conditioner. Rinse with cool water."
          : "Shampoo the scalp, condition the ends.",
    });
  }

  if (p.hairConcerns.includes("frizz")) {
    t.push({
      id: "hair-frizz",
      slot: "am",
      area: "hair",
      title: "Seal the ends with leave-in or a drop of oil",
      detail: "Frizz is thirsty hair. Use a microfiber towel or old T-shirt instead of a rough towel.",
    });
  }

  if (day === 3) {
    t.push({
      id: "hair-cut",
      slot: "anytime",
      area: "hair",
      title: "Book a haircut that suits your face shape",
      detail:
        "Save 2–3 photos of cuts on people with your hair type. Ask the barber or stylist what works with your face shape and hairline.",
    });
  }
  if (day === 2 && p.hairConcerns.includes("thinning")) {
    t.push({
      id: "hair-doctor",
      slot: "anytime",
      area: "hair",
      title: isMinor(p)
        ? "Talk to a parent and a doctor about your hair thinning"
        : "Book a doctor or dermatologist visit about thinning",
      detail: "Treatments work best when started early. A professional can tell you what's causing it.",
    });
  }
  return t;
}

function groomingTasks(p: Profile, day: number): Task[] {
  const dow = dayOfWeek(day);
  const t: Task[] = [];
  if (p.facialHair === "beard") {
    t.push({
      id: "groom-beard-oil",
      slot: "am",
      area: "grooming",
      title: "Beard oil or balm, then comb",
      detail: "A few drops worked into the skin underneath stops itch and flakes.",
    });
    if (dow === 6) {
      t.push({
        id: "groom-beard-trim",
        slot: "anytime",
        area: "grooming",
        title: "Trim beard and clean up the lines",
        detail: "Neckline about two fingers above your Adam's apple. Keep the cheek line natural.",
      });
    }
  } else if (p.facialHair === "stubble" && (dow === 2 || dow === 6)) {
    t.push({
      id: "groom-stubble",
      slot: "am",
      area: "grooming",
      title: "Trim stubble to an even length",
      detail: "Use the same guard each time and clean up the neckline.",
    });
  } else if (p.facialHair === "clean-shaven" && [0, 2, 4].includes(dow)) {
    t.push({
      id: "groom-shave",
      slot: "am",
      area: "grooming",
      title: "Shave",
      detail: "After a warm shower, with the grain, sharp blade. Moisturize after.",
    });
  }
  if (day === 5) {
    t.push({
      id: "groom-brows",
      slot: "anytime",
      area: "grooming",
      title: "Tidy your eyebrows",
      detail:
        "Remove only the stray hairs between and under the brows. Don't change the shape. If unsure, get them threaded or waxed.",
    });
  }
  if (dow === 5) {
    t.push({
      id: "groom-nails",
      slot: "anytime",
      area: "grooming",
      title: "Trim and clean your nails",
      detail: "Short, straight across, then smooth the edges.",
    });
  }
  return t;
}

const STYLE_ONE_OFFS: Record<number, Omit<Task, "slot" | "area">> = {
  4: {
    id: "style-audit",
    title: "Wardrobe audit: remove anything that doesn't fit",
    detail:
      "Shoulder seams at your shoulder, sleeves ending at the wrist, trousers not pooling at the ankle. Donate or tailor the rest.",
  },
  11: {
    id: "style-colors",
    title: "Find your best colors",
    detail:
      "Hold different tops near your face in daylight. Keep the colors that make your skin look clear and even.",
  },
  15: {
    id: "style-upgrade",
    title: "Get one basic that fits perfectly",
    detail: "A plain tee, an overshirt or jeans in your exact size. A small tailoring fix often beats buying new.",
  },
  20: {
    id: "style-outfits",
    title: "Plan 3 go-to outfits",
    detail: "One casual, one smart-casual, one for going out. Take a photo of each so you can reach for them.",
  },
  24: {
    id: "style-scent",
    title: "Find a signature scent",
    detail: "Test samples on your skin, not paper, and wait an hour. One or two sprays is enough.",
  },
};

function styleTasks(day: number): Task[] {
  const t: Task[] = [
    {
      id: "style-layout",
      slot: "pm",
      area: "style",
      title: "Lay out tomorrow's outfit",
      detail: "Clean, ironed, fits well. Takes two minutes and saves the morning rush.",
    },
  ];
  const oneOff = STYLE_ONE_OFFS[day];
  if (oneOff) t.push({ ...oneOff, slot: "anytime", area: "style" });
  return t;
}

function confidenceTasks(day: number): Task[] {
  const t: Task[] = [
    {
      id: "conf-eye-contact",
      slot: "anytime",
      area: "confidence",
      title: "Make eye contact and smile with 3 people",
      detail: "The cashier counts. It gets easier every day.",
    },
  ];
  if (weekOf(day) >= 2) {
    t.push({
      id: "conf-speak-up",
      slot: "anytime",
      area: "confidence",
      title: "Speak up once when you'd normally stay quiet",
      detail: "In class, at work or with friends. Say it a little slower than feels natural.",
    });
  }
  if (day === 13) {
    t.push({
      id: "conf-photos",
      slot: "anytime",
      area: "confidence",
      title: "Find your best photo angle",
      detail:
        "Take 10 photos facing a window, camera at eye level or a little above. Try both sides and pick your favorite.",
    });
  }
  return t;
}

function teethTasks(p: Profile, day: number): Task[] {
  const t: Task[] = [
    {
      id: "teeth-tongue",
      slot: "am",
      area: "teeth",
      title: "Scrape your tongue",
      detail: "Back to front, a few passes. It's the main cause of bad breath.",
    },
  ];
  if (day === 6) {
    t.push({
      id: "teeth-dentist",
      slot: "anytime",
      area: "teeth",
      title: "Book a dental check-up if it's been over 6 months",
      detail: "A professional cleaning removes stains that brushing can't.",
    });
  }
  if (day === 16 && !isMinor(p) && p.budget !== "low") {
    t.push({
      id: "teeth-whitening",
      slot: "anytime",
      area: "teeth",
      title: "Optional: start enamel-safe whitening strips",
      detail: "Follow the box exactly, and stop if your teeth get sensitive.",
    });
  }
  return t;
}

/** Every task for one day of the plan (day 1–30), in display order. */
export function tasksForDay(p: Profile, day: number): Task[] {
  const active = activeAreas(p);
  const minor = isMinor(p);
  const tasks: Task[] = [];

  tasks.push(...skinTasks(p, day, active.has("skin")));

  tasks.push({
    id: "teeth-brush",
    slot: "pm",
    area: "teeth",
    title: "Brush for 2 minutes and floss",
    detail: "Floss first, then brush. Morning brushing too, of course.",
  });
  tasks.push({
    id: "sleep-wind-down",
    slot: "pm",
    area: "sleep",
    title: "Screens off 30 minutes before bed",
    detail: "Read, stretch or prep tomorrow instead. Your sleep and skin will both show it.",
  });
  tasks.push({
    id: "sleep-hours",
    slot: "anytime",
    area: "sleep",
    title: minor ? "Sleep 8–10 hours" : "Sleep 7–9 hours",
    detail: "Count back from your wake-up time to set a lights-out time.",
  });
  tasks.push({
    id: "water",
    slot: "anytime",
    area: "nutrition",
    title: "Drink 6–8 glasses of water",
    detail: "Keep a bottle where you can see it. More if you train or it's hot.",
  });

  if (active.has("sleep")) {
    tasks.push({
      id: "sleep-daylight",
      slot: "am",
      area: "sleep",
      title: "Get 10 minutes of daylight",
      detail: "Within an hour of waking. It sets your body clock so you sleep better tonight.",
    });
  }
  if (active.has("body")) tasks.push(...bodyTasks(p, day));
  if (active.has("nutrition")) {
    tasks.push({
      id: "nutrition-plants",
      slot: "anytime",
      area: "nutrition",
      title: "Eat 5 portions of fruit and vegetables",
      detail: "A portion is about a handful. Frozen counts.",
    });
    if (!active.has("body") || p.bodyGoal === "maintain") {
      tasks.push({
        id: "body-protein",
        slot: "anytime",
        area: "nutrition",
        title: "Have protein with every meal",
        detail: "Eggs, yogurt, chicken, fish, beans or tofu.",
      });
    }
    tasks.push({
      id: "nutrition-drinks",
      slot: "anytime",
      area: "nutrition",
      title: "Swap sugary drinks for water",
      detail: "Sparkling water, tea or sugar-free drinks are fine.",
    });
  }
  if (active.has("hair")) tasks.push(...hairTasks(p, day));
  if (active.has("grooming")) tasks.push(...groomingTasks(p, day));
  if (active.has("style")) tasks.push(...styleTasks(day));
  if (active.has("posture")) {
    tasks.push({
      id: "posture-reset",
      slot: "anytime",
      area: "posture",
      title: "2-minute posture reset",
      detail: "10 chin tucks, 10 wall angels, 30-second doorway chest stretch.",
    });
  }
  if (active.has("confidence")) tasks.push(...confidenceTasks(day));
  if (active.has("teeth")) tasks.push(...teethTasks(p, day));

  if (day === 1) {
    tasks.push({
      id: "progress-before",
      slot: "anytime",
      area: "progress",
      title: "Take your before photos",
      detail: "Front and side, same spot, natural daylight, relaxed face. You'll retake them on day 30.",
    });
  }
  if (day === 7 || day === 14 || day === 21) {
    tasks.push({
      id: "progress-checkin",
      slot: "anytime",
      area: "progress",
      title: "Weekly check-in",
      detail: "Drop anything that irritates your skin, keep what's working, and look at how far you've come.",
    });
  }
  if (day === PLAN_LENGTH) {
    tasks.push({
      id: "progress-after",
      slot: "anytime",
      area: "progress",
      title: "Take your after photos",
      detail: "Same spot, light and angles as day 1. Put them side by side.",
    });
  }

  // Keep the first occurrence of any id so a task never appears twice.
  const seen = new Set<string>();
  return tasks.filter((task) => (seen.has(task.id) ? false : (seen.add(task.id), true)));
}

/** One tip per day, rotating through the user's focus areas. */
export function tipForDay(p: Profile, day: number): Tip {
  const areas = focusAreas(p).map((a) => a.id);
  const pools = areas.map((id) => TIPS.filter((t) => t.area === id));
  const rotation: Tip[] = [];
  const longest = Math.max(...pools.map((pool) => pool.length));
  for (let i = 0; i < longest; i++) {
    for (const pool of pools) if (pool[i]) rotation.push(pool[i]);
  }
  return rotation[(day - 1) % rotation.length];
}

/** What the user can realistically expect, week by week. */
export function milestones(p: Profile): Milestone[] {
  const areas = new Set(focusAreas(p).map((a) => a.id));
  const minor = isMinor(p);
  const w1 = ["Your morning and evening routine runs on autopilot."];
  const w2: string[] = [];
  const w4: string[] = [];

  if (areas.has("skin")) {
    w2.push("Skin feels calmer and more balanced. New products have been introduced slowly.");
    w4.push("The first visible change in skin clarity. Full results take 8–12 weeks, so keep going.");
  }
  if (areas.has("sleep")) w2.push("Less morning puffiness, with brighter eyes from steady sleep.");
  if (areas.has("body")) {
    w1.push("Training days are locked into your week.");
    if (p.bodyGoal === "lose-fat" && !minor) w4.push("About 1–2 kg (2–4 lb) lost at a pace you can keep.");
    else if (p.bodyGoal === "build-muscle") w4.push("Your lifts go up week after week.");
    else w4.push("More energy and a stronger, more upright posture.");
  }
  if (areas.has("hair")) w1.push("A fresh cut that suits you, and a styling routine under 2 minutes.");
  if (areas.has("grooming")) w1.push("Brows, nails and facial hair tidy and on a weekly schedule.");
  if (areas.has("style")) w4.push("Three go-to outfits that fit you properly.");
  if (areas.has("confidence") || areas.has("posture"))
    w2.push("Eye contact and standing tall start to feel natural.");
  if (areas.has("nutrition")) w2.push("More steady energy through the day.");
  if (areas.has("teeth")) w2.push("Fresher breath and a cleaner smile.");
  w4.push("Before-and-after photos that show what 30 days of consistency does.");

  return [
    { week: 1, items: w1 },
    { week: 2, items: w2.length ? w2 : ["Habits feel easier and you stop skipping them."] },
    { week: 4, items: w4 },
  ];
}

/** Day number in the plan for `today`, given the start date (YYYY-MM-DD). Can exceed 30. */
export function dayNumber(startDate: string, today: Date = new Date()): number {
  const [y, m, d] = startDate.split("-").map(Number);
  const start = Date.UTC(y, m - 1, d);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(1, Math.floor((now - start) / 86_400_000) + 1);
}

export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
