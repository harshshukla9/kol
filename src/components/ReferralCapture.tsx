"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

const COOKIE = "kol_ref";
const MAX_AGE = 60 * 60 * 24 * 30;

/** Captures ?ref=CODE from the URL into a cookie for post-login attribution. */
export function ReferralCapture() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("ref")?.trim().toUpperCase();
    if (!code || code.length < 4) return;

    document.cookie = `${COOKIE}=${encodeURIComponent(code)}; path=/; max-age=${MAX_AGE}; SameSite=Lax`;
  }, [searchParams]);

  return null;
}
