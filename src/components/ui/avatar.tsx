import { initials, cn } from "@/lib/utils";
import Image from "next/image";

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: {
  name?: string | null;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dimensions = { sm: 28, md: 36, lg: 48 }[size];
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary/40 to-primary-dark/60 text-xs font-semibold text-white border border-border",
        className
      )}
      style={{ width: dimensions, height: dimensions }}
    >
      {src ? (
        <Image src={src} alt={name ?? "avatar"} fill unoptimized className="object-cover" sizes={`${dimensions}px`} />
      ) : (
        initials(name)
      )}
    </div>
  );
}
