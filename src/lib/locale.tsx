import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Locale } from './card'
import { getContent, type Content } from './i18n'

const LS_LOCALE = 'ken-xmas.locale'

type Ctx = {
  locale: Locale
  setLocale: (l: Locale) => void
  content: Content
}

const LocaleContext = createContext<Ctx | null>(null)

function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(LS_LOCALE)
    if (saved === 'zh-Hant' || saved === 'en') return saved
  } catch {
    /* ignore */
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh-Hant' : 'en'
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    typeof window === 'undefined' ? 'en' : detectLocale(),
  )

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    try {
      localStorage.setItem(LS_LOCALE, l)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    document.title = getContent(locale).pageTitle
    document.documentElement.lang = locale === 'zh-Hant' ? 'zh-Hant' : 'en'
  }, [locale])

  const value = useMemo(
    () => ({ locale, setLocale, content: getContent(locale) }),
    [locale],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale outside provider')
  return ctx
}
