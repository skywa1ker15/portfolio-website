import media from '../content/media.json';

export type MediaName = keyof typeof media;

interface Props {
  name: MediaName;
  alt: string;
  /** The `sizes` attribute: how wide the image is drawn at each breakpoint. */
  sizes: string;
  className?: string;
  /** Set for images visible on first paint. */
  priority?: boolean;
}

/** Responsive AVIF with a WebP fallback, sized so the layout never shifts. */
export function Picture({ name, alt, sizes, className, priority = false }: Props) {
  const entry = media[name];
  const srcset = (ext: string) =>
    entry.widths.map((w) => `/media/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallbackWidth = entry.widths[Math.min(1, entry.widths.length - 1)];
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
      <img
        src={`/media/${name}-${fallbackWidth}.webp`}
        srcSet={srcset('webp')}
        sizes={sizes}
        width={entry.width}
        height={entry.height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
}
