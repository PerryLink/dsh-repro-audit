# dsh-repro-audit Screenshot Storyboard

Purpose: Capture clean, sanitized, market-ready visuals for `dsh-repro-audit` showcasing bounded reproducibility manifests, post-manifest drift detection, and reviewer-ready Markdown/SARIF 2.1.0 cards.

## Shot List

1. **Shot 1 — Bounded Manifest Capture (`repro_manifest`)**
   - **Viewport**: 1440x900 light theme using synthetic `dsh-research-bench` (`data/repro`) project fixture.
   - **Focus**: Manifest summary showing Git commit state, lockfile detection, data/figure SHA-256 hashes, seed findings, and derived reproducibility level (`partial` / `reproducible`).
   - **Existing Asset Reference**: `docs/assets/dsh-repro-audit-tool-card-2026-12-13.png`

2. **Shot 2 — Post-Manifest Drift Detection (`repro_check`)**
   - **Viewport**: 1440x900 light theme.
   - **Focus**: Drift report flagging a modified figure hash and a missing data file after manifest sealing.

3. **Shot 3 — Reviewer Report Card & SARIF (`repro_card`)**
   - **Viewport**: 1440x900 light theme.
   - **Focus**: Rendered Markdown report card with gap codes (`no_seed`, `no_environment`) and remediation hints alongside SARIF 2.1.0 findings.
   - **Existing Asset Reference**: `docs/assets/dsh-repro-audit-flow-v5-light.svg`

## Sanitization Checklist

- Use only synthetic project repositories and anonymized paths.
- Remove local machine names, user profile paths, and private git remotes.
- Verify crisp rendering at 1440x900 and 1280x640 (`docs/social-preview.png`).
