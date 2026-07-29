// Single source of truth for plan limits. Both the Billing page (display)
// and the Add Monitor API route (enforcement) import from here, so they
// can't drift out of sync.
export const FREE_MONITOR_LIMIT = 3;
