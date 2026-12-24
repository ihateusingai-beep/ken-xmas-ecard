import type { CardData } from '../lib/card'
import { publicUrl } from '../lib/asset'
import { useLocale } from '../lib/locale'

/** No-WebGL / failed-3D path: still open the Christmas letter. */
export function StaticCardFallback({
  onOpenLetter,
}: {
  card: CardData
  onOpenLetter: () => void
}) {
  const { content } = useLocale()
  return (
    <div className="static-fallback">
      <div className="static-sky" aria-hidden />
      <div className="static-panel">
        <img src={publicUrl('icon.jpg')} alt="" width={56} height={56} className="static-icon" />
        <h1>{content.play.fallbackTitle}</h1>
        <p>{content.play.fallbackBody}</p>
        <button className="btn btn-gold" type="button" onClick={onOpenLetter}>
          {content.play.openLetter}
        </button>
        <p className="privacy" style={{ marginTop: 12 }}>
          {content.settings.disclaimer}
        </p>
      </div>
    </div>
  )
}
