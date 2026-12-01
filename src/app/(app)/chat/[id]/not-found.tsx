import { PillButton } from "@/components/brand/pill-button";

export default function ChatNotFound() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card bg-surface p-8">
      <p className="text-[20px] font-medium">Deze chat bestaat niet (meer)</p>
      <PillButton href="/chat" variant="paper">Begin een nieuwe chat</PillButton>
    </div>
  );
}
