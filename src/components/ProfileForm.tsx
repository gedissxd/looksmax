"use client";

import { useState } from "react";
import type { Profile } from "@/lib/types";
import { MIN_AGE } from "@/lib/types";

type Option<T> = { value: T; label: string; hint?: string };

const DEFAULTS: Profile = {
  age: 0,
  gender: "unspecified",
  goals: [],
  skinType: "normal",
  skinConcerns: [],
  hairType: "straight",
  hairConcerns: [],
  facialHair: "none",
  bodyGoal: "maintain",
  experience: "new",
  budget: "low",
  minutes: 20,
};

function Choices<T extends string | number>({
  legend,
  hint,
  options,
  value,
  onChange,
}: {
  legend: string;
  hint?: string;
  options: Option<T>[];
  value: T | T[];
  onChange: (value: T) => void;
}) {
  const multi = Array.isArray(value);
  const isOn = (v: T) => (multi ? (value as T[]).includes(v) : value === v);
  return (
    <fieldset className="space-y-3">
      <legend className="text-lg font-bold">{legend}</legend>
      {hint && <p className="-mt-1 text-sm text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.value)} className="cursor-pointer">
            <input
              type={multi ? "checkbox" : "radio"}
              name={legend}
              className="peer sr-only"
              checked={isOn(o.value)}
              onChange={() => onChange(o.value)}
            />
            <span className="inline-flex flex-col border-2 border-line bg-surface px-4 py-2.5 font-semibold peer-checked:border-primary peer-checked:bg-primary-soft peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-ink">
              {o.label}
              {o.hint && <span className="text-xs font-normal text-muted">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

interface ProfileFormProps {
  initial?: Profile;
  submitLabel: string;
  onSubmit: (profile: Profile) => void;
}

export function ProfileForm({ initial, submitLabel, onSubmit }: ProfileFormProps) {
  const [p, setP] = useState<Profile>(initial ?? DEFAULTS);
  const [ageText, setAgeText] = useState(initial ? String(initial.age) : "");
  const [step, setStep] = useState(0);
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setP((prev) => ({ ...prev, [key]: value }));

  const age = Number(ageText);
  const ageValid = Number.isInteger(age) && age >= MIN_AGE && age <= 100;

  const steps: { title: string; valid: boolean; body: React.ReactNode }[] = [
    {
      title: "About you",
      valid: ageValid,
      body: (
        <>
          <div className="space-y-3">
            <label htmlFor="age" className="block text-lg font-bold">
              How old are you?
            </label>
            <p className="-mt-1 text-sm text-muted">Your plan changes with age. Under-18s get advice suited to a growing body.</p>
            <input
              id="age"
              inputMode="numeric"
              autoComplete="off"
              value={ageText}
              onChange={(e) => setAgeText(e.target.value.replace(/\D/g, "").slice(0, 3))}
              className="w-32 border-2 border-line bg-surface px-4 py-3 text-xl font-bold focus:border-primary focus:outline-none"
              aria-describedby="age-error"
            />
            {ageText && !ageValid && (
              <p id="age-error" className="text-sm font-semibold text-danger">
                {age < MIN_AGE ? `Looksmax is for ages ${MIN_AGE} and up.` : "Enter your age in years."}
              </p>
            )}
          </div>
          <Choices
            legend="Gender"
            hint="Used only to word some tips. Choose whatever you're comfortable with."
            value={p.gender}
            onChange={(v) => set("gender", v)}
            options={[
              { value: "man", label: "Man" },
              { value: "woman", label: "Woman" },
              { value: "unspecified", label: "Prefer not to say" },
            ]}
          />
        </>
      ),
    },
    {
      title: "Your goals",
      valid: p.goals.length > 0,
      body: (
        <Choices
          legend="What do you want to improve?"
          hint="Pick as many as you like. Your plan puts these first."
          value={p.goals}
          onChange={(v) => set("goals", toggle(p.goals, v))}
          options={[
            { value: "skin", label: "Skin", hint: "Clearer, more even" },
            { value: "hair", label: "Hair", hint: "Cut, styling, health" },
            { value: "body", label: "Body", hint: "Leaner or stronger" },
            { value: "style", label: "Style", hint: "Clothes and fit" },
            { value: "grooming", label: "Grooming", hint: "Brows, beard, nails" },
            { value: "confidence", label: "Confidence", hint: "Posture, presence" },
          ]}
        />
      ),
    },
    {
      title: "Your skin",
      valid: true,
      body: (
        <>
          <Choices
            legend="What's your skin like by midday?"
            value={p.skinType}
            onChange={(v) => set("skinType", v)}
            options={[
              { value: "oily", label: "Oily", hint: "Shiny all over" },
              { value: "combination", label: "Combination", hint: "Oily T-zone" },
              { value: "normal", label: "Normal", hint: "Comfortable" },
              { value: "dry", label: "Dry", hint: "Tight or flaky" },
              { value: "sensitive", label: "Sensitive", hint: "Reacts easily" },
            ]}
          />
          <Choices
            legend="Anything you want to fix?"
            hint="Optional. Leave blank if none of these apply."
            value={p.skinConcerns}
            onChange={(v) => set("skinConcerns", toggle(p.skinConcerns, v))}
            options={[
              { value: "acne", label: "Breakouts" },
              { value: "texture", label: "Rough texture" },
              { value: "dark-circles", label: "Dark circles" },
              { value: "dark-spots", label: "Dark spots or marks" },
              { value: "dullness", label: "Dull skin" },
            ]}
          />
        </>
      ),
    },
    {
      title: "Your hair",
      valid: true,
      body: (
        <>
          <Choices
            legend="Your hair type"
            value={p.hairType}
            onChange={(v) => set("hairType", v)}
            options={[
              { value: "straight", label: "Straight" },
              { value: "wavy", label: "Wavy" },
              { value: "curly", label: "Curly" },
              { value: "coily", label: "Coily" },
            ]}
          />
          <Choices
            legend="Any hair concerns?"
            hint="Optional."
            value={p.hairConcerns}
            onChange={(v) => set("hairConcerns", toggle(p.hairConcerns, v))}
            options={[
              { value: "thinning", label: "Thinning" },
              { value: "dandruff", label: "Dandruff" },
              { value: "frizz", label: "Frizz" },
              { value: "oily-scalp", label: "Oily scalp" },
            ]}
          />
          <Choices
            legend="Facial hair"
            value={p.facialHair}
            onChange={(v) => set("facialHair", v)}
            options={[
              { value: "beard", label: "Beard" },
              { value: "stubble", label: "Stubble" },
              { value: "clean-shaven", label: "Clean-shaven" },
              { value: "none", label: "None or not applicable" },
            ]}
          />
        </>
      ),
    },
    {
      title: "Your body",
      valid: true,
      body: (
        <>
          <Choices
            legend="What's your body goal?"
            value={p.bodyGoal}
            onChange={(v) => set("bodyGoal", v)}
            options={[
              { value: "lose-fat", label: "Get leaner", hint: "Lose some fat" },
              { value: "build-muscle", label: "Build muscle", hint: "Get stronger" },
              { value: "maintain", label: "Stay as I am", hint: "Keep healthy" },
            ]}
          />
          <Choices
            legend="How much do you train now?"
            value={p.experience}
            onChange={(v) => set("experience", v)}
            options={[
              { value: "new", label: "Not really" },
              { value: "some", label: "Sometimes" },
              { value: "regular", label: "Most weeks" },
            ]}
          />
        </>
      ),
    },
    {
      title: "Time and budget",
      valid: true,
      body: (
        <>
          <Choices
            legend="Time per day for your routine"
            hint="Not counting workouts. Less time means fewer extras, not a worse plan."
            value={p.minutes}
            onChange={(v) => set("minutes", v)}
            options={[
              { value: 10, label: "10 minutes" },
              { value: 20, label: "20 minutes" },
              { value: 40, label: "40+ minutes" },
            ]}
          />
          <Choices
            legend="Budget for products"
            value={p.budget}
            onChange={(v) => set("budget", v)}
            options={[
              { value: "low", label: "Tight", hint: "Drugstore basics" },
              { value: "medium", label: "Some", hint: "A few upgrades" },
              { value: "high", label: "Flexible", hint: "Happy to invest" },
            ]}
          />
        </>
      ),
    },
  ];

  const current = steps[step];
  const last = step === steps.length - 1;

  return (
    <form
      className="mx-auto max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault();
        if (!current.valid) return;
        if (last) onSubmit({ ...p, age });
        else setStep(step + 1);
      }}
    >
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold text-muted">
          Step {step + 1} of {steps.length}
        </p>
        <div className="flex gap-1.5" aria-hidden>
          {steps.map((s, i) => (
            <span key={s.title} className={`h-1.5 flex-1 ${i <= step ? "bg-primary" : "bg-line"}`} />
          ))}
        </div>
        <h1 className="display mt-6 text-5xl sm:text-6xl">{current.title}</h1>
      </div>

      <div className="space-y-8">{current.body}</div>

      <div className="mt-10 flex items-center gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="border-2 border-line px-6 py-3 font-semibold transition-colors hover:border-ink active:translate-y-px"
          >
            Back
          </button>
        )}
        <button
          type="submit"
          disabled={!current.valid}
          className="bg-primary px-7 py-3 font-bold text-primary-ink transition hover:brightness-110 hover:shadow-glow active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40"
        >
          {last ? submitLabel : "Next"}
        </button>
      </div>
    </form>
  );
}
