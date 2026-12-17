import * as React from "react";
import Link from "next/link";
import type { Route } from "next";
import { cn } from "@/lib/utils";
import { buttonVariants, type ButtonProps } from "./button";

type LinkButtonProps = {
  href: Route | string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  children: React.ReactNode;
};

/** Enlace con apariencia de botón (para CTAs de navegación). */
export function LinkButton({
  href,
  variant,
  size,
  className,
  children,
}: LinkButtonProps) {
  return (
    <Link
      href={href as Route}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {children}
    </Link>
  );
}
