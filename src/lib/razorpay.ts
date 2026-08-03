import Razorpay from "razorpay";

// Server-side only — never import this from a client component. Uses the
// secret key, unlike the key ID which is safe to expose to the browser
// (NEXT_PUBLIC_RAZORPAY_KEY_ID) for the Checkout widget.
//
// IMPORTANT: this is constructed lazily (only when a billing route actually
// calls razorpay.<something>), NOT at module load time. Next.js imports every
// API route during `next build` to collect page data, and the Razorpay SDK
// throws immediately if key_id is missing/empty — a top-level
// `new Razorpay(...)` here would crash the entire build on any environment
// (Railway, Vercel, etc.) where these env vars aren't set yet, even though
// billing isn't the thing being built.
let client: Razorpay | null = null;

function getClient(): Razorpay {
  if (client) return client;

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error(
      "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set — billing routes need these configured in .env"
    );
  }

  client = new Razorpay({ key_id, key_secret });
  return client;
}

// Proxy so existing call sites (`razorpay.orders.create(...)`,
// `razorpay.subscriptions.create(...)`, etc.) don't need to change — each
// property access transparently triggers lazy construction on first real use.
export const razorpay: Razorpay = new Proxy({} as Razorpay, {
  get(_target, prop) {
    const instance = getClient();
    const value = (instance as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? value.bind(instance) : value;
  },
});