import type { CardData } from '../lib/card'
import { MESSAGE_MAX, NAME_MAX, TITLE_MAX } from '../lib/card'
import { BrandIcon } from './BrandIcon'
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
  ceremonial?: boolean
  fields?: FieldHandlers
}

/** Pure-CSS festive ornaments — no text, no emoji in copy. */
function XmasDeco() {
  return (
    <div className="xmas-deco" aria-hidden>
      <div className="xmas-ribbon">
        <span className="xmas-ribbon-center" />
      </div>
      <span className="xmas-holly hl-tl" />
      <span className="xmas-holly hl-tr" />
      <span className="xmas-holly hl-bl" />
      <span className="xmas-holly hl-br" />
      <span className="xmas-snow s1" />
      <span className="xmas-snow s2" />
      <span className="xmas-snow s3" />
      <span className="xmas-snow s4" />
      <span className="xmas-snow s5" />
      <div className="xmas-lights">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}

export function CardFace({ card, sealed = false, ceremonial = false, fields }: Props) {
  const { content } = useLocale()
  const editable = !!fields?.editable
  const c = content.create

  const title = fields?.title ?? card.title ?? content.play.defaultTitle
  const message = fields?.message ?? card.message ?? ''
  const to = fields?.to ?? card.to ?? ''
  const from = fields?.from ?? card.from ?? ''

  return (
    <div className={`card-face${sealed ? ' sealed' : ''}${ceremonial ? ' ceremonial' : ''}${editable ? ' editing' : ''}`}>
      <XmasDeco />
      {sealed && (
        <span className="sealed-stamp" aria-label="sealed">
          <span className="sealed-wax" />
          <span className="sealed-text">SEALED</span>
        </span>
      )}
      {!ceremonial && !editable && <BrandIcon className="card-mark" size={42} />}
      {!ceremonial && editable && <BrandIcon className="card-mark" size={42} />}

      {editable ? (
        <>
          <div className="field">
            <label htmlFor="card-to">
              {c.toLabel} · {c.optional}
            </label>
            <input
              id="card-to"
              maxLength={NAME_MAX}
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
              maxLength={TITLE_MAX}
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
              maxLength={MESSAGE_MAX}
              rows={5}
              placeholder={c.messagePlaceholder}
              value={message}
              disabled={fields?.disabled}
              onChange={(e) => fields?.onMessage?.(e.target.value)}
            />
            <span className="letter-count">
              {Array.from(message).length} / {MESSAGE_MAX}
            </span>
          </div>
          <div className="field">
            <label htmlFor="card-from">
              {c.fromLabel} · {c.optional}
            </label>
            <input
              id="card-from"
              maxLength={NAME_MAX}
              placeholder={c.fromPlaceholder}
              value={from}
              disabled={fields?.disabled}
              onChange={(e) => fields?.onFrom?.(e.target.value)}
            />
          </div>
        </>
      ) : (
        <>
          {to ? (
            <div className="letter-addressee">
              <span className="letter-to-kicker">{content.create.toLabel}</span>
              <span className="letter-to-name">{to}</span>
            </div>
          ) : null}
          <h2 className="letter-title">{title}</h2>
          <div className="letter-divider" aria-hidden />
          <div className="card-wish">{message}</div>
          <div className="letter-signature">{from ? content.play.from(from) : ''}</div>
        </>
      )}
    </div>
  )
}
