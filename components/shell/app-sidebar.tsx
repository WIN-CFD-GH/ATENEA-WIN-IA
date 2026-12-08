"use client";

import {
  AudioLines,
  Award,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Drama,
  FileBarChart2,
  FileText,
  FlaskConical,
  House,
  Layers,
  Lightbulb,
  Menu,
  Plug,
  Settings,
  Sparkles,
  Trophy,
  UserCog,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useRole } from "@/components/auth/role-context";
import {
  APP_CONTENT_ID,
  NAV_SECTIONS,
  NAV_SECTION_LABELS,
  activeNavKey,
  getNavItemsForRole,
  type AppNavItem,
  type NavIconKey,
  type NavSection,
} from "@/lib/nav/app-nav";
import { cn } from "@/lib/utils";

import styles from "./app-sidebar.module.css";

const NAV_ICONS: Record<NavIconKey, LucideIcon> = {
  home: House,
  calls: AudioLines,
  insights: Lightbulb,
  trainer: Drama,
  coaching: UsersRound,
  practices: ClipboardList,
  reports: FileBarChart2,
  certifications: Award,
  team: UsersRound,
  assignments: ClipboardCheck,
  ranking: Trophy,
  protocols: FileText,
  rubrics: Layers,
  scenarios: Drama,
  personas: Sparkles,
  knowledge: BookOpen,
  users: UserCog,
  settings: Settings,
  integrations: Plug,
};

const PANEL_ID = "app-sidebar-panel";
const PRODUCT = "ATENEA · WIN IA";
const DRAWER_QUERY = "(max-width: 900px)";
const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * Sidebar corporativa con visibilidad controlada por rol (RFC-0019).
 */
export function AppSidebar() {
  const pathname = usePathname() ?? "/";
  const { role, roleDef, academiasHabilitadas } = useRole();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const open = openOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const roleItems = getNavItemsForRole(role, academiasHabilitadas);
  const activeKey = activeNavKey(pathname, roleItems);

  const close = useCallback((returnFocus: boolean) => {
    setOpenOn(null);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const page = document.getElementById(APP_CONTENT_ID);
    const drawerWidth = window.matchMedia(DRAWER_QUERY);
    page?.setAttribute("inert", "");
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close(true);
    }
    function onWidthChange() {
      if (!drawerWidth.matches) close(false);
    }

    document.addEventListener("keydown", onKeyDown);
    drawerWidth.addEventListener("change", onWidthChange);
    return () => {
      page?.removeAttribute("inert");
      document.removeEventListener("keydown", onKeyDown);
      drawerWidth.removeEventListener("change", onWidthChange);
    };
  }, [open, close]);

  const closeOnNavigation = useCallback(() => close(false), [close]);

  return (
    <header
      data-collapsed={collapsed ? "true" : "false"}
      className={cn(styles.sidebar, open && styles.open, collapsed && styles.collapsed)}
    >
      <div className={styles.strip}>
        <Brand />
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={PANEL_ID}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => (open ? close(true) : setOpenOn(pathname))}
        >
          {open ? (
            <X aria-hidden="true" className={styles.toggleIcon} />
          ) : (
            <Menu aria-hidden="true" className={styles.toggleIcon} />
          )}
        </button>
      </div>

      <div className={styles.backdrop} aria-hidden="true" onClick={() => close(true)} />

      <div id={PANEL_ID} ref={panelRef} className={styles.panel}>
        <div className={styles.top}>
          <Brand
            interactive
            collapsed={collapsed}
            onToggle={() => setCollapsed((prev) => !prev)}
          />
          <span className={styles.role}>{roleDef.modeLabel} · Generación Winner</span>
        </div>

        <nav aria-label="Navegación principal" className={styles.nav}>
          {NAV_SECTIONS.map((section) => (
            <NavSectionList
              key={section}
              section={section}
              items={roleItems.filter((item) => item.section === section)}
              activeKey={activeKey}
              onNavigate={closeOnNavigation}
            />
          ))}
        </nav>

        <div className={styles.account}>
          <div className={styles.simulated}>
            <FlaskConical aria-hidden="true" className={styles.icon} />
            <span>
              <strong className={styles.simulatedTitle}>Datos simulados</strong>
              <span className={styles.simulatedBody}>
                Demo para comité. Ningún dato corresponde a clientes reales.
              </span>
            </span>
          </div>
          <p className={styles.footer}>Win Internet © 2026</p>
        </div>
      </div>
    </header>
  );
}

type BrandProps = {
  interactive?: boolean;
  collapsed?: boolean;
  onToggle?: () => void;
};

function Brand({ interactive = false, collapsed = false, onToggle }: BrandProps) {
  const content = (
    <>
      <span className={styles.logoTile}>
        <Image
          src="/brand/win-logo.png"
          alt="WIN"
          width={950}
          height={390}
          loading="eager"
          className={styles.logo}
        />
      </span>
      <span className={styles.product}>{PRODUCT}</span>
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
        title={collapsed ? "Expandir menú" : "Contraer menú"}
        className={styles.brandToggle}
      >
        {content}
      </button>
    );
  }

  return <span className={styles.brand}>{content}</span>;
}

type NavSectionListProps = {
  section: NavSection;
  items: readonly AppNavItem[];
  activeKey: string | null;
  onNavigate: () => void;
};

function NavSectionList({ section, items, activeKey, onNavigate }: NavSectionListProps) {
  if (items.length === 0) return null;
  const heading = NAV_SECTION_LABELS[section];
  const headingId = `app-nav-${section}`;

  return (
    <div className={styles.section}>
      {heading === null ? null : (
        <p id={headingId} className={styles.sectionLabel}>
          {heading}
        </p>
      )}
      <ul className={styles.list} aria-labelledby={heading === null ? undefined : headingId}>
        {items.map((item) => {
          const Icon = NAV_ICONS[item.icon];
          const active = item.key === activeKey;
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                title={item.label}
                className={cn(styles.item, active && styles.active)}
                onClick={onNavigate}
              >
                <Icon aria-hidden="true" className={styles.icon} />
                <span className={styles.itemLabel}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
