import { redirect } from "next/navigation";
import { WAITLIST_MODE } from "@/lib/launch";

// Public signup is closed while we're in waitlist mode — send people to the
// launch page to join the waitlist instead.
export default function SignupLayout({ children }: { children: React.ReactNode }) {
  if (WAITLIST_MODE) redirect("/#join");
  return children;
}
