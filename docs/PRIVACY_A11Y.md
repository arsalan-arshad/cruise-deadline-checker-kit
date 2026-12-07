# Privacy and accessibility checks (BUILD_STEPS Step 9)

Automated coverage lives in `src/components/Checker.test.tsx` and `src/lib/privacy.test.ts`. Playwright smoke is intentionally not added unless the owner asks.

## Manual DevTools privacy steps

1. Open the home page (or a cruise-line page) in a private window.
2. Open DevTools → Network. Filter to “All”. Confirm no third-party hosts after load (fonts are self-hosted via `next/font`; only same-origin assets).
3. Application → Cookies / Local Storage / Session Storage: all empty for this origin (aside from any browser-built-in items you did not create).
4. Fill cruise line, claim type, and an incident date. Click **Show deadlines**.
5. Confirm:
   - Address bar query string stays empty (no date, no claim type).
   - Local Storage and Session Storage still empty.
   - Cookies unchanged.
   - Network shows no request that carries the date or claim type.
6. Console: no log lines that print the incident date or claim type.

## Accessibility checklist (manual)

1. Tab through the header, form, and footer: every control shows a visible focus ring.
2. Every input has a visible label; claim type uses a fieldset/legend.
3. After **Show deadlines**, the result region is announced (`aria-live="polite"`) and includes the disclaimer.
4. With JavaScript disabled, cruise-line pages still show the summary table, clause quote, version block, and disclaimer. The calculator shows a noscript note instead of running.
5. At 360 px width: nav wraps; summary table scrolls horizontally inside its container; primary CTA remains usable.

## Reduced motion

`src/app/globals.css` short-circuits animations and transitions when `prefers-reduced-motion: reduce` is set.
