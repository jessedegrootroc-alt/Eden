"use client";

import { Lock } from "lucide-react";
import { usePlan, type Feature } from "@/lib/plan";
import { PillButton } from "./pill-button";
import { DotIcon } from "./dots";

export function UpsellCard({ title, body }: { title: string; body: string }) {
  return (
    <section className="grid items-center gap-4 rounded-card bg-surface p-8 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col items-start gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-pastel-peach px-3 py-1 text-[12px]"><Lock className="size-3.5" /> Pro</span>
        <h2 className="text-[24px]">{title}</h2>
        <p className="max-w-lg text-[14px] text-text-muted">{body}</p>
        <PillButton href="/settings" smiley>Bekijk Pro</PillButton>
      </div>
      <DotIcon pattern="funnel" className="hidden size-20 text-brand md:block" />
    </section>
  );
}

/** Renders children when the plan allows it, otherwise an upsell card. Never a dead click. */
export function Gate({ feature, title, body, children }: { feature: Feature; title: string; body: string; children: React.ReactNode }) {
  const { can } = usePlan();
  return can(feature) ? <>{children}</> : <UpsellCard title={title} body={body} />;
}
