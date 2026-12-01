import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { UpsellCard } from "@/components/brand/gate";
import { PublishApp } from "@/components/publish/publish-app";
import { DotIcon } from "@/components/brand/dots";
import { getPlan, listPosts } from "@/lib/publish";
import { PLATFORMS } from "@/lib/publish-consts";

export const dynamic = "force-dynamic";

export default async function PublishPage() {
  const plan = await getPlan();
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Schrijf één keer," tail="publiceer overal." />
      {plan === "pro" ? (
        <PublishApp posts={await listPosts()} />
      ) : (
        <>
          <UpsellCard title="Plan je posts voor al je platforms" body="Schrijf één keer en plan voor X, LinkedIn, Threads, Instagram, TikTok en Substack. Met een kalender en een wachtrij, zodat je altijd weet wat er komt." />
          <section aria-label="Voorbeeld van Publiceren" className="relative overflow-hidden rounded-card bg-surface p-6 opacity-70">
            <div className="flex flex-wrap gap-2">{PLATFORMS.map((p) => <span key={p.key} className="rounded-full bg-black/5 px-3 py-1 text-[13px]">{p.label}</span>)}</div>
            <div className="mt-4 flex items-center gap-3"><DotIcon pattern="cluster" className="size-6 text-brand" /><div className="skeleton h-4 w-2/3 rounded-full" /></div>
            <div className="mt-3 skeleton h-4 w-1/2 rounded-full" />
          </section>
        </>
      )}
    </div>
  );
}
