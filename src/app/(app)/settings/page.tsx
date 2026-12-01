import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { PlanCard, PrefsForm, WorkspaceForm } from "@/components/settings/settings-forms";
import { getWorkspace } from "@/lib/workspace";
import { stripeKey } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const ws = await getWorkspace();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <TwoToneHeading lead="Jouw" tail="instellingen." />
      <WorkspaceForm name={ws.name} handle={ws.handle ?? ""} />
      <PrefsForm prefs={{ notifyOrders: ws.settings.notifyOrders ?? true, notifyWeekly: ws.settings.notifyWeekly ?? false, notifyNews: ws.settings.notifyNews ?? false }} />
      <PlanCard plan={ws.plan} canDemo={process.env.NODE_ENV !== "production"} canStripe={stripeKey() !== null} hasCustomer={Boolean(ws.stripeCustomerId)} />
    </div>
  );
}
