"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type AnimatedNumberFormat =
  | "int"
  | "usd"
  | "usd-signed"
  | "usd-compact"
  | "pct";

interface AnimatedNumberProps {
  value: number;
  format?: AnimatedNumberFormat;
  /** Animation length in ms */
  duration?: number;
  /** Start delay in ms */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  /** Animate when scrolled into view (default true) */
  inView?: boolean;
  decimals?: number;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function formatValue(
  value: number,
  format: AnimatedNumberFormat,
  decimals?: number
): string {
  switch (format) {
    case "usd": {
      const sign = value < 0 ? "-" : "";
      return `${sign}$${Math.abs(value).toLocaleString("en-US", {
        minimumFractionDigits: decimals ?? 2,
        maximumFractionDigits: decimals ?? 2,
      })}`;
    }
    case "usd-signed": {
      const sign = value >= 0 ? "+" : "-";
      return `${sign}$${Math.abs(value).toLocaleString("en-US", {
        minimumFractionDigits: decimals ?? 2,
        maximumFractionDigits: decimals ?? 2,
      })}`;
    }
    case "usd-compact": {
      const sign = value >= 0 ? "+" : "-";
      return `${sign}$${Math.abs(value).toLocaleString("en-US", {
        maximumFractionDigits: decimals ?? 0,
        minimumFractionDigits: 0,
      })}`;
    }
    case "pct": {
      const sign = value >= 0 ? "+" : "";
      return `${sign}${value.toFixed(decimals ?? 2)}%`;
    }
    case "int":
    default:
      return Math.round(value).toLocaleString("en-US");
  }
}

export function AnimatedNumber({
  value,
  format = "int",
  duration = 900,
  delay = 0,
  className,
  style,
  inView = true,
  decimals,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(() =>
    formatValue(0, format, decimals)
  );
  const [ready, setReady] = useState(!inView);
  const prevValue = useRef(0);
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (!inView) {
      setReady(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -4% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!ready) return;

    if (reducedRef.current) {
      setDisplay(formatValue(value, format, decimals));
      prevValue.current = value;
      return;
    }

    let raf = 0;
    let startAt = 0;
    const from = prevValue.current;
    const to = value;
    let cancelled = false;

    const timeout = window.setTimeout(() => {
      const tick = (now: number) => {
        if (cancelled) return;
        if (!startAt) startAt = now;
        const t = Math.min(1, (now - startAt) / duration);
        const current = from + (to - from) * easeOutCubic(t);
        setDisplay(formatValue(current, format, decimals));
        if (t < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          setDisplay(formatValue(to, format, decimals));
          prevValue.current = to;
        }
      };
      raf = requestAnimationFrame(tick);
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [ready, value, format, duration, delay, decimals]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)} style={style}>
      {display}
    </span>
  );
}
