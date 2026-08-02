import Razorpay from "razorpay";

// Server-side only — never import this from a client component. Uses the
// secret key, unlike the key ID which is safe to expose to the browser
// (NEXT_PUBLIC_RAZORPAY_KEY_ID) for the Checkout widget.
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.warn(
    "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set — billing routes will fail until configured in .env"
  );
}

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID ?? "",
  key_secret: process.env.RAZORPAY_KEY_SECRET ?? "",
});
