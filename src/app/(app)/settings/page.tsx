import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { PrefsForm, WorkspaceForm } from "@/components/settings/settings-forms";
import { TourReset } from "@/components/settings/tour-reset";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const ws = await getWorkspace();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <TwoToneHeading lead="Jouw" tail="instellingen." />
      <WorkspaceForm name={ws.name} handle={ws.handle ?? ""} />
      <TourReset />
      <PrefsForm prefs={{ notifyOrders: ws.settings.notifyOrders ?? true, notifyWeekly: ws.settings.notifyWeekly ?? false, notifyNews: ws.settings.notifyNews ?? false }} />
    </div>
  );
}
