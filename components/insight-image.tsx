"use client";

import Image from "next/image";
import { useState } from "react";

const ALLOWED_HOSTS = new Set(["images.unsplash.com"]);

type InsightImageProps = {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

function isOptimizedHost(src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && !url.port && ALLOWED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

export function InsightImage({
  src,
  alt,
  fill,
  width,
  height,
  sizes,
  className,
  priority,
}: InsightImageProps) {
  const [failedImage, setFailedImage] = useState<{ src: string; mode: "optimized" | "direct" }>();
  const failure = failedImage?.src === src ? failedImage.mode : undefined;
  if (!src || failure === "direct") {
    return (
      <div
        className={`flex items-center justify-center bg-[#f3f5f8] text-xs font-semibold uppercase tracking-wide text-ink/35 ${className ?? ""}`}
        style={fill ? { position: "absolute", inset: 0 } : { width, height }}
      >
        No image
      </div>
    );
  }

  if (isOptimizedHost(src) && !failure) {
    return (
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={width}
        height={height}
        sizes={sizes}
        className={className}
        priority={priority}
        onError={() => setFailedImage({ src, mode: "optimized" })}
      />
    );
  }

  if (fill) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={className}
        onError={() => setFailedImage({ src, mode: "direct" })}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} className={className} onError={() => setFailedImage({ src, mode: "direct" })} />
  );
}
