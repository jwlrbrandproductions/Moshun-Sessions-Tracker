import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo size="lg" />
      <h1 className="mt-8 max-w-xl text-3xl sm:text-4xl font-semibold tracking-tight text-foreground text-glow">
        Sessions Tracker &amp; Artist Portal
      </h1>
      <p className="mt-4 max-w-md text-sm sm:text-base text-muted">
        The internal production tracker for Moshun Sessions, and the branded portal
        where invited artists submit everything needed to bring their episode to life.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
        <Link href="/login">
          <Button size="lg">
            Team sign in <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>
      <p className="mt-10 text-xs text-muted-foreground max-w-sm">
        Artists: use the secure invitation link sent to you by the Moshun Sessions
        team to open your portal.
      </p>
    </div>
  );
}
