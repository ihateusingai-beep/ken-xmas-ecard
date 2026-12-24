import { useEffect, useState } from 'react'
import { useLocale } from '../lib/locale'

const LS = 'ken-xmas.coach.v1'

type Props = {
  onDismiss: () => void
  /** Real skip — must open the letter (hint alone was dead). */
  onSkipToLetter?: () => void
  visible: boolean
}

export function CoachOverlay({ visible, onDismiss, onSkipToLetter }: Props) {
  const { content } = useLocale()
  const c = content.play.coach
  if (!visible) return null

  const dismiss = () => {
    try {
      localStorage.setItem(LS, '1')
    } catch {
      /* ignore */
    }
    onDismiss()
  }

  return (
    <div className="coach" role="dialog" aria-modal="true" aria-label={c.title}>
      <div className="coach-card">
        <div className="coach-figure" aria-hidden>
          <div className="coach-helper" />
          <div className="coach-arrows">← →</div>
        </div>
        <h2>{c.title}</h2>
        <ol className="coach-steps">
          <li>{c.step1}</li>
          <li>{c.step2}</li>
          <li>{c.step3}</li>
        </ol>
        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
          <button className="btn btn-gold" type="button" onClick={dismiss}>
            {c.gotIt}
          </button>
          {onSkipToLetter && (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                dismiss()
                onSkipToLetter()
              }}
            >
              {content.play.skipToLetter}
            </button>
          )}
        </div>
        <p className="privacy" style={{ marginTop: 8 }}>
          {c.hint}
        </p>
      </div>
    </div>
  )
}

export function shouldShowCoach(): boolean {
  try {
    return localStorage.getItem(LS) !== '1'
  } catch {
    return true
  }
}

/** Mark coach seen without UI (e.g. after first letter open). */
export function markCoachSeen() {
  try {
    localStorage.setItem(LS, '1')
  } catch {
    /* ignore */
  }
}

export function useCoachGate() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    setShow(shouldShowCoach())
  }, [])
  return {
    showCoach: show,
    dismissCoach: () => setShow(false),
  }
}
