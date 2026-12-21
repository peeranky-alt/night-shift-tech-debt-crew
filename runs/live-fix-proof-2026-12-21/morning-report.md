# Morning Report - 12/21/2026
- Total runs: 2
- Processed issues: 1

## Counts per lane
- fix-now: 1

## Counts per severity
- CRITICAL: 1

## Top 10 Issues
| Key | Severity | Lane | Message |
|---|---|---|---|
| SEEDED-LIVEFIX-1 | CRITICAL | fix-now | SEEDED demo debt (not a SonarQube finding): applyDiscount in examples/live-fix/pricing.js does not clamp pct. Negative pct raises the price and pct over 100 makes the total negative. Fix ONLY examples/live-fix/pricing.js with the smallest safe change (clamp pct to 0..100, strict equality), do not edit any test, then run: node --test examples/live-fix/pricing.test.js and confirm all 4 tests pass. |


## Next Steps
- Review fix-now items
- Monitor tonight items
