import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Wachtwoord vergeten | Webjoy" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[28px] leading-tight">Wachtwoord resetten</h1>
      <AuthForm mode="reset" next={next} notice={error === "link" ? "Deze link is verlopen of al gebruikt. Vraag een nieuwe aan." : undefined} />
    </div>
  );
}
