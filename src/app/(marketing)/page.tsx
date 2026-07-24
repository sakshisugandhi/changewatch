import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Hero } from "@/components/marketing/hero";
import { UseCases } from "@/components/marketing/use-cases";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Pricing } from "@/components/marketing/pricing";
import { FinalCta, MarketingFooter } from "@/components/marketing/final-cta";

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) redirect("/monitors");

  return (
    <main>
      <Hero />
      <UseCases />
      <HowItWorks />
      <Pricing />
      <FinalCta />
      <MarketingFooter />
    </main>
  );
}
