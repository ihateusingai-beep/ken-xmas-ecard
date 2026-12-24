import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { AudioToggles } from '../components/AudioToggles'
import { CardFace } from '../components/CardFace'
import {
  cardFromSearch,
  defaultWish,
  normalizeCard,
  type CardData,
} from '../lib/card'
import { useAudio } from '../lib/audio'
import { useLocale } from '../lib/locale'
import { PlayScene, type Gift } from '../scene/PlayScene'

type Phase = 'boot' | 'play' | 'letter'

export function PlayPage() {
  const { locale, setLocale, content } = useLocale()
  const audio = useAudio()
  const [runId, setRunId] = useState(0)
  const [phase, setPhase] = useState<Phase>('boot')
  const [charge, setCharge] = useState(0)
  const [gifts, setGifts] = useState<Gift[]>([])
  const [letterOpen, setLetterOpen] = useState(false)
  const [letterFound, setLetterFound] = useState(false)

  const card: CardData = useMemo(() => {
    const fromUrl = cardFromSearch(window.location.href)
    if (fromUrl) {
      return normalizeCard({
        ...fromUrl,
        message: fromUrl.message || defaultWish(fromUrl.locale),
        title: fromUrl.title || (fromUrl.locale === 'zh-Hant' ? '聖誕快樂！' : 'Merry Christmas!'),
      })
    }
    return normalizeCard({
      locale,
      message: defaultWish(locale),
      title: content.play.defaultTitle,
    })
  }, [locale, content.play.defaultTitle])

  useEffect(() => {
    const t = window.setTimeout(() => setPhase('play'), 700)
    return () => window.clearTimeout(t)
  }, [])

  // if URL has explicit locale, prefer it once
  useEffect(() => {
    const fromUrl = cardFromSearch(window.location.href)
    if (fromUrl?.locale && fromUrl.locale !== locale) setLocale(fromUrl.locale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSpawnGift = useCallback((g: Gift) => {
    setGifts((prev) => {
      if (prev.length >= 16) return prev
      return [...prev, g]
    })
    if (g.kind === 'letter') setLetterFound(true)
  }, [])

  const onOpenGift = useCallback((g: Gift) => {
    setGifts((prev) => prev.filter((x) => x.id !== g.id))
    if (g.kind === 'letter') {
      audio.unlock()
      audio.playLetter()
      setLetterOpen(true)
      setPhase('letter')
    }
  }, [audio])

  const openLetter = () => {
    audio.unlock()
    audio.playLetter()
    setLetterOpen(true)
    setPhase('letter')
  }

  const replay = () => {
    setGifts([])
    setCharge(0)
    setLetterOpen(false)
    setLetterFound(false)
    setRunId((n) => n + 1)
    setPhase('boot')
    window.setTimeout(() => setPhase('play'), 500)
  }

  if (phase === 'boot') {
    return (
      <div className="loading-boot">
        <div className="spin" />
        <div>{content.play.loading}</div>
      </div>
    )
  }

  return (
    <div className="play-root">
      <PlayScene
        key={runId}
        charge={charge}
        setCharge={setCharge}
        gifts={gifts}
        onSpawnGift={onSpawnGift}
        onOpenGift={onOpenGift}
        letterOpened={letterOpen}
        enabled={phase === 'play' && !letterOpen}
      />

      <div className="hud">
        <div className="hud-top">
          <AppBar
            showBrandLink
            right={
              <>
                <AudioToggles />
                <Link className="btn btn-ghost" to="/create" style={{ textDecoration: 'none' }}>
                  {content.settings.createCard}
                </Link>
                <div className="lang-toggle">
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
        </div>

        <div className="center-hint" style={{ pointerEvents: 'none' }}>
          {!letterFound && (
            <>
              <div className="pill" style={{ margin: '0 auto 0.5rem' }}>
                {content.play.badge}
              </div>
              <div>{content.play.instruction}</div>
              <div className="charge hud-ticks" style={{ margin: '0.65rem auto 0' }}>
                <span style={{ width: `${Math.round(charge * 100)}%` }} />
              </div>
            </>
          )}
          {letterFound && !letterOpen && <div>{content.play.letterReady}</div>}
        </div>

        <div className="hud-bottom">
          <div className="pill">{content.play.giftReady}</div>
          {letterFound && !letterOpen && (
            <button className="btn btn-gold" type="button" onClick={openLetter}>
              {content.play.openLetter}
            </button>
          )}
        </div>
      </div>

      {letterOpen && (
        <div className="letter-overlay" role="dialog" aria-modal="true">
          <div className="letter-sheet">
            <div className="pill" style={{ marginBottom: 10 }}>
              {content.play.defaultTitle}
            </div>
            <CardFace card={card} />
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn btn-ghost" type="button" onClick={() => setLetterOpen(false)}>
                {content.play.tuck}
              </button>
              <button className="btn" type="button" onClick={() => setLetterOpen(true)}>
                {content.play.reread}
              </button>
              <button className="btn" type="button" onClick={replay}>
                {content.play.replay}
              </button>
              <Link className="btn btn-gold" to="/create" style={{ textDecoration: 'none' }}>
                {content.play.createOwn}
              </Link>
            </div>
            <p className="privacy credits" style={{ marginTop: 10 }}>
              {content.settings.credits}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
