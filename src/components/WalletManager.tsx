"use client";

import { useState } from "react";
import { useAccount, useSignMessage } from "wagmi";
import { isAddress } from "viem";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { WalletBadge } from "./WalletBadge";
import { CustomConnectWallet } from "./CustomConnectWallet";
import { cn, truncateAddress } from "@/lib/utils";
import type { WalletVerification } from "@/lib/models/Wallet";
import {
  RefreshCw,
  Plus,
  Loader2,
  ShieldCheck,
  Wallet,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";

interface WalletItem {
  id: string;
  address: string;
  verification: WalletVerification;
}

interface WalletManagerProps {
  profileId: string;
  username: string;
  isOwner: boolean;
  wallets: WalletItem[];
}

export function WalletManager({ profileId, username, isOwner, wallets }: WalletManagerProps) {
  const [pasteAddress, setPasteAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();

  async function handlePaste() {
    if (!isAddress(pasteAddress)) {
      setError("Invalid EVM address");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          address: pasteAddress,
          verification: isOwner ? "pasted" : "pending",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to add wallet");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add wallet");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    if (!isConnected || !address) {
      setError("Connect your wallet first");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const nonceRes = await fetch("/api/wallets/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, address, action: "request" }),
      });
      const nonceData = await nonceRes.json();
      if (!nonceRes.ok) throw new Error(nonceData.error ?? "Failed to get challenge");

      const signature = await signMessageAsync({ message: nonceData.message });

      const verifyRes = await fetch("/api/wallets/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          address,
          action: "verify",
          signature,
          nonce: nonceData.nonce,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error ?? "Verification failed");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSync(walletId: string) {
    setSyncingId(walletId);
    setError(null);
    try {
      const res = await fetch(`/api/wallets/${walletId}/sync`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Sync failed");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setSyncingId(null);
    }
  }

  async function handleCopy(walletId: string, addr: string) {
    await navigator.clipboard.writeText(addr);
    setCopiedId(walletId);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {wallets.map((w) => (
          <div
            key={w.id}
            className="group flex max-w-full items-center gap-2 rounded-full border border-hl-border bg-hl-surface px-3 py-2 transition-colors hover:border-rh-lime/30 sm:px-4"
          >
            <Wallet className="h-3.5 w-3.5 shrink-0 text-rh-muted" />
            <span className="truncate font-mono text-xs sm:text-sm">
              {truncateAddress(w.address)}
            </span>
            <WalletBadge verification={w.verification} />
            <button
              type="button"
              onClick={() => handleCopy(w.id, w.address)}
              className="rounded-md p-1 text-rh-muted transition-colors hover:text-rh-dark active:scale-90"
              title="Copy address"
            >
              {copiedId === w.id ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => handleSync(w.id)}
                disabled={syncingId === w.id}
                className={cn(
                  "rounded-md p-1 text-rh-muted transition-colors hover:text-rh-dark active:scale-90",
                  syncingId === w.id && "text-rh-lime"
                )}
                title="Refresh wallet data"
              >
                {syncingId === w.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        ))}
        {wallets.length === 0 && (
          <p className="flex items-center gap-2 text-sm text-rh-muted">
            <Wallet className="h-4 w-4" />
            No wallets attached yet
          </p>
        )}
      </div>

      <div className="space-y-4 rounded-2xl border border-hl-border bg-rh-card p-4 sm:p-5">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-rh-dark">
          {isOwner ? (
            <>
              <Plus className="h-4 w-4" /> Add Wallet
            </>
          ) : (
            <>
              <Wallet className="h-4 w-4" /> Suggest Wallet
            </>
          )}
        </h3>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            placeholder="0x..."
            value={pasteAddress}
            onChange={(e) => setPasteAddress(e.target.value)}
            className="font-mono"
          />
          <Button onClick={handlePaste} disabled={loading} className="shrink-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Paste
          </Button>
        </div>

        {isOwner && (
          <div className="space-y-3 rounded-xl border border-hl-border bg-hl-surface p-3 sm:p-4">
            <p className="text-xs text-rh-muted">
              Connect your wallet, then sign a message to mark it as{" "}
              <span className="text-emerald-600">Verified</span>.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <CustomConnectWallet variant="full" className="w-full sm:w-auto" />
              <Button
                variant="secondary"
                onClick={handleVerify}
                disabled={loading || !isConnected}
                className="w-full sm:w-auto"
              >
                <ShieldCheck className="h-4 w-4" />
                {isConnected ? "Verify Ownership" : "Connect first"}
              </Button>
            </div>
            {isConnected && address && (
              <p className="font-mono text-[11px] text-rh-muted">
                Connected: {truncateAddress(address)}
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="flex items-start gap-2 text-sm text-red-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
        {!isOwner && (
          <p className="text-xs text-rh-muted">
            Suggested wallets go to pending review. Only @{username} can verify ownership.
          </p>
        )}
      </div>
    </div>
  );
}
