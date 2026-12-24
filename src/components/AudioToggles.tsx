import { useAudio } from '../lib/audio'
import { useLocale } from '../lib/locale'

/** Compact music / sfx toggles — unlocks audio on first tap. */
export function AudioToggles() {
  const a = useAudio()
  const { content } = useLocale()
  const s = content.settings

  return (
    <div className="audio-toggles" role="group" aria-label={s.audio}>
      <button
        type="button"
        className={`btn btn-ghost audio-btn${a.musicOn ? ' on' : ''}`}
        onClick={() => {
          a.unlock()
          a.setMusicOn(!a.musicOn)
        }}
        title={s.music}
        aria-pressed={a.musicOn}
      >
        {a.musicOn ? '♪' : 'muted'}
      </button>
      <button
        type="button"
        className={`btn btn-ghost audio-btn${a.sfxOn ? ' on' : ''}`}
        onClick={() => {
          a.unlock()
          a.setSfxOn(!a.sfxOn)
        }}
        title={s.sfx}
        aria-pressed={a.sfxOn}
      >
        {a.sfxOn ? 'SFX' : 'SFX off'}
      </button>
    </div>
  )
}
