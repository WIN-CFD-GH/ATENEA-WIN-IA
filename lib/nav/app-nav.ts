/**
 * The sidebar as data. The sidebar is a client component, so each entry names
 * its icon by key and the component maps the key to a lucide icon on its side.
 */
export type NavIconKey = "home" | "calls" | "insights" | "trainer" | "coaching";

export type NavSection = "main" | "how" | "coaching";

export type AppNavItem = {
  key: string;
  href: string;
  /** Spanish UI copy; also the link's accessible name. */
  label: string;
  icon: NavIconKey;
  section: NavSection;
};

export const NAV_SECTIONS: readonly NavSection[] = ["main", "how", "coaching"];

export const NAV_SECTION_LABELS: Record<NavSection, string | null> = {
  main: null,
  how: "Cómo llamar mejor",
  coaching: "Coaching",
};

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  { key: "home", href: "/", label: "Inicio", icon: "home", section: "main" },
  { key: "calls", href: "/llamadas", label: "Análisis de llamadas", icon: "calls", section: "how" },
  { key: "insights", href: "/llamadas/insights", label: "Insights de llamadas", icon: "insights", section: "how" },
  { key: "trainer", href: "/entrenador", label: "Simulador de práctica", icon: "trainer", section: "how" },
  { key: "coaching", href: "/coaching", label: "Vista supervisor", icon: "coaching", section: "coaching" },
];

/** The id of the page column, made inert while the narrow-screen drawer is open. */
export const APP_CONTENT_ID = "app-content";

function matches(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The one entry that is open for `pathname`: the longest matching href wins, so
 * `/llamadas/insights` opens "Insights de llamadas" and not "Análisis de
 * llamadas", while `/llamadas/CL-2301` still opens the call list.
 */
export function activeNavKey(pathname: string, items: readonly AppNavItem[] = APP_NAV_ITEMS): string | null {
  let best: AppNavItem | null = null;
  for (const item of items) {
    if (matches(pathname, item.href) && (best === null || item.href.length > best.href.length)) {
      best = item;
    }
  }
  return best?.key ?? null;
}
