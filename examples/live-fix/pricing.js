// Seeded tech-debt example for the live-fix proof (21 Dec 2026).
// Deliberately buggy BEFORE state is preserved in
// runs/live-fix-proof-2026-12-21/pricing.before.js
export function applyDiscount(total, pct) {
  if (pct >= 100) return 0;
  if (pct <= 0) return total;
  return total - (total * pct) / 100;
}
