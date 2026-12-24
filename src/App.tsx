import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LocaleProvider } from './lib/locale'
import { CreatePage } from './pages/CreatePage'
import { PlayPage } from './pages/PlayPage'

export default function App() {
  return (
    <LocaleProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<PlayPage />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </LocaleProvider>
  )
}
