import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { PublishApp } from "@/components/publish/publish-app";
import { listPosts } from "@/lib/publish";

export const dynamic = "force-dynamic";

export default async function PublishPage() {
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Schrijf één keer," tail="publiceer overal." />
      <PublishApp posts={await listPosts()} />
    </div>
  );
}
