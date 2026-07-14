"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { AlertTriangle, Check, ChevronDown, Copy, Wallet } from "lucide-react";
import { useState } from "react";
import { cn, truncateAddress } from "@/lib/utils";

interface CustomConnectWalletProps {
  variant?: "compact" | "full";
  className?: string;
  showBalance?: boolean;
}

export function CustomConnectWallet({
  variant = "compact",
  className,
  showBalance = false,
}: CustomConnectWalletProps) {
  const [copied, setCopied] = useState(false);
  const isFull = variant === "full";

  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
        authenticationStatus,
      }) => {
        const ready = mounted && authenticationStatus !== "loading";
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none" as const,
                userSelect: "none" as const,
              },
            })}
            className={cn("flex items-center gap-1.5", className)}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    type="button"
                    onClick={openConnectModal}
                    className={cn(
                      "group inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-200",
                      "bg-rh-dark text-rh-lime hover:bg-black active:scale-[0.97]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rh-lime",
                      isFull ? "h-10 w-full px-5 text-sm sm:w-auto" : "h-9 px-3.5 text-xs sm:text-sm"
                    )}
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    {isFull ? "Connect wallet" : "Connect"}
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    type="button"
                    onClick={openChainModal}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-[0.97]",
                      isFull ? "h-10 w-full justify-center text-sm sm:w-auto" : "h-9 text-xs"
                    )}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Wrong network
                  </button>
                );
              }

              return (
                <div
                  className={cn(
                    "inline-flex items-center overflow-hidden rounded-2xl border border-hl-border bg-white shadow-sm",
                    "transition-all hover:border-rh-dark/20",
                    isFull && "w-full sm:w-auto"
                  )}
                >
                  <button
                    type="button"
                    onClick={openChainModal}
                    className={cn(
                      "inline-flex items-center gap-1.5 border-r border-hl-border px-2.5 py-1.5 text-xs text-rh-muted transition-colors hover:bg-hl-surface hover:text-rh-dark",
                      isFull ? "h-10 px-3" : "h-9"
                    )}
                    title={chain.name}
                  >
                    {chain.hasIcon && chain.iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={chain.name ?? "Chain"}
                        src={chain.iconUrl}
                        className="h-4 w-4 rounded-full"
                        style={{ background: chain.iconBackground }}
                      />
                    ) : (
                      <span className="h-4 w-4 rounded-full bg-hl-green-soft" />
                    )}
                    <span className="hidden max-w-[4.5rem] truncate sm:inline">{chain.name}</span>
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </button>

                  <button
                    type="button"
                    onClick={openAccountModal}
                    className={cn(
                      "group inline-flex flex-1 items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-rh-dark transition-colors hover:bg-hl-surface",
                      isFull ? "h-10 px-3" : "h-9"
                    )}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-hl-green-soft text-hl-green-ink">
                      <Wallet className="h-3 w-3" />
                    </span>
                    <span className="font-mono tabular-nums">
                      {account.displayName || truncateAddress(account.address)}
                    </span>
                    {showBalance && account.displayBalance && (
                      <span className="hidden text-rh-muted sm:inline">· {account.displayBalance}</span>
                    )}
                    <ChevronDown className="h-3 w-3 text-rh-muted opacity-60" />
                  </button>

                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await navigator.clipboard.writeText(account.address);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1400);
                    }}
                    className={cn(
                      "border-l border-hl-border px-2.5 text-rh-muted transition-colors hover:bg-hl-surface hover:text-rh-dark active:scale-95",
                      isFull ? "h-10" : "h-9"
                    )}
                    title="Copy address"
                    aria-label="Copy address"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
