"use client";

import { useState } from "react";
import Image from "next/image";

export function AnimeImage({
  src,
  alt,
  className = "",
  fill = true,
  width,
  height,
  sizes,
  priority = false,
  fallbackText,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  fallbackText?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-black p-3 text-center text-xs font-medium text-zinc-500 ${className}`}
      >
        <span className="line-clamp-3">{fallbackText || alt}</span>
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes={sizes ?? "(max-width: 768px) 50vw, 20vw"}
        priority={priority}
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width ?? 300}
      height={height ?? 450}
      unoptimized
      priority={priority}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
