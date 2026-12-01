"use client";

import { createContext, useContext } from "react";

export type Plan = "free" | "pro";
export type Feature = "discover.creators" | "discover.lists" | "publish" | "strategy.save";

const FREE: Feature[] = [];
const PRO: Feature[] = ["discover.creators", "discover.lists", "publish", "strategy.save"];

const PlanContext = createContext<Plan>("free");

export function PlanProvider({ plan, children }: { plan: Plan; children: React.ReactNode }) {
  return <PlanContext.Provider value={plan}>{children}</PlanContext.Provider>;
}

/** Single source of truth for free vs. paid gating. */
export function usePlan() {
  const plan = useContext(PlanContext);
  return { plan, can: (f: Feature) => (plan === "pro" ? PRO : FREE).includes(f) };
}
