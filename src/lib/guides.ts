export type Diagram = "face-shapes" | "skincare-order" | "beard-lines" | "fit" | "photo" | "brows";

export interface GuideSection {
  heading: string;
  /** Paragraphs. */
  text?: string[];
  /** Bullet points. */
  points?: string[];
  /** Numbered steps, for things done in order. */
  steps?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  diagram: Diagram;
  sections: GuideSection[];
}

export const GUIDES: Guide[] = [
  {
    slug: "haircut-for-your-face-shape",
    title: "Find a haircut for your face shape",
    summary: "Work out your face shape in a minute, and know what to ask your barber or stylist for.",
    minutes: 4,
    diagram: "face-shapes",
    sections: [
      {
        heading: "Find your face shape",
        steps: [
          "Pull your hair back and stand facing a mirror, or take a straight-on photo at eye level.",
          "Compare the width of your forehead, cheekbones and jaw, and the length of your face.",
          "Pick the closest shape below. Most people are a mix, so go with the strongest trait.",
        ],
      },
      {
        heading: "What usually works",
        points: [
          "Oval: balanced, so most cuts work. Keep some shape, avoid hair falling flat over the forehead.",
          "Round: add height on top and keep the sides shorter to lengthen the face.",
          "Square: strong jaw. Textured tops and slightly softer sides suit it; a fade sharpens it further.",
          "Long or oblong: avoid lots of height. Some fringe or fuller sides add width.",
          "Heart: wider forehead, narrow chin. Medium length with volume lower down balances it.",
          "Diamond: wide cheekbones. Fringes and fuller sides at the forehead and jaw soften them.",
        ],
      },
      {
        heading: "At the barber or salon",
        points: [
          "Bring 2–3 photos of cuts on people with your hair type, not just your face shape.",
          "Say how much time you'll spend styling each morning. A great cut you can't style looks worse than a simple one.",
          "Ask how often it needs a trim. Most short cuts look best with a trim every 4–6 weeks.",
        ],
      },
    ],
  },
  {
    slug: "skincare-order",
    title: "Skincare: what goes on when",
    summary: "The right order for morning and night, and how to start new products without irritation.",
    minutes: 3,
    diagram: "skincare-order",
    sections: [
      {
        heading: "Morning",
        steps: [
          "Cleanse, or just rinse with water if your skin is dry.",
          "Serum, if you use one (like niacinamide).",
          "Moisturizer.",
          "Sunscreen SPF 30+, always last. Two finger-lengths for face and neck.",
        ],
      },
      {
        heading: "Night",
        steps: [
          "Cleanse to remove sunscreen and the day's oil.",
          "Treatment on dry skin: salicylic acid or retinol, never both the same night.",
          "Moisturizer on top.",
        ],
      },
      {
        heading: "Starting something new",
        points: [
          "Add one new product at a time, two weeks apart, so you know what's working.",
          "Patch test on your jawline for a day first.",
          "Start actives 2–3 nights a week. Stinging or peeling means slow down.",
          "Thinnest to thickest is the simple rule when you're unsure of order.",
        ],
      },
    ],
  },
  {
    slug: "beard-and-stubble-lines",
    title: "Beard and stubble lines",
    summary: "Where to set your neckline and cheek line, and how to keep it even.",
    minutes: 3,
    diagram: "beard-lines",
    sections: [
      {
        heading: "Neckline",
        steps: [
          "Tilt your head back slightly and find your Adam's apple.",
          "Place two fingers above it. That's where the neckline goes.",
          "Trim everything below that line, curving up toward the back of each ear.",
        ],
      },
      {
        heading: "Cheek line",
        points: [
          "Keep it natural: only remove stray hairs above the main growth line.",
          "Cutting it too low makes the beard look thin and your face rounder.",
        ],
      },
      {
        heading: "Keeping it even",
        points: [
          "Use the same guard every time, and trim on dry hair.",
          "Trim weekly for beards, twice a week for stubble.",
          "A few drops of beard oil on the skin underneath stops itching and flakes.",
          "Patchy growth? Shorter, even stubble usually looks fuller than a long patchy beard.",
        ],
      },
    ],
  },
  {
    slug: "how-clothes-should-fit",
    title: "How clothes should fit",
    summary: "Five checks that make cheap clothes look expensive, and expensive clothes look right.",
    minutes: 3,
    diagram: "fit",
    sections: [
      {
        heading: "The five checks",
        points: [
          "Shoulders: the seam sits right at the edge of your shoulder. This is the hardest thing to tailor, so get it right first.",
          "Chest: no pulling across the buttons, and no big ripples of spare fabric.",
          "Sleeves: end at the wrist bone for shirts and jackets; T-shirt sleeves hit mid-bicep.",
          "Length: T-shirts end around the middle of your fly; untucked shirts no lower than that.",
          "Trousers: a slight taper, with little or no fabric pooling at the ankle.",
        ],
      },
      {
        heading: "Easy wins",
        points: [
          "Hemming trousers and taking in a shirt's sides are cheap at any tailor.",
          "Neutral basics (navy, white, grey, olive, black) all work together.",
          "Clean, simple shoes upgrade everything above them.",
        ],
      },
    ],
  },
  {
    slug: "look-good-in-photos",
    title: "Look your best in photos",
    summary: "Light, angle and posture tricks photographers use, that take seconds.",
    minutes: 2,
    diagram: "photo",
    sections: [
      {
        heading: "Light",
        points: [
          "Face a window in daylight. Soft light from the front hides texture and brightens eyes.",
          "Avoid light from directly above, which casts shadows under your eyes.",
        ],
      },
      {
        heading: "Angle",
        points: [
          "Camera at eye level or slightly above, never below your chin.",
          "Turn your body about 30° and your face back toward the camera.",
          "Push your face slightly forward and down to define your jaw.",
          "Selfies: hold the phone further away. Wide lenses up close distort your nose.",
        ],
      },
      {
        heading: "Expression",
        points: [
          "Relax your jaw and breathe out just before the shot.",
          "Smile slightly with your eyes. A natural half-smile beats a forced grin.",
        ],
      },
    ],
  },
  {
    slug: "tidy-brows",
    title: "Tidy brows without overdoing it",
    summary: "Clean up your brows in five minutes while keeping their natural shape.",
    minutes: 2,
    diagram: "brows",
    sections: [
      {
        heading: "Where your brows should start and end",
        steps: [
          "Start: hold a pencil straight up from the side of your nose. Brows begin there.",
          "End: angle the pencil from your nose past the outer corner of your eye.",
          "Only remove hairs outside those lines, and strays below the brow.",
        ],
      },
      {
        heading: "Rules",
        points: [
          "Never pluck above the brow. That's what changes the shape.",
          "Pluck in good light, one hair at a time, stepping back from the mirror often.",
          "Over-plucked brows can take months to grow back. If unsure, get them threaded once and follow that shape.",
        ],
      },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** Plan tasks that have a matching guide. */
export const GUIDE_FOR_TASK: Record<string, string> = {
  "hair-cut": "haircut-for-your-face-shape",
  "hair-style": "haircut-for-your-face-shape",
  "skin-cleanse-am": "skincare-order",
  "skin-spf": "skincare-order",
  "skin-bha": "skincare-order",
  "skin-retinoid": "skincare-order",
  "skin-niacinamide": "skincare-order",
  "groom-beard-trim": "beard-and-stubble-lines",
  "groom-stubble": "beard-and-stubble-lines",
  "groom-beard-oil": "beard-and-stubble-lines",
  "groom-brows": "tidy-brows",
  "style-audit": "how-clothes-should-fit",
  "style-upgrade": "how-clothes-should-fit",
  "style-outfits": "how-clothes-should-fit",
  "conf-photos": "look-good-in-photos",
  "progress-before": "look-good-in-photos",
  "progress-after": "look-good-in-photos",
};
