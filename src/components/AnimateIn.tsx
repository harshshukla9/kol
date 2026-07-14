"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type AnimateVariant = "fade-up" | "fade-in" | "scale-in" | "slide-left";

interface AnimateInProps {
  children: ReactNode;
  className?: string;
  variant?: AnimateVariant;
  /** Stagger delay in ms */
  delay?: number;
  /** When true, animate once on mount without waiting for scroll */
  immediate?: boolean;
  style?: CSSProperties;
}

const variantClass: Record<AnimateVariant, string> = {
  "fade-up": "hl-anim-fade-up",
  "fade-in": "hl-anim-fade-in",
  "scale-in": "hl-anim-scale-in",
  "slide-left": "hl-anim-slide-left",
};

export function AnimateIn({
  children,
  className,
  variant = "fade-up",
  delay = 0,
  immediate = false,
  style,
}: AnimateInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [immediate]);

  return (
    <div
      ref={ref}
      className={cn("hl-anim", variantClass[variant], visible && "hl-anim-in", className)}
      style={{
        ...style,
        ["--hl-anim-delay" as string]: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
