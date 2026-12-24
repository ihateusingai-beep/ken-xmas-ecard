import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AudioProvider, useAudio } from './lib/audio'
import { LocaleProvider } from './lib/locale'
import { CreatePage } from './pages/CreatePage'
import { PlayPage } from './pages/PlayPage'
import { useEffect } from 'react'

function GestureUnlock() {
  const { unlock } = useAudio()
  useEffect(() => {
    const once = () => unlock()
    window.addEventListener('pointerdown', once, { once: true })
    window.addEventListener('keydown', once, { once: true })
    return () => {
      window.removeEventListener('pointerdown', once)
      window.removeEventListener('keydown', once)
    }
  }, [unlock])
  return null
}

export default function App() {
  return (
    <LocaleProvider>
      <AudioProvider>
        <GestureUnlock />
        <HashRouter>
          <Routes>
            <Route path="/" element={<PlayPage />} />
            <Route path="/create" element={<CreatePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </AudioProvider>
    </LocaleProvider>
  )
}
