"use client";

import { useState } from "react";
import { Car } from "lucide-react";
import { clsx } from "clsx";

interface CarImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function CarImage({ src, alt, className }: CarImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={clsx(
          "flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 dark:from-slate-800 dark:to-slate-900 dark:text-slate-500",
          className,
        )}
      >
        <Car className="h-10 w-10 mb-1 opacity-70" />
        <span className="text-[11px] font-medium tracking-wide uppercase opacity-60">
          Fleet Photo
        </span>
      </div>
    );
  }

  return (
    // Using native img with graceful fallback for arbitrary admin-supplied URLs
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={clsx("object-cover", className)}
    />
  );
}
