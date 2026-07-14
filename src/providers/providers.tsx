"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider, lightTheme } from "@rainbow-me/rainbowkit";
import { SessionProvider } from "next-auth/react";
import { wagmiConfig } from "@/lib/wagmi";
import "@rainbow-me/rainbowkit/styles.css";
import { useState, type ReactNode } from "react";

const hoodLensTheme = lightTheme({
  accentColor: "#03f748",
  accentColorForeground: "#0a0c0a",
  borderRadius: "medium",
  fontStack: "system",
  overlayBlur: "small",
});

hoodLensTheme.colors.modalBackground = "#ffffff";
hoodLensTheme.colors.modalBorder = "#c9cec5";
hoodLensTheme.colors.modalText = "#0a0c0a";
hoodLensTheme.colors.modalTextSecondary = "#6b7069";
hoodLensTheme.colors.profileForeground = "#f5f7f3";
hoodLensTheme.colors.profileAction = "#ffffff";
hoodLensTheme.colors.profileActionHover = "#f8faf6";
hoodLensTheme.colors.connectButtonBackground = "#0a0c0a";
hoodLensTheme.colors.connectButtonText = "#03f748";
hoodLensTheme.colors.generalBorder = "#c9cec5";
hoodLensTheme.colors.generalBorderDim = "#eff1ec";
hoodLensTheme.colors.menuItemBackground = "#e8fbe9";
hoodLensTheme.colors.closeButton = "#6b7069";
hoodLensTheme.colors.closeButtonBackground = "#f5f7f3";
hoodLensTheme.fonts.body = "'Helvetica Neue', Helvetica, Arial, sans-serif";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <SessionProvider>
      <WagmiProvider config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider theme={hoodLensTheme} appInfo={{ appName: "HoodKolScan" }}>
            {children}
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </SessionProvider>
  );
}
