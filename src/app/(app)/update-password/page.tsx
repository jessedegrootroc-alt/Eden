import { AuthForm } from "@/components/auth/auth-form";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";

export default function UpdatePasswordPage() {
  return (
    <div className="flex max-w-sm flex-col gap-5">
      <TwoToneHeading lead="Kies een" tail="nieuw wachtwoord." />
      <div className="rounded-card bg-surface p-6"><AuthForm mode="update" /></div>
    </div>
  );
}
