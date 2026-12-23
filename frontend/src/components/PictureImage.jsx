const LOCAL_RASTER_RE = /^(\/images\/(?:cars|banners)\/[a-z0-9-]+)\.(jpe?g)$/i;

export default function PictureImage({
  src,
  alt = '',
  sizes = '(max-width: 768px) 100vw, 50vw',
  loading = 'lazy',
  decoding = 'async',
  className,
  style,
  ...rest
}) {
  const match = typeof src === 'string' ? src.trim().match(LOCAL_RASTER_RE) : null;

  if (!match) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        className={className}
        style={style}
        {...rest}
      />
    );
  }

  const base = match[1];

  return (
    <picture style={{ display: 'contents' }}>
      <source
        type="image/avif"
        srcSet={`${base}-768w.avif 768w, ${base}.avif 1376w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`${base}-768w.webp 768w, ${base}.webp 1376w`}
        sizes={sizes}
      />
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        className={className}
        style={style}
        {...rest}
      />
    </picture>
  );
}
