import { Howl } from 'howler'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { publicUrl } from './asset'

const LS_MUSIC = 'ken-xmas.music.v2'
const LS_SFX = 'ken-xmas.sfx.v2'

type AudioApi = {
  musicOn: boolean
  sfxOn: boolean
  unlocked: boolean
  setMusicOn: (v: boolean) => void
  setSfxOn: (v: boolean) => void
  unlock: () => void
  playSeal: () => void
  playLetter: () => void
  ensureBgm: () => void
}

const AudioCtx = createContext<AudioApi | null>(null)

function readFlag(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key)
    if (v === null) return fallback
    return v === '1'
  } catch {
    return fallback
  }
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const [musicOn, setMusicOnState] = useState(() => readFlag(LS_MUSIC, true))
  const [sfxOn, setSfxOnState] = useState(() => readFlag(LS_SFX, true))
  const [unlocked, setUnlocked] = useState(false)
  const bgm = useRef<Howl | null>(null)
  const seal = useRef<Howl | null>(null)
  const letter = useRef<Howl | null>(null)
  const unlockedRef = useRef(false)
  const musicOnRef = useRef(musicOn)
  const loadedRef = useRef(false)
  musicOnRef.current = musicOn

  const ensureLoaded = useCallback(() => {
    if (loadedRef.current) return
    loadedRef.current = true
    bgm.current = new Howl({
      src: [publicUrl('audio/xmas-loop.mp3')],
      loop: true,
      volume: 0.28,
      html5: true,
      preload: true,
    })
    seal.current = new Howl({
      src: [publicUrl('audio/sfx-seal.mp3')],
      volume: 0.55,
      preload: true,
    })
    letter.current = new Howl({
      src: [publicUrl('audio/sfx-letter.mp3')],
      volume: 0.5,
      preload: true,
    })
  }, [])

  useEffect(() => {
    return () => {
      bgm.current?.unload()
      seal.current?.unload()
      letter.current?.unload()
      bgm.current = null
      seal.current = null
      letter.current = null
      loadedRef.current = false
    }
  }, [])

  const setMusicOn = useCallback(
    (v: boolean) => {
      setMusicOnState(v)
      try {
        localStorage.setItem(LS_MUSIC, v ? '1' : '0')
      } catch {
        /* ignore */
      }
      if (v && unlockedRef.current) {
        ensureLoaded()
        const h = bgm.current
        if (h && !h.playing()) h.play()
      } else {
        bgm.current?.pause()
      }
    },
    [ensureLoaded],
  )

  const setSfxOn = useCallback((v: boolean) => {
    setSfxOnState(v)
    try {
      localStorage.setItem(LS_SFX, v ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [])

  const unlock = useCallback(() => {
    ensureLoaded()
    if (unlockedRef.current) {
      if (musicOnRef.current && bgm.current && !bgm.current.playing()) bgm.current.play()
      return
    }
    unlockedRef.current = true
    setUnlocked(true)
    const h = bgm.current
    if (musicOnRef.current && h && !h.playing()) {
      try {
        h.play()
      } catch {
        /* blocked */
      }
    }
  }, [ensureLoaded])

  const ensureBgm = useCallback(() => {
    if (!unlockedRef.current || !musicOnRef.current) return
    ensureLoaded()
    const h = bgm.current
    if (h && !h.playing()) h.play()
  }, [ensureLoaded])

  const playSeal = useCallback(() => {
    if (!sfxOn) return
    ensureLoaded()
    seal.current?.play()
  }, [sfxOn, ensureLoaded])

  const playLetter = useCallback(() => {
    if (!sfxOn) return
    ensureLoaded()
    letter.current?.play()
  }, [sfxOn, ensureLoaded])

  const api = useMemo(
    () => ({
      musicOn,
      sfxOn,
      unlocked,
      setMusicOn,
      setSfxOn,
      unlock,
      playSeal,
      playLetter,
      ensureBgm,
    }),
    [musicOn, sfxOn, unlocked, setMusicOn, setSfxOn, unlock, playSeal, playLetter, ensureBgm],
  )

  return <AudioCtx.Provider value={api}>{children}</AudioCtx.Provider>
}

export function useAudio(): AudioApi {
  const v = useContext(AudioCtx)
  if (!v) throw new Error('useAudio outside provider')
  return v
}
