import type { WalletVerification } from "@/lib/models/Wallet";
import { Badge } from "./ui/badge";
import { BadgeCheck, ClipboardPaste, Clock } from "lucide-react";

interface WalletBadgeProps {
  verification: WalletVerification;
}

export function WalletBadge({ verification }: WalletBadgeProps) {
  switch (verification) {
    case "verified":
      return (
        <Badge variant="verified" className="gap-1">
          <BadgeCheck className="h-3 w-3" />
          Verified
        </Badge>
      );
    case "pasted":
      return (
        <Badge variant="pasted" className="gap-1">
          <ClipboardPaste className="h-3 w-3" />
          Pasted
        </Badge>
      );
    case "pending":
      return (
        <Badge variant="pending" className="gap-1">
          <Clock className="h-3 w-3" />
          Pending
        </Badge>
      );
    default:
      return null;
  }
}
