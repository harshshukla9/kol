import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-24 text-center">
      <h1 className="text-6xl font-bold text-rh-dark">404</h1>
      <p className="text-lg text-rh-muted">Profile not found</p>
      <Link href="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
