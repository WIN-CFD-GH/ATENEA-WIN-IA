import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge, told the theme scales it would otherwise misread as colours
 * (`text-meta`, `shadow-surface`), copied from the `@theme` blocks in
 * `app/globals.css`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "hero",
        "h1",
        "h2",
        "h3",
        "lead",
        "body-lg",
        "cta",
        "body",
        "label",
        "meta",
        "micro",
        "figure",
        "figure-hero",
      ],
      shadow: ["surface", "notice", "tile"],
      "inset-shadow": ["focal"],
    },
  },
});

/** Class joiner: clsx for conditionals, tailwind-merge for conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
