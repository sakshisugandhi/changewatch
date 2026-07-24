import { MarketingNav } from "@/components/marketing/navbar";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <MarketingNav />
      {children}
    </div>
  );
}
