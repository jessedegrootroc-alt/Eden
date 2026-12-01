import Link from "next/link";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { EmptyState } from "@/components/brand/empty-state";
import { listUpdates } from "@/lib/updates";

export const dynamic = "force-dynamic";

export default async function UpdatesPage() {
  const items = await listUpdates();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <TwoToneHeading lead="Wat er" tail="gebeurde." />
      {items.length === 0 ? (
        <EmptyState title="Nog geen activiteit" benefits={["Zie wat je de afgelopen 30 dagen deed", "Bestellingen, posts en chats op één plek", "Alles klikt door naar de bron"]} primary={{ label: "Bewaar iets nieuws", href: "/new" }} />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((i) => (
            <li key={i.id}>
              <Link href={i.href} className="lift flex items-center gap-3 rounded-2xl bg-surface p-4">
                <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-[12px]">{i.kind}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[15px]">{i.title}</span><span className="block text-[13px] text-text-muted">{i.detail}</span></span>
                <time dateTime={i.at} className="shrink-0 text-[12px] text-text-muted" suppressHydrationWarning>{new Date(i.at).toLocaleDateString("nl-NL", { day: "numeric", month: "short" })}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
