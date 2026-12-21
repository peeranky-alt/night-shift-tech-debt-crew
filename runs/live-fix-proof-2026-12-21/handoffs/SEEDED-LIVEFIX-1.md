# Issue: SEEDED-LIVEFIX-1
Rule: seeded:discount-clamp
Severity: CRITICAL
Type: BUG
Component: examples/live-fix/pricing.js
Line: 5

SEEDED demo debt (not a SonarQube finding): applyDiscount in examples/live-fix/pricing.js does not clamp pct. Negative pct raises the price and pct over 100 makes the total negative. Fix ONLY examples/live-fix/pricing.js with the smallest safe change (clamp pct to 0..100, strict equality), do not edit any test, then run: node --test examples/live-fix/pricing.test.js and confirm all 4 tests pass.

### Instructions
Please analyze this issue and make the smallest possible fix. Run the tests afterwards to verify.