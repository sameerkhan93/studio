/* eslint-disable @next/next/no-img-element */
import { PHOTOS, photoSrc, type Photo as PhotoData, type PhotoKey } from "@/lib/photos";

interface Props extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  photo: PhotoKey | PhotoData;
  /** Largest width to request; smaller sizes are offered through srcset. */
  width?: number;
  /** Show the photo as a pencil drawing (stands in for an input sketch). */
  sketch?: boolean;
  alt?: string;
  priority?: boolean;
}

/** A real photo from lib/photos.ts, responsive and lazy by default. */
export function Photo({ photo, width = 1600, sketch = false, alt, priority = false, className = "", sizes = "100vw", ...rest }: Props) {
  const p = typeof photo === "string" ? PHOTOS[photo] : photo;
  const widths = [480, 800, 1200, 1600, 2400].filter((w) => w <= width);
  const local = process.env.NEXT_PUBLIC_LOCAL_PHOTOS === "1";
  return (
    <img
      src={photoSrc(p, width)}
      srcSet={local ? undefined : widths.map((w) => `${photoSrc(p, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt ?? p.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={`${sketch ? "as-sketch " : ""}${className}`}
      {...rest}
    />
  );
}
