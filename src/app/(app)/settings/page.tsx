import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import type { UserSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      timezone: true,
      notificationMode: true,
      slackWebhookUrl: true,
      webhookUrl: true,
    },
  });
  if (!user) redirect("/login");

  const settings: UserSettings = user;

  return (
    <div className="px-8 py-6">
      <h1 className="mb-6 text-[20px] font-semibold text-[var(--foreground)]">Settings</h1>
      <SettingsTabs initial={settings} />
    </div>
  );
}
