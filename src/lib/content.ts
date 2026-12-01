import type { AreaId, Budget, Profile, Tip } from "./types";

interface AreaInfo {
  title: string;
  why: (p: Profile) => string;
  spend: Record<Budget, string>;
}

export const AREA_INFO: Record<Exclude<AreaId, "progress" | "custom">, AreaInfo> = {
  skin: {
    title: "Skincare basics",
    why: (p) =>
      p.skinConcerns.length
        ? "Clear, even skin is one of the most visible upgrades. A simple routine plus one targeted product handles most concerns."
        : "Clean, moisturized skin with daily sunscreen looks healthier now and prevents most early aging.",
    spend: {
      low: "About $25 in total: drugstore cleanser, moisturizer and SPF.",
      medium: "About $50: the basics plus one targeted serum.",
      high: "About $90: the basics plus a dermatologist-grade serum. More money doesn't mean better skin.",
    },
  },
  sleep: {
    title: "Sleep",
    why: () =>
      "Sleep shows on your face first: puffiness, dark circles and dull skin. It also drives training results and mood.",
    spend: {
      low: "Free.",
      medium: "Free. A sleep mask is a cheap upgrade.",
      high: "Free. A blackout blind or sleep mask is worth it.",
    },
  },
  body: {
    title: "Body composition",
    why: (p) =>
      p.bodyGoal === "lose-fat"
        ? "Lower body fat sharpens your jawline and cheekbones faster than anything else, and makes clothes fit better."
        : p.bodyGoal === "build-muscle"
          ? "Broader shoulders and a stronger frame change your silhouette and how clothes hang on you."
          : "Regular training keeps you lean and gives you better posture and energy.",
    spend: {
      low: "Free with bodyweight training, or a cheap gym.",
      medium: "A gym membership.",
      high: "A gym membership. A few sessions with a coach to learn form are well spent.",
    },
  },
  nutrition: {
    title: "Food and water",
    why: () =>
      "Protein, plants and water affect your skin, energy and body composition. You don't need supplements to get results.",
    spend: { low: "Your normal grocery budget.", medium: "Your normal grocery budget.", high: "Your normal grocery budget." },
  },
  hair: {
    title: "Haircut and hair care",
    why: () =>
      "A cut that suits your face and hair type frames everything else. It's the fastest change you can make in one afternoon.",
    spend: {
      low: "A good barber or stylist plus one styling product, about $30.",
      medium: "A well-reviewed barber or stylist plus product, about $50.",
      high: "A top-rated barber or stylist and a regular trim booked every 4–6 weeks.",
    },
  },
  grooming: {
    title: "Grooming",
    why: () =>
      "Tidy brows, nails and facial hair make you look put-together even in plain clothes.",
    spend: {
      low: "A trimmer or tweezers and nail clippers, about $25.",
      medium: "A good trimmer and beard or brow care, about $50.",
      high: "Occasional professional brow or beard shaping.",
    },
  },
  style: {
    title: "Clothes and fit",
    why: () =>
      "Fit matters more than brand. Clothes that fit your shoulders, chest and leg length change your whole shape.",
    spend: {
      low: "Under $50. Thrift, and tailor one or two items.",
      medium: "About $100–150 on a few basics that fit well.",
      high: "Invest in tailoring and a handful of quality basics.",
    },
  },
  posture: {
    title: "Posture",
    why: () =>
      "Standing tall with your chin level makes you look taller, leaner and more confident instantly.",
    spend: { low: "Free.", medium: "Free.", high: "Free." },
  },
  confidence: {
    title: "Confidence and presence",
    why: () =>
      "Eye contact, a relaxed smile and calm body language are what people remember most.",
    spend: { low: "Free.", medium: "Free.", high: "Free." },
  },
  teeth: {
    title: "Teeth and smile",
    why: () => "A clean, bright smile and fresh breath matter in every conversation.",
    spend: {
      low: "Floss and a tongue scraper, about $8.",
      medium: "Floss, a tongue scraper and a dental cleaning.",
      high: "A dental cleaning and optional whitening.",
    },
  },
};

export const TIPS: Tip[] = [
  { id: "skin-1", area: "skin", text: "Sunscreen is the best anti-aging product there is. Most visible skin aging comes from the sun, not from age." },
  { id: "skin-2", area: "skin", text: "Hands off your face. Picking spots turns a 5-day pimple into a mark that can last for months." },
  { id: "skin-3", area: "skin", text: "Start new actives slowly. Redness or stinging means back off a night, not push through." },
  { id: "skin-4", area: "skin", text: "Hot showers strip your skin. Finish with lukewarm water and moisturize within a few minutes." },
  { id: "skin-5", area: "skin", text: "Persistent, painful or cystic acne is worth a dermatologist visit. Prescription treatments work far better than anything you can buy." },
  { id: "sleep-1", area: "sleep", text: "Same wake-up time every day, weekends included, is the most reliable way to fall asleep faster." },
  { id: "sleep-2", area: "sleep", text: "Caffeine lasts 6+ hours. Keep coffee and energy drinks to before 2 pm." },
  { id: "sleep-3", area: "sleep", text: "A cool, dark room helps. Around 18°C (65°F) is ideal for most people." },
  { id: "body-1", area: "body", text: "Progressive overload: a little more weight or one more rep than last time. That's what builds muscle." },
  { id: "body-2", area: "body", text: "Walking is underrated. Daily steps burn more over a week than most people's gym sessions." },
  { id: "body-3", area: "body", text: "Learn form before adding weight. Film a set on your phone and compare it to a tutorial." },
  { id: "body-4", area: "body", text: "You can't spot-reduce face fat. It comes off as your overall body fat drops." },
  { id: "nutrition-1", area: "nutrition", text: "Build each plate around a protein: eggs, chicken, fish, beans, tofu, Greek yogurt." },
  { id: "nutrition-2", area: "nutrition", text: "Salty takeaway the night before means a puffy face in the morning. Water helps flush it." },
  { id: "nutrition-3", area: "nutrition", text: "Sugary drinks are the easiest calories to cut. Swap them for water or sugar-free options." },
  { id: "hair-1", area: "hair", text: "Bring reference photos of people with your hair type to the barber. \"Short on the sides\" means different things to everyone." },
  { id: "hair-2", area: "hair", text: "Apply product to damp, not soaking, hair for hold. Use less than you think and add more if needed." },
  { id: "hair-3", area: "hair", text: "Sudden or patchy hair loss is a reason to see a doctor. Early treatment keeps far more hair." },
  { id: "grooming-1", area: "grooming", text: "When shaping a beard, the neckline sits about two fingers above your Adam's apple. Too high makes your jaw look weaker." },
  { id: "grooming-2", area: "grooming", text: "For eyebrows, remove only the strays. Over-plucked brows can take months to grow back." },
  { id: "grooming-3", area: "grooming", text: "Clean, short nails get noticed. Do them on the same day every week." },
  { id: "style-1", area: "style", text: "Shoulder seams should sit right at the edge of your shoulder. It's the one thing a tailor can't easily fix." },
  { id: "style-2", area: "style", text: "Neutral basics (navy, white, grey, olive, black) all mix together, so fewer clothes make more outfits." },
  { id: "style-3", area: "style", text: "Clean, simple shoes upgrade any outfit. Keep them clean." },
  { id: "posture-1", area: "posture", text: "Imagine a string pulling the top of your head up. Ribs down, shoulders relaxed, not forced back." },
  { id: "posture-2", area: "posture", text: "Raise your phone to eye level instead of dropping your head to it." },
  { id: "confidence-1", area: "confidence", text: "Slow down. Speaking and moving a little slower reads as calm and confident." },
  { id: "confidence-2", area: "confidence", text: "Hold eye contact for a beat longer than feels natural, then look away to the side, not down." },
  { id: "confidence-3", area: "confidence", text: "Photos: face a window, camera at eye level or slightly above, and push your face a little forward to define your jaw." },
  { id: "teeth-1", area: "teeth", text: "Floss before brushing so the fluoride reaches between your teeth." },
  { id: "teeth-2", area: "teeth", text: "Coffee, tea and dark sodas stain. Rinse with water after them." },
];
