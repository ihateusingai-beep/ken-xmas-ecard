import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useState, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { AudioToggles } from '../components/AudioToggles'
import { CardFace } from '../components/CardFace'
import { CoachOverlay, markCoachSeen, useCoachGate } from '../components/CoachOverlay'
import { StaticCardFallback } from '../components/StaticCardFallback'
import {
  cardFromSearch,
  defaultTitle,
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

/** Prefer static card on phones / Save-Data / coarse pointer — skip 3MB three path. */
function preferStaticScene(): boolean {
  try {
    const c = navigator as Navigator & { connection?: { saveData?: boolean } }
    if (c.connection?.saveData) return true
    if (window.matchMedia('(max-width: 720px)').matches) return true
    if (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 900) return true
  } catch {
    /* ignore */
  }
  return false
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
  const [force3d, setForce3d] = useState(false)
  const [sceneError, setSceneError] = useState(false)
  const [letterReveal, setLetterReveal] = useState(false)
  const [giftToast, setGiftToast] = useState<string | null>(null)

  const card: CardData = useMemo(() => {
    const fromUrl = cardFromSearch(window.location.href)
    if (fromUrl) {
      return normalizeCard({
        ...fromUrl,
        message: fromUrl.message || defaultWish(fromUrl.locale, 'classic'),
        title: fromUrl.title || defaultTitle(fromUrl.locale, 'classic'),
      })
    }
    return normalizeCard({
      locale,
      message: defaultWish(locale, 'classic'),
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

  useEffect(() => {
    if (!giftToast) return
    const t = window.setTimeout(() => setGiftToast(null), 2600)
    return () => window.clearTimeout(t)
  }, [giftToast])

  const dropLetterGift = useCallback(() => {
    setGifts((prev) => {
      if (prev.some((g) => g.kind === 'letter')) return prev
      return [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 999),
          kind: 'letter' as const,
          position: [0, 2.6, 0.35] as [number, number, number],
        },
      ]
    })
    setLetterFound(true)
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
    setGiftToast(null)
    setLetterReveal(false)
    setLetterOpen(true)
    setLetterFound(true)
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
      if (g.kind === 'letter') {
        openLetter()
        return
      }
      // Empty box: guide user + guarantee gold letter exists
      setGiftToast(content.play.emptyGift)
      dropLetterGift()
    },
    [openLetter, content.play.emptyGift, dropLetterGift],
  )

  const replay = () => {
    setGifts([])
    setCharge(0)
    setLetterOpen(false)
    setLetterFound(false)
    setLetterReveal(false)
    setSceneError(false)
    setGiftToast(null)
    setRunId((n) => n + 1)
    setPhase('boot')
  }

  const use3d = webgl && !sceneError && (force3d || !preferStaticScene())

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
        !letterOpen && (
          <StaticCardFallback
            onOpenLetter={openLetter}
            onTry3d={
              webgl && !sceneError
                ? () => {
                    setForce3d(true)
                    audio.unlock()
                  }
                : undefined
            }
          />
        )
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
            {giftToast && <div className="gift-toast">{giftToast}</div>}
            {!letterFound && !showCoach && !giftToast && (
              <>
                <div className="pill" style={{ margin: '0 auto 0.5rem' }}>
                  {content.play.badge}
                </div>
                <div>{content.play.instruction}</div>
                <div className="privacy" style={{ marginTop: 6 }}>
                  {content.play.letterHint}
                </div>
                <div className="charge hud-ticks" style={{ margin: '0.65rem auto 0' }}>
                  <span style={{ width: `${Math.round(charge * 100)}%` }} />
                </div>
              </>
            )}
            {letterFound && !letterOpen && !giftToast && <div>{content.play.letterReady}</div>}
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
