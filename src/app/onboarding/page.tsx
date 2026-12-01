"use client";

import { useRouter } from "next/navigation";
import { ProfileForm } from "@/components/ProfileForm";
import { startPlan } from "@/lib/store";

export default function OnboardingPage() {
  const router = useRouter();
  return (
    <div className="pt-8 sm:pt-12">
      <ProfileForm
        submitLabel="Build my plan"
        onSubmit={(profile) => {
          startPlan(profile);
          router.push("/plan");
        }}
      />
    </div>
  );
}
