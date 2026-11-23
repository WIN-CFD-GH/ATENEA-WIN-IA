import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "dark";
export type ButtonSize = "sm" | "md";

const BASE =
  "inline-flex shrink-0 items-center justify-center gap-xs rounded-pill font-medium whitespace-nowrap cursor-pointer " +
  "transition-[background-color,box-shadow,color] duration-(--motion-fast) ease-out " +
  "hover:no-underline focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-55";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-win-orange text-white hover:bg-win-orange-deep hover:text-white",
  secondary: "border border-line-strong bg-white/80 text-ink hover:bg-white hover:text-ink",
  ghost: "text-win-orange-deep hover:bg-tint-orange-bg hover:text-win-orange-deep",
  dark: "bg-win-black text-white hover:bg-win-logotype hover:text-white",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-(--control-xs) px-md text-meta",
  md: "h-(--control-sm) px-lg text-label",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

type CommonProps = { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode };

export function ButtonLink({
  variant,
  size,
  icon,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & CommonProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}

export function Button({
  variant,
  size,
  icon,
  className,
  children,
  type = "button",
  ...props
}: ComponentProps<"button"> & CommonProps) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {icon}
      {children}
    </button>
  );
}
