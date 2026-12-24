import { BrandIcon } from './BrandIcon'
import { useLocale } from '../lib/locale'

/** No-WebGL / mobile / failed-3D path: still open the Christmas letter. */
export function StaticCardFallback({
  onOpenLetter,
  onTry3d,
}: {
  onOpenLetter: () => void
  onTry3d?: () => void
}) {
  const { content } = useLocale()
  return (
    <div className="static-fallback">
      <div className="static-sky" aria-hidden />
      <div className="static-panel">
        <BrandIcon size={56} className="static-icon" />
        <h1>{content.play.fallbackTitle}</h1>
        <p>{content.play.fallbackBody}</p>
        <button className="btn btn-gold" type="button" onClick={onOpenLetter}>
          {content.play.openLetter}
        </button>
        {onTry3d && (
          <button className="btn btn-ghost" type="button" onClick={onTry3d} style={{ marginTop: 8 }}>
            {content.play.try3d}
          </button>
        )}
        <p className="privacy" style={{ marginTop: 12 }}>
          {content.settings.disclaimer}
        </p>
      </div>
    </div>
  )
}
