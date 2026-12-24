import type { CardData } from '../lib/card'
import { publicUrl } from '../lib/asset'
import { useLocale } from '../lib/locale'

type FieldHandlers = {
  title?: string
  to?: string
  from?: string
  message?: string
  onTitle?: (v: string) => void
  onTo?: (v: string) => void
  onFrom?: (v: string) => void
  onMessage?: (v: string) => void
  disabled?: boolean
  editable?: boolean
}

type Props = {
  card: CardData
  sealed?: boolean
  fields?: FieldHandlers
}

export function CardFace({ card, sealed = false, fields }: Props) {
  const { content } = useLocale()
  const editable = !!fields?.editable
  const c = content.create

  const title = fields?.title ?? card.title ?? content.play.defaultTitle
  const message = fields?.message ?? card.message ?? ''
  const to = fields?.to ?? card.to ?? ''
  const from = fields?.from ?? card.from ?? ''

  return (
    <div className={`card-face${sealed ? ' sealed' : ''}`}>
      {sealed && <span className="sealed-stamp">SEALED</span>}
      <img className="card-mark" src={publicUrl('icon.jpg')} alt="" width={42} height={42} />

      {editable ? (
        <>
          <div className="field">
            <label htmlFor="card-to">
              {c.toLabel} · {c.optional}
            </label>
            <input
              id="card-to"
              maxLength={48}
              placeholder={c.toPlaceholder}
              value={to}
              disabled={fields?.disabled}
              onChange={(e) => fields?.onTo?.(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="card-title">{c.titleLabel}</label>
            <input
              id="card-title"
              maxLength={48}
              placeholder={content.play.defaultTitle}
              value={fields?.title ?? ''}
              disabled={fields?.disabled}
              onChange={(e) => fields?.onTitle?.(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="card-msg">{c.messageLabel}</label>
            <textarea
              id="card-msg"
              maxLength={180}
              rows={4}
              placeholder={c.messagePlaceholder}
              value={message}
              disabled={fields?.disabled}
              onChange={(e) => fields?.onMessage?.(e.target.value)}
            />
            <span className="letter-count">
              {Array.from(message).length} / 180
            </span>
          </div>
          <div className="field">
            <label htmlFor="card-from">
              {c.fromLabel} · {c.optional}
            </label>
            <input
              id="card-from"
              maxLength={48}
              placeholder={c.fromPlaceholder}
              value={from}
              disabled={fields?.disabled}
              onChange={(e) => fields?.onFrom?.(e.target.value)}
            />
          </div>
        </>
      ) : (
        <>
          <div className="letter-addressee">{to}</div>
          <h2 className="letter-title">{title}</h2>
          <div className="card-wish">{message}</div>
          <div className="letter-signature">
            {from ? content.play.from(from) : ''}
          </div>
        </>
      )}
    </div>
  )
}
