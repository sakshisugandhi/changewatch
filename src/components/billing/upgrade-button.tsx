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
        ...(data.mode === "one_time"
          ? { order_id: data.orderId, amount: data.amount, currency: "INR" }
          : { subscription_id: data.subscriptionId }),
        name: "ChangeWatch",
        description: `${plan === "PRO" ? "Pro" : "Team"} plan ${
          data.mode === "one_time" ? "(30-day access)" : "subscription"
        }`,
        prefill: data.prefill,
        theme: { color: "#3b82f6" },
        handler: async (response: any) => {
          if (data.mode === "one_time") {
            // Orders have no subscription webhook, so we verify + grant the
            // plan directly from this client callback. The route re-checks
            // the payment signature server-side — this callback firing is
            // not itself trusted as proof of payment.
            try {
              const verifyRes = await fetch("/api/billing/verify-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...response, targetPlan: plan }),
              });
              if (!verifyRes.ok) {
                const verifyData = await verifyRes.json().catch(() => ({}));
                setError(verifyData.error ?? "Payment succeeded but verification failed. Contact support.");
                setLoading(false);
                return;
              }
            } catch {
              setError("Payment succeeded but verification failed. Contact support.");
              setLoading(false);
              return;
            }
          }
          // Subscription mode: Razorpay confirms the charge client-side
          // here, but we only trust the async webhook to actually flip the
          // user's plan (see /api/billing/webhook) — refresh so the page
          // re-reads from the DB once that lands.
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
