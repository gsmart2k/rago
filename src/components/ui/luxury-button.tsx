"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}

interface ButtonAsButton
  extends BaseProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> {
  href?: undefined;
}

interface ButtonAsLink
  extends BaseProps,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps | "href"> {
  href: string;
}

type LuxuryButtonProps = ButtonAsButton | ButtonAsLink;

const base =
  "group relative inline-flex items-center justify-center gap-3 whitespace-nowrap font-sans uppercase tracking-luxury transition-colors duration-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60 disabled:pointer-events-none disabled:opacity-40";

const sizes: Record<Size, string> = {
  md: "text-[11px] px-8 py-4",
  lg: "text-xs px-10 py-5",
};

const variantStyles: Record<Variant, string> = {
  primary:
    "border border-gold text-gold overflow-hidden hover:text-obsidian",
  secondary:
    "border border-ink/25 text-ink overflow-hidden hover:border-ink/70",
  ghost: "text-ink/80 hover:text-gold",
};

function ButtonContent({
  variant,
  children,
}: {
  variant: Variant;
  children: React.ReactNode;
}) {
  if (variant === "primary") {
    return (
      <>
        <span
          className="absolute inset-0 -translate-x-full bg-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
          aria-hidden
        />
        <span className="relative z-10">{children}</span>
      </>
    );
  }
  if (variant === "secondary") {
    return (
      <>
        <span
          className="absolute inset-0 -translate-x-full bg-ink/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
          aria-hidden
        />
        <span className="relative z-10">{children}</span>
      </>
    );
  }
  return (
    <span className="relative">
      {children}
      <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold transition-all duration-500 group-hover:w-full" />
    </span>
  );
}

export const LuxuryButton = forwardRef<HTMLButtonElement, LuxuryButtonProps>(
  function LuxuryButton(props, ref) {
    const {
      variant = "primary",
      size = "md",
      className,
      children,
      ...rest
    } = props;
    const classes = cn(base, sizes[size], variantStyles[variant], className);

    if ("href" in rest && rest.href) {
      const { href, ...anchorProps } = rest as ButtonAsLink;
      return (
        <Link href={href} className={classes} {...anchorProps}>
          <ButtonContent variant={variant}>{children}</ButtonContent>
        </Link>
      );
    }

    const buttonProps = rest as Omit<ButtonAsButton, keyof BaseProps>;
    return (
      <button ref={ref} className={classes} {...buttonProps}>
        <ButtonContent variant={variant}>{children}</ButtonContent>
      </button>
    );
  }
);
