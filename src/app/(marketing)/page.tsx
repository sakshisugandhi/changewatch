import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { WAITLIST_MODE } from "@/lib/launch";
import { LaunchHero } from "@/components/launch/hero";
import { SmoothAnchors } from "@/components/launch/smooth-anchors";
import {
  Faq,
  FinalCta,
  HowItWorks,
  LaunchFooter,
  LaunchNav,
  TodayNext,
  Why,
} from "@/components/launch/sections";

export default async function LandingPage() {
  // After launch (live site only), logged-in users go straight to their monitors.
  // Locally you can always view the landing page, even while signed in.
  if (!WAITLIST_MODE && process.env.NODE_ENV === "production") {
    const session = await auth();
    if (session?.user) redirect("/monitors");
  }

  return (
    <div className="paper-grain min-h-screen text-ink">
      <SmoothAnchors />
      <LaunchNav />
      <main>
        <LaunchHero />
        <Why />
        <HowItWorks />
        <TodayNext />
        <Faq />
        <FinalCta />
      </main>
      <LaunchFooter />
    </div>
  );
}
