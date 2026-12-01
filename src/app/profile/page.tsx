"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { clearChat } from "@/lib/chatStore";
import { clearPhotos } from "@/lib/photos";
import { deleteAllData, restartPlan, updateProfile, useAppState } from "@/lib/store";

export default function ProfilePage() {
  const state = useAppState();
  const router = useRouter();
  const [confirm, setConfirm] = useState<"restart" | "delete" | null>(null);

  if (state === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (state === null) {
    return (
      <div className="mx-auto max-w-xl pt-16 text-center">
        <h1 className="display text-5xl">No profile yet</h1>
        <Link
          href="/onboarding"
          className="mt-8 inline-block bg-primary px-8 py-4 text-lg font-bold text-primary-ink transition hover:brightness-110 active:translate-y-px"
        >
          Build my plan
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-8 sm:pt-12">
      <p className="mx-auto mb-2 max-w-2xl text-muted">
        Edit your answers and your plan updates. Your progress is kept.
      </p>
      <ProfileForm
        key={state.startDate}
        initial={state.profile}
        submitLabel="Save changes"
        onSubmit={(profile) => {
          updateProfile(profile);
          router.push("/plan");
        }}
      />

      <section className="mx-auto mt-20 max-w-2xl border-t border-line pt-8" aria-labelledby="data-heading">
        <h2 id="data-heading" className="text-xl font-bold">
          Your plan and data
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your plan, progress, photos and chat history are saved only in this browser. Only coach messages leave the device; they go to Google Gemini to write replies.
        </p>

        <div className="mt-6 space-y-4">
          {confirm === "restart" ? (
            <ConfirmRow
              text="Restart from day 1? Your ticked tasks will be cleared."
              action="Restart plan"
              onConfirm={() => {
                restartPlan();
                router.push("/plan");
              }}
              onCancel={() => setConfirm(null)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setConfirm("restart")}
              className="border-2 border-line px-6 py-3 font-semibold transition-colors hover:border-ink active:translate-y-px"
            >
              Restart plan from day 1
            </button>
          )}

          {confirm === "delete" ? (
            <ConfirmRow
              text="Delete your profile, progress, photos and chat history? This can't be undone."
              action="Delete everything"
              danger
              onConfirm={() => {
                deleteAllData();
                clearChat();
                void clearPhotos();
                router.push("/");
              }}
              onCancel={() => setConfirm(null)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setConfirm("delete")}
              className="block px-1 py-2 font-semibold text-danger underline-offset-4 hover:underline"
            >
              Delete my data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function ConfirmRow({
  text,
  action,
  danger = false,
  onConfirm,
  onCancel,
}: {
  text: string;
  action: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div role="alert" className="border border-line bg-surface p-4">
      <p className="font-semibold">{text}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onConfirm}
          className={`px-5 py-2.5 font-bold ${danger ? "bg-danger text-white" : "bg-primary text-primary-ink"}`}
        >
          {action}
        </button>
        <button type="button" onClick={onCancel} className="px-5 py-2.5 font-semibold hover:underline">
          Cancel
        </button>
      </div>
    </div>
  );
}
