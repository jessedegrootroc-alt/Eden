import { notFound } from "next/navigation";
import { PillButton } from "@/components/brand/pill-button";
import { DotIcon } from "@/components/brand/dots";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { titleForPath } from "@/lib/nav";
import { nl } from "@/copy/nl";

const KNOWN = ["boards", "p", "chat", "store", "new", "community"];

export default async function ComingSoon({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = "/" + slug.join("/");
  const title = titleForPath(path);
  if (!title && !KNOWN.includes(slug[0])) notFound();

  return (
    <div className="flex flex-col items-start gap-5 pt-10">
      <DotIcon pattern="cluster" className="size-8 text-brand" />
      <TwoToneHeading lead={title ?? "Dit scherm"} tail={nl.comingSoon.title.toLowerCase() + "."} />
      <p className="max-w-md text-[16px] text-text-muted">{nl.comingSoon.body}</p>
      <PillButton href="/home" variant="paper">{nl.comingSoon.back}</PillButton>
    </div>
  );
}
