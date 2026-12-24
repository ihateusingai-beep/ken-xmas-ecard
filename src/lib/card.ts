import LZString from 'lz-string'

export type Locale = 'en' | 'zh-Hant'

export type CardData = {
  title?: string
  message?: string
  to?: string
  from?: string
  locale: Locale
}

export type ManagedCard = {
  id: string
  url: string
  createdAt: string
  card: CardData
  to?: string
}

export const TITLE_MAX = 48
export const NAME_MAX = 48
export const MESSAGE_MAX = 300
export const LS_KEY = 'ken-xmas.managed-cards.v1'
export const LOCALES: Locale[] = ['en', 'zh-Hant']

/** Two default templates: Ken voice vs classic warm wish. */
export type WishStyle = 'ken' | 'classic'

const WISH_KEN_EN =
  'Merry Christmas.\nLie flat. Less hustle, more freebies, less noise in the head.\nMay luck drop on the couch, mental load stay light, and lying flat count as a valid life skill this season.'
const WISH_KEN_ZH =
  '聖誕快樂。\n今年主打躺平：少做啲、收多啲，禮物自己跌落嚟；腦入面少啲內耗。\n祝你躺平、不勞而獲，精神健康——聖誕呢排，輕鬆啲就得。'

const WISH_CLASSIC_EN =
  'Merry Christmas.\nWishing you warmth, good rest, and people who make the season feel light.\nMay this winter keep you safe, and the year ahead treat you kindly.'
const WISH_CLASSIC_ZH =
  '聖誕快樂。\n願你呢個冬天被溫暖接住，有得休息，身邊有人令你心安。\n祝身心健康、日子順利，新一年平平安安、輕輕鬆鬆。'

const TITLE_KEN_EN = 'Merry Christmas — lie flat'
const TITLE_KEN_ZH = '聖誕快樂 · 躺平'
const TITLE_CLASSIC_EN = 'Merry Christmas!'
const TITLE_CLASSIC_ZH = '聖誕快樂！'

export function defaultWish(locale: Locale, style: WishStyle = 'classic'): string {
  if (style === 'ken') return locale === 'zh-Hant' ? WISH_KEN_ZH : WISH_KEN_EN
  return locale === 'zh-Hant' ? WISH_CLASSIC_ZH : WISH_CLASSIC_EN
}

export function defaultTitle(locale: Locale, style: WishStyle = 'classic'): string {
  if (style === 'ken') return locale === 'zh-Hant' ? TITLE_KEN_ZH : TITLE_KEN_EN
  return locale === 'zh-Hant' ? TITLE_CLASSIC_ZH : TITLE_CLASSIC_EN
}

export function allDefaultWishes(locale: Locale): string[] {
  return [defaultWish(locale, 'classic'), defaultWish(locale, 'ken')]
}

export function allDefaultTitles(locale: Locale): string[] {
  return [
    defaultTitle(locale, 'classic'),
    defaultTitle(locale, 'ken'),
    locale === 'zh-Hant' ? '聖誕快樂 · 不勞而獲' : 'Merry Christmas — free loot',
  ]
}

function scrub(input: string | undefined, max: number, keepNewline: boolean): string | undefined {
  if (typeof input !== 'string') return undefined
  let out = ''
  const normalized = input.replace(/\r\n?/g, '\n').replace(keepNewline ? /[^\S\n]+/g : /\s+/g, ' ')
  for (const ch of normalized) {
    const cp = ch.codePointAt(0) ?? 0
    if (cp === 127) continue
    if (cp < 32 && (!keepNewline || ch !== '\n')) continue
    out += ch
  }
  const trimmed = out.trim().slice(0, max)
  return trimmed || undefined
}

export function normalizeCard(raw: Partial<CardData> & { locale?: string }): CardData {
  const locale: Locale = raw.locale === 'zh-Hant' ? 'zh-Hant' : 'en'
  return {
    locale,
    title: scrub(raw.title, TITLE_MAX, false)?.replace(/[\uD800-\uDFFF]/gu, '') || undefined,
    message: scrub(raw.message, MESSAGE_MAX, true),
    to: scrub(raw.to, NAME_MAX, false),
    from: scrub(raw.from, NAME_MAX, false),
  }
}

export function isDefaultCard(card: CardData, locale: Locale): boolean {
  const wishes = allDefaultWishes(locale)
  const titles = allDefaultTitles(locale)
  const msg = card.message ?? defaultWish(locale, 'classic')
  return (
    !card.to &&
    !card.from &&
    (!card.title || titles.includes(card.title)) &&
    wishes.includes(msg)
  )
}

/** Compact wire for shorter compressed URLs */
type Wire = { t?: string; m?: string; o?: string; f?: string; l?: 'en' | 'zh' }

function toWire(card: CardData): Wire {
  const w: Wire = {}
  if (card.title) w.t = card.title
  if (card.message) w.m = card.message
  if (card.to) w.o = card.to
  if (card.from) w.f = card.from
  w.l = card.locale === 'zh-Hant' ? 'zh' : 'en'
  return w
}

function fromWire(w: Wire): CardData {
  return normalizeCard({
    title: w.t,
    message: w.m,
    to: w.o,
    from: w.f,
    locale: w.l === 'zh' ? 'zh-Hant' : 'en',
  })
}

/** Base URL for shares (honours Vite BASE_URL for GitHub project Pages). */
export function shareBaseUrl(href = typeof window !== 'undefined' ? window.location.href : 'http://localhost/'): string {
  const u = new URL(href)
  // HashRouter: keep path to index, put route in hash
  const base = import.meta.env.BASE_URL || './'
  // Resolve document base
  const root = new URL(base, u.href)
  // strip hash/search from root file URL
  root.search = ''
  root.hash = ''
  return root.toString().replace(/index\.html$/, '')
}

export function cardFromSearch(url: string | URL): CardData | null {
  const raw = typeof url === 'string' ? url : url.toString()
  // Support both `?c=` on location and inside hash (`#/?c=`)
  let u: URL
  try {
    u = new URL(raw, typeof window !== 'undefined' ? window.location.origin : 'http://local')
  } catch {
    return null
  }

  const fromQuery = (params: URLSearchParams): CardData | null => {
    const packed = params.get('c')
    if (packed) {
      try {
        const json = LZString.decompressFromEncodedURIComponent(packed)
        if (!json) return null
        return fromWire(JSON.parse(json) as Wire)
      } catch {
        return null
      }
    }
    if (params.get('card') === '1') {
      const lang = params.get('lang')
      return normalizeCard({
        title: params.get('title') ?? undefined,
        message: params.get('message') ?? undefined,
        to: params.get('to') ?? undefined,
        from: params.get('from') ?? undefined,
        locale: lang === 'zh-Hant' ? 'zh-Hant' : 'en',
      })
    }
    return null
  }

  // 1) standard search
  const a = fromQuery(u.searchParams)
  if (a) return a

  // 2) hash route query: #/ or #/?c=...
  if (u.hash.includes('?')) {
    const q = u.hash.slice(u.hash.indexOf('?') + 1)
    const b = fromQuery(new URLSearchParams(q))
    if (b) return b
  }

  return null
}

/** Default share = compressed hash link (no server, free, GH Pages OK). */
export function cardToShareUrl(base: string, card: CardData): string {
  const root = (base.startsWith('http') ? base : shareBaseUrl()).replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  const packed = LZString.compressToEncodedURIComponent(JSON.stringify(toWire(card)))
  return `${root}#/?c=${packed}`
}

export function openPathFromShareUrl(shareUrl: string): { pathname: string; search: string } {
  try {
    const u = new URL(shareUrl)
    const h = u.hash.replace(/^#/, '') || '/'
    if (h.includes('?')) {
      const q = h.slice(h.indexOf('?'))
      return { pathname: '/', search: q.startsWith('?') ? q : `?${q}` }
    }
    const path = h.startsWith('/') ? h.split('?')[0]! : `/${h.split('?')[0]!}`
    return { pathname: path || '/', search: '' }
  } catch {
    return { pathname: '/', search: '' }
  }
}

function uid(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 22)
}

export function loadManaged(_now = new Date()): ManagedCard[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((x): x is ManagedCard => !!x && typeof x.id === 'string' && typeof x.url === 'string')
      .slice(0, 20)
  } catch {
    return []
  }
}

export function saveManaged(card: CardData, url: string): ManagedCard[] {
  const entry: ManagedCard = {
    id: uid(),
    url,
    createdAt: new Date().toISOString(),
    card,
    to: card.to,
  }
  const next = [entry, ...loadManaged().filter((c) => c.url !== url)].slice(0, 20)
  localStorage.setItem(LS_KEY, JSON.stringify(next))
  return next
}

export function removeManaged(id: string): ManagedCard[] {
  const next = loadManaged().filter((c) => c.id !== id)
  localStorage.setItem(LS_KEY, JSON.stringify(next))
  return next
}

export async function shareOrCopy(payload: {
  title: string
  text: string
  url: string
}): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(payload)
      return 'shared'
    } catch (e) {
      if (e && typeof e === 'object' && 'name' in e && (e as { name: string }).name === 'AbortError') {
        return 'cancelled'
      }
    }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(payload.url)
      return 'copied'
    } catch {
      return 'failed'
    }
  }
  return 'failed'
}
