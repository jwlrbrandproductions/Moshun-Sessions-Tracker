import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Temporary Moshun Sessions logo placeholder.
 *
 * TO REPLACE WITH YOUR REAL LOGO:
 *   1. Drop your logo file into /public (e.g. /public/logo.svg or /public/logo.png).
 *   2. Set NEXT_PUBLIC_LOGO_URL="/logo.svg" in your .env, OR
 *   3. Upload a logo in Admin > Settings > Brand, which stores a URL in
 *      app_settings.brand.logoUrl and is passed in via the `src` prop below.
 * No other code changes are required -- every place the logo renders reads
 * through this one component.
 */
export function Logo({
  src,
  size = "md",
  showWordmark = true,
  className,
}: {
  src?: string | null;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}) {
  const dimensions = { sm: 28, md: 36, lg: 52 }[size];
  const wordmarkSize = { sm: "text-sm", md: "text-base", lg: "text-xl" }[size];

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className="relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-light via-primary to-primary-dark shadow-[0_0_20px_-4px_rgba(59,130,246,0.7)]"
        style={{ width: dimensions, height: dimensions }}
      >
        {src ? (
          <Image
            src={src}
            alt="Moshun Sessions"
            fill
            unoptimized
            className="rounded-xl object-cover"
            sizes={`${dimensions}px`}
          />
        ) : (
          <svg viewBox="0 0 24 24" className="h-3/5 w-3/5 text-white" fill="none">
            <path
              d="M3 17 L8 8 L12 14 L16 5 L21 17"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      {showWordmark && (
        <span className={cn("font-semibold tracking-tight text-foreground", wordmarkSize)}>
          MOSHUN <span className="text-primary-light">SESSIONS</span>
        </span>
      )}
    </div>
  );
}
