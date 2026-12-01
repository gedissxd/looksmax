export type Gender = "man" | "woman" | "unspecified";
export type Goal = "skin" | "hair" | "body" | "style" | "grooming" | "confidence";
export type SkinType = "oily" | "dry" | "combination" | "normal" | "sensitive";
export type SkinConcern = "acne" | "texture" | "dark-circles" | "dark-spots" | "dullness";
export type HairType = "straight" | "wavy" | "curly" | "coily";
export type HairConcern = "thinning" | "dandruff" | "frizz" | "oily-scalp";
export type FacialHair = "beard" | "stubble" | "clean-shaven" | "none";
export type BodyGoal = "lose-fat" | "build-muscle" | "maintain";
export type Experience = "new" | "some" | "regular";
export type Budget = "low" | "medium" | "high";
export type Minutes = 10 | 20 | 40;

export interface Profile {
  age: number;
  gender: Gender;
  goals: Goal[];
  skinType: SkinType;
  skinConcerns: SkinConcern[];
  hairType: HairType;
  hairConcerns: HairConcern[];
  facialHair: FacialHair;
  bodyGoal: BodyGoal;
  experience: Experience;
  budget: Budget;
  minutes: Minutes;
}

export type AreaId =
  | "skin"
  | "sleep"
  | "body"
  | "nutrition"
  | "hair"
  | "grooming"
  | "style"
  | "posture"
  | "confidence"
  | "teeth"
  | "progress"
  | "custom";

export type Slot = "am" | "pm" | "anytime";

export interface Task {
  id: string;
  slot: Slot;
  area: AreaId;
  title: string;
  detail?: string;
}

export interface FocusArea {
  id: AreaId;
  title: string;
  why: string;
  spend: string;
}

export interface Tip {
  id: string;
  area: AreaId;
  text: string;
}

export interface Milestone {
  week: number;
  items: string[];
}

export const PLAN_LENGTH = 30;
export const MIN_AGE = 13;
