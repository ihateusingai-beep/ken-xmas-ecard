import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useState, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { AudioToggles } from '../components/AudioToggles'
import { CardFace } from '../components/CardFace'
import { CoachOverlay, markCoachSeen, useCoachGate } from '../components/CoachOverlay'
import { StaticCardFallback } from '../components/StaticCardFallback'
import {
  cardFromSearch,
  defaultWish,
  normalizeCard,
  type CardData,
} from '../lib/card'
import { useAudio } from '../lib/audio'
import { useLocale } from '../lib/locale'
import type { Gift } from '../scene/PlayScene'

const PlayScene = lazy(() =>
  import('../scene/PlayScene').then((m) => ({ default: m.PlayScene })),
)

type Phase = 'boot' | 'play' | 'letter'

function canUseWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class ErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() {
    return { err: true }
  }
  componentDidCatch(_e: Error, _i: ErrorInfo) {
    this.props.onError()
  }
  render() {
    if (this.state.err) return null
    return this.props.children
  }
}

export function PlayPage() {
  const { locale, setLocale, content } = useLocale()
  const audio = useAudio()
  const { showCoach, dismissCoach } = useCoachGate()
  const [runId, setRunId] = useState(0)
  const [phase, setPhase] = useState<Phase>('boot')
  const [charge, setCharge] = useState(0)
  const [gifts, setGifts] = useState<Gift[]>([])
  const [letterOpen, setLetterOpen] = useState(false)
  const [letterFound, setLetterFound] = useState(false)
  const [webgl, setWebgl] = useState(true)
  const [sceneError, setSceneError] = useState(false)
  const [letterReveal, setLetterReveal] = useState(false)

  const card: CardData = useMemo(() => {
    const fromUrl = cardFromSearch(window.location.href)
    if (fromUrl) {
      return normalizeCard({
        ...fromUrl,
        message: fromUrl.message || defaultWish(fromUrl.locale),
        title: fromUrl.title || (fromUrl.locale === 'zh-Hant' ? '聖誕快樂 · 不勞而獲' : 'Merry Christmas — free loot'),
      })
    }
    return normalizeCard({
      locale,
      message: defaultWish(locale),
      title: content.play.defaultTitle,
    })
  }, [locale, content.play.defaultTitle])

  useEffect(() => {
    setWebgl(canUseWebGL())
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => setPhase('play'), 500)
    return () => window.clearTimeout(t)
  }, [runId])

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

  const openLetter = useCallback(() => {
    audio.unlock()
    audio.playLetter()
    markCoachSeen()
    dismissCoach()
    setLetterReveal(false)
    setLetterOpen(true)
    setPhase('letter')
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setLetterReveal(true))
    })
  }, [audio, dismissCoach])

  /** Close letter overlay and restore play controls (was stuck on phase=letter). */
  const tuckLetter = useCallback(() => {
    setLetterOpen(false)
    setLetterReveal(false)
    setPhase('play')
  }, [])

  const onOpenGift = useCallback(
    (g: Gift) => {
      setGifts((prev) => prev.filter((x) => x.id !== g.id))
      if (g.kind === 'letter') openLetter()
    },
    [openLetter],
  )

  const replay = () => {
    setGifts([])
    setCharge(0)
    setLetterOpen(false)
    setLetterFound(false)
    setLetterReveal(false)
    setSceneError(false)
    setRunId((n) => n + 1)
    setPhase('boot')
  }

  const use3d = webgl && !sceneError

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
      {use3d ? (
        <Suspense
          fallback={
            <div className="loading-boot">
              <div className="spin" />
              <div>{content.play.loading}</div>
            </div>
          }
        >
          <ErrorBoundary onError={() => setSceneError(true)}>
            <PlayScene
              key={runId}
              charge={charge}
              setCharge={setCharge}
              gifts={gifts}
              onSpawnGift={onSpawnGift}
              onOpenGift={onOpenGift}
              letterOpened={letterOpen}
              enabled={phase === 'play' && !letterOpen && !showCoach}
            />
          </ErrorBoundary>
        </Suspense>
      ) : (
        !letterOpen && <StaticCardFallback card={card} onOpenLetter={openLetter} />
      )}

      {use3d && (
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
            {!letterFound && !showCoach && (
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
            <button className="btn btn-ghost" type="button" onClick={openLetter} style={{ marginLeft: 'auto' }}>
              {content.play.skipToLetter}
            </button>
          </div>
        </div>
      )}

      <CoachOverlay
        visible={showCoach && use3d && !letterOpen}
        onDismiss={() => {
          dismissCoach()
          audio.unlock()
        }}
        onSkipToLetter={openLetter}
      />

      {letterOpen && (
        <div className={`letter-overlay${letterReveal ? ' reveal' : ''}`} role="dialog" aria-modal="true">
          <div className={`letter-sheet ceremony${letterReveal ? ' in' : ''}`}>
            <div className="wax-seal" aria-hidden>
              ✶
            </div>
            <p className="letter-kicker">{content.play.letterKicker}</p>
            <CardFace card={card} ceremonial />
            <div className="row letter-actions">
              {use3d && (
                <button className="btn btn-ghost" type="button" onClick={tuckLetter}>
                  {content.play.tuck}
                </button>
              )}
              <button className="btn" type="button" onClick={replay}>
                {content.play.replay}
              </button>
              <Link className="btn btn-gold" to="/create" style={{ textDecoration: 'none' }}>
                {content.play.createOwn}
              </Link>
            </div>
            <p className="privacy credits">{content.settings.credits}</p>
            <p className="privacy disclaimer">{content.settings.disclaimer}</p>
          </div>
        </div>
      )}
    </div>
  )
}
