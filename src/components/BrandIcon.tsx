import { publicUrl } from '../lib/asset'

/** Tiny brand mark: WebP first, JPG fallback. */
export function BrandIcon({
  size = 28,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <picture>
      <source srcSet={publicUrl('icon-128.webp')} type="image/webp" />
      <img
        className={className}
        src={publicUrl('icon-128.jpg')}
        alt=""
        width={size}
        height={size}
        decoding="async"
      />
    </picture>
  )
}
