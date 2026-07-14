import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
      <h1 className="text-6xl font-bold text-rh-lime">404</h1>
      <p className="text-rh-muted text-lg">Profile not found</p>
      <Link href="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
