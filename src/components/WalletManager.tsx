"use client";

import { useState } from "react";
import { useAccount, useSignMessage } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { isAddress } from "viem";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { WalletBadge } from "./WalletBadge";
import { truncateAddress } from "@/lib/utils";
import type { WalletVerification } from "@/lib/models/Wallet";
import { RefreshCw, Plus, Loader2 } from "lucide-react";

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {wallets.map((w) => (
          <div
            key={w.id}
            className="flex items-center gap-2 rounded-full border border-rh-olive/30 bg-rh-dark/50 px-4 py-2"
          >
            <span className="font-mono text-sm">{truncateAddress(w.address)}</span>
            <WalletBadge verification={w.verification} />
            {isOwner && (
              <button
                onClick={() => handleSync(w.id)}
                disabled={syncingId === w.id}
                className="text-rh-muted hover:text-rh-lime transition-colors"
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
          <p className="text-sm text-rh-muted">No wallets attached yet</p>
        )}
      </div>

      <div className="rounded-2xl border border-rh-olive/20 bg-rh-card p-4 space-y-4">
          <h3 className="text-sm font-semibold text-rh-lime">
            {isOwner ? "Add Wallet" : "Suggest Wallet"}
          </h3>

          <div className="flex gap-2">
            <Input
              placeholder="0x..."
              value={pasteAddress}
              onChange={(e) => setPasteAddress(e.target.value)}
              className="font-mono"
            />
            <Button onClick={handlePaste} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Paste
            </Button>
          </div>

          {isOwner && (
            <div className="flex items-center gap-3">
              <ConnectButton chainStatus="icon" showBalance={false} />
              <Button variant="secondary" onClick={handleVerify} disabled={loading || !isConnected}>
                Verify Ownership
              </Button>
            </div>
          )}

          {error && <p className="text-sm text-red-400">{error}</p>}
          {!isOwner && (
            <p className="text-xs text-rh-muted">
              Suggested wallets go to pending review. Only @{username} can verify ownership.
            </p>
          )}
      </div>
    </div>
  );
}
