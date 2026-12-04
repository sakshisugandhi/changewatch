// Launch-mode switches for sniffly.watch.
//
// WAITLIST_MODE: when on, public signup is closed and the only way in is the
// waitlist. Existing accounts can still
// sign in at /login. Set WAITLIST_MODE=false on launch day to open the doors.
// Unset: on in production, off when running locally so you can sign up and
// screenshot the real app. Set WAITLIST_MODE explicitly ("true"/"false") to override.
export const WAITLIST_MODE =
  process.env.WAITLIST_MODE !== undefined
    ? process.env.WAITLIST_MODE !== "false"
    : process.env.NODE_ENV === "production";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sniffly.watch";
