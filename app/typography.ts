import localFont from "next/font/local";

/**
 * The two real WIN faces, self-hosted through `next/font/local`.
 *
 * They are exposed as CSS variables rather than class names because every rule
 * that needs them lives in `globals.css` or a CSS Module, not in JSX. The
 * variables are attached once, on `<html>`, by the root layout.
 *
 * They are named after the faces (`--font-panton`, `--font-tommy`) and not after
 * their roles. `globals.css` composes the roles — `--font-display` and
 * `--font-body` — out of them. Declaring the role names here instead would put
 * `next/font`'s generated class and the `:root` block at equal specificity, and
 * which one won would come down to stylesheet order.
 *
 * Two things about these files are not what a reader would assume from their
 * names, and both are load-bearing:
 *
 * 1. `Panton-BlackCaps.otf` reports `usWeightClass: 390` — despite "Black" in
 *    the name, the OS/2 table says ~regular. It is declared at `400` here. Ask
 *    the browser for 700 or 800 and it synthesises a faux bold on top of an
 *    already-heavy face, which smears the counters. Nothing may request a
 *    display weight other than 400.
 * 2. It is a genuine caps-only face: the lowercase code points map to the *same
 *    glyphs* as the uppercase ones (verified in its `cmap`). "Iniciar sesión"
 *    renders as "INICIAR SESIÓN" whatever CSS says. `globals.css` therefore also
 *    sets `text-transform: uppercase` on display text — not to change the real
 *    face, but so the metric fallback below renders the same shape while the
 *    font is loading or unavailable.
 *
 * MADE Tommy Soft ships Light/Regular/Medium only. Medium (500) is the heaviest
 * body weight that exists; 700 must never be requested or it is synthesised too.
 */

/** Headlines and highlights. Caps-only, single weight. */
export const displayFont = localFont({
  src: [{ path: "./fonts/Panton-BlackCaps.otf", weight: "400", style: "normal" }],
  variable: "--font-panton",
  display: "swap",
  // Cap height 710/1000 and a 1.249em natural line box; Arial's 716/1000 is the
  // closest of the metric-override bases `next/font` offers.
  adjustFontFallback: "Arial",
  fallback: ["Segoe UI", "system-ui", "Helvetica Neue", "Arial", "sans-serif"],
});

/** Body and subheads. Light 300 / Regular 400 / Medium 500 — no bold exists. */
export const bodyFont = localFont({
  src: [
    { path: "./fonts/MADE-Tommy-Soft-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/MADE-Tommy-Soft-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/MADE-Tommy-Soft-Medium.otf", weight: "500", style: "normal" },
  ],
  variable: "--font-tommy",
  display: "swap",
  // x-height 507/1000, cap height 700/1000 — within a point of Arial's, so the
  // generated fallback holds the line box while the real face loads.
  adjustFontFallback: "Arial",
  fallback: ["Segoe UI", "system-ui", "Helvetica Neue", "Arial", "sans-serif"],
});
