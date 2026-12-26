"use client";

import { useCallback, useState } from "react";

/**
 * Renders an uploaded or remote project cover. If the image fails to load
 * (for example, a cover just committed but not deployed yet, or a dead remote
 * URL), it removes itself so the generative cover underneath shows through.
 */
export function CoverImage({ src }: { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // A cover can fail before hydration attaches onError; catch that on mount too.
  const removeIfAlreadyBroken = useCallback(
    (image: HTMLImageElement | null) => {
      if (image && image.complete && image.naturalWidth === 0) {
        setFailedSrc(src);
      }
    },
    [src],
  );

  if (failedSrc === src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- covers can be arbitrary https URLs or files from /public
    <img
      ref={removeIfAlreadyBroken}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  );
}
