import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { CardFace } from '../components/CardFace'
import {
  allDefaultTitles,
  allDefaultWishes,
  cardToShareUrl,
  defaultTitle,
  defaultWish,
  loadManaged,
  normalizeCard,
  openPathFromShareUrl,
  removeManaged,
  saveManaged,
  shareBaseUrl,
  shareOrCopy,
  type ManagedCard,
  type WishStyle,
} from '../lib/card'
import { messageHint } from '../lib/i18n'
import { useLocale } from '../lib/locale'
import { ShareQr } from '../components/ShareQr'
import { AudioToggles } from '../components/AudioToggles'
import { useAudio } from '../lib/audio'

export function CreatePage() {
  const { locale, setLocale, content } = useLocale()
  const audio = useAudio()
  const nav = useNavigate()
  const c = content.create

  const [wishStyle, setWishStyle] = useState<WishStyle>('classic')
  const wishDefault = defaultWish(locale, wishStyle)
  const titleDefault = defaultTitle(locale, wishStyle)

  const [title, setTitle] = useState('')
  const [to, setTo] = useState('')
  const [from, setFrom] = useState('')
  const [message, setMessage] = useState(() => defaultWish(locale, 'classic'))
  const [touchedMsg, setTouchedMsg] = useState(false)
  const [touchedTitle, setTouchedTitle] = useState(false)
  const [readyUrl, setReadyUrl] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showRecent, setShowRecent] = useState(false)
  const [recent, setRecent] = useState<ManagedCard[]>(() => loadManaged())
  const [preview, setPreview] = useState(false)

  // Locale change: refresh defaults if still on a stock template
  useEffect(() => {
    const stock = allDefaultWishes(locale)
    if (!touchedMsg || stock.includes(message)) {
      setMessage(defaultWish(locale, wishStyle))
      setTouchedMsg(false)
    }
    const stockT = allDefaultTitles(locale)
    if (!touchedTitle || !title || stockT.includes(title)) {
      setTitle('')
      setTouchedTitle(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale])

  const applyWishStyle = (style: WishStyle) => {
    setWishStyle(style)
    const next = defaultWish(locale, style)
    // Always swap if still on any default, or never custom-edited
    if (!touchedMsg || allDefaultWishes(locale).includes(message)) {
      setMessage(next)
      setTouchedMsg(false)
    }
    if (!touchedTitle || !title || allDefaultTitles(locale).includes(title)) {
      setTitle('')
      setTouchedTitle(false)
    }
  }

  const liveMessage = touchedMsg ? message : wishDefault
  const liveTitle = touchedTitle ? title : ''

  const card = useMemo(
    () =>
      normalizeCard({
        title: liveTitle || undefined,
        to: to || undefined,
        from: from || undefined,
        message: liveMessage,
        locale,
      }),
    [liveTitle, to, from, liveMessage, locale],
  )

  const sealedCard = useMemo(() => {
    if (!readyUrl) return null
    return normalizeCard({
      ...card,
      message: card.message || wishDefault,
      title: card.title || titleDefault,
    })
  }, [readyUrl, card, wishDefault, titleDefault])

  const seal = () => {
    audio.unlock()
    audio.playSeal()
    setBusy(true)
    setFeedback(null)
    try {
      const final = normalizeCard({
        ...card,
        message: card.message || wishDefault,
        title: card.title || titleDefault,
      })
      const url = cardToShareUrl(shareBaseUrl(), final)
      setReadyUrl(url)
      setRecent(saveManaged(final, url))
      setFeedback(null)
    } finally {
      setBusy(false)
    }
  }

  const share = async () => {
    if (!readyUrl) return
    setBusy(true)
    const r = await shareOrCopy({
      title: content.brand,
      text: c.shareText,
      url: readyUrl,
    })
    setBusy(false)
    if (r === 'copied') setFeedback(c.copied)
    else if (r === 'failed') setFeedback(locale === 'zh-Hant' ? '分享失敗' : 'Share failed')
    else if (r === 'cancelled') setFeedback(null)
    else if (r === 'shared') setFeedback(locale === 'zh-Hant' ? '已分享。' : 'Shared.')
  }

  const copyOnly = async () => {
    if (!readyUrl) return
    try {
      await navigator.clipboard.writeText(readyUrl)
      setFeedback(c.copied)
    } catch {
      setFeedback(locale === 'zh-Hant' ? '複製失敗' : 'Copy failed')
    }
  }

  return (
    <div className="app-shell">
      <AppBar
        left={
          <button className="icon-btn" type="button" aria-label={c.back} onClick={() => nav('/')}>
            ←
          </button>
        }
        right={
          <>
            <AudioToggles />
            <button className="icon-btn" type="button" aria-label={c.recent} onClick={() => setShowRecent(true)}>
              ≡
            </button>
            <div className="lang-toggle" aria-label={content.settings.language}>
              <button type="button" className={locale === 'en' ? 'active' : ''} onClick={() => setLocale('en')}>
                EN
              </button>
              <button
                type="button"
                className={locale === 'zh-Hant' ? 'active' : ''}
                onClick={() => setLocale('zh-Hant')}
              >
                中
              </button>
            </div>
          </>
        }
      />

      <main className="workshop">
        <div className="station-intro">
          <h1>{c.title}</h1>
          {!readyUrl && <p>{c.description}</p>}
        </div>

        {readyUrl && sealedCard ? (
          <>
            <CardFace card={sealedCard} sealed />
            <div className="station-actions">
              <h2 style={{ margin: 0, fontFamily: 'var(--font-hand)', fontSize: '1.6rem' }}>{c.readyTitle}</h2>
              <ShareQr url={readyUrl} label={c.qrHint} saveLabel={c.saveQr} />
              <button className="btn btn-gold" type="button" disabled={busy} onClick={() => void share()}>
                {busy ? c.sharing : c.share}
              </button>
              <div className="row">
                <button className="btn btn-ghost" type="button" onClick={() => void copyOnly()}>
                  {c.copy}
                </button>
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => {
                    setReadyUrl(null)
                    setFeedback(null)
                  }}
                >
                  {c.editAgain}
                </button>
                <Link className="btn btn-ghost" to={openPathFromShareUrl(readyUrl)}>
                  {c.open}
                </Link>
              </div>
              {feedback && <p className="feedback">{feedback}</p>}
              <p className="privacy" style={{ wordBreak: 'break-all' }}>
                {readyUrl}
              </p>
              <p className="privacy">{c.shareHow}</p>
              <p className="privacy credits">{content.settings.credits}</p>
            </div>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              seal()
            }}
          >
            <div className="wish-style" role="group" aria-label={c.wishStyleLabel}>
              <span className="wish-style-label">{c.wishStyleLabel}</span>
              <div className="lang-toggle wish-toggle">
                <button
                  type="button"
                  className={wishStyle === 'classic' ? 'active' : ''}
                  onClick={() => applyWishStyle('classic')}
                >
                  {c.wishClassic}
                </button>
                <button
                  type="button"
                  className={wishStyle === 'ken' ? 'active' : ''}
                  onClick={() => applyWishStyle('ken')}
                >
                  {c.wishKen}
                </button>
              </div>
            </div>

            <CardFace
              card={card}
              fields={{
                editable: true,
                disabled: busy,
                title: liveTitle,
                to,
                from,
                message: liveMessage,
                onTitle: (v) => {
                  setTouchedTitle(true)
                  setTitle(v)
                },
                onTo: setTo,
                onFrom: setFrom,
                onMessage: (v) => {
                  setTouchedMsg(true)
                  setMessage(v)
                },
              }}
            />
            <p className="privacy" style={{ marginTop: '0.5rem' }}>
              {messageHint(locale)}
            </p>
            <div className="station-actions" style={{ marginTop: '1rem' }}>
              <div className="row">
                <button className="btn btn-gold" type="submit" disabled={busy}>
                  {busy ? c.sealing : c.seal}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setPreview(true)}>
                  {c.preview}
                </button>
              </div>
              <p className="privacy">{c.privacy}</p>
              <p className="privacy credits">{content.settings.credits}</p>
              <p className="privacy disclaimer">{content.settings.disclaimer}</p>
            </div>
          </form>
        )}
      </main>

      {preview && (
        <div className="letter-overlay" role="dialog" aria-modal="true">
          <div className="letter-sheet">
            <CardFace
              card={normalizeCard({
                ...card,
                message: card.message || wishDefault,
                title: card.title || titleDefault,
              })}
            />
            <div className="row" style={{ marginTop: '0.75rem' }}>
              <button className="btn" type="button" onClick={() => setPreview(false)}>
                {content.settings.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {showRecent && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <h2>{c.recent}</h2>
              <button className="icon-btn" type="button" onClick={() => setShowRecent(false)}>
                ✕
              </button>
            </div>
            {feedback && <p className="feedback">{feedback}</p>}
            {recent.length === 0 ? (
              <p className="privacy">{c.emptyRecent}</p>
            ) : (
              <div className="recent-list">
                {recent.map((item) => (
                  <article key={item.id} className="recent-item">
                    <strong>{item.card.to || item.card.title || titleDefault}</strong>
                    <span className="privacy">{new Date(item.createdAt).toLocaleString()}</span>
                    <div className="row">
                      <a className="btn" href={item.url}>
                        {c.open}
                      </a>
                      <button
                        className="btn btn-ghost"
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(item.url)
                            setFeedback(c.copied)
                          } catch {
                            setFeedback(locale === 'zh-Hant' ? '複製失敗' : 'Copy failed')
                          }
                        }}
                      >
                        {c.copy}
                      </button>
                      <button
                        className="btn btn-danger"
                        type="button"
                        onClick={() => {
                          setRecent(removeManaged(item.id))
                          setFeedback(locale === 'zh-Hant' ? '已刪除。' : 'Deleted.')
                        }}
                      >
                        {c.delete}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
