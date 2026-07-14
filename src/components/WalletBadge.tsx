import type { WalletVerification } from "@/lib/models/Wallet";
import { Badge } from "./ui/badge";

interface WalletBadgeProps {
  verification: WalletVerification;
}

export function WalletBadge({ verification }: WalletBadgeProps) {
  switch (verification) {
    case "verified":
      return <Badge variant="verified">Verified ✓</Badge>;
    case "pasted":
      return <Badge variant="pasted">Pasted</Badge>;
    case "pending":
      return <Badge variant="pending">Pending Review</Badge>;
    default:
      return null;
  }
}
