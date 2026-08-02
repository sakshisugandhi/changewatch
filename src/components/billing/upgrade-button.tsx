"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

// Loads Razorpay's Checkout script exactly once, even if several
// UpgradeButtons mount (there are 3 plan cards on the billing page).
let checkoutScriptPromise: Promise<void> | null = null;
function loadCheckoutScript(): Promise<void> {
  if (typeof window !== "undefined" && (window as any).Razorpay) return Promise.resolve();
  if (!checkoutScriptPromise) {
    checkoutScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Razorpay checkout script"));
      document.body.appendChild(script);
    });
  }
  return checkoutScriptPromise;
}

interface UpgradeButtonProps {
  plan: "PRO" | "TEAM";
  className?: string;
  children: React.ReactNode;
}

export function UpgradeButton({ plan, className, children }: UpgradeButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      await loadCheckoutScript();

      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not start checkout.");

      const razorpay = new (window as any).Razorpay({
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: "ChangeWatch",
        description: `${plan === "PRO" ? "Pro" : "Team"} plan subscription`,
        prefill: data.prefill,
        theme: { color: "#3b82f6" },
        handler: () => {
          // Razorpay confirms the charge client-side here, but we only
          // trust the async webhook to actually flip the user's plan (see
          // /api/billing/webhook). Refresh so the page re-reads from the DB
          // once that lands — it's usually near-instant, occasionally a
          // few seconds behind.
          router.refresh();
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      razorpay.on("payment.failed", (response: any) => {
        setError(response.error?.description ?? "Payment failed. Please try again.");
        setLoading(false);
      });

      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={handleClick} disabled={loading} className={className}>
        {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : children}
      </button>
      {error && <p className="mt-2 text-[12px] font-medium text-[var(--danger)]">{error}</p>}
    </div>
  );
}
