import type { Locale } from './card'
import { MESSAGE_MAX } from './card'

export type Content = {
  brand: string
  pageTitle: string
  create: {
    title: string
    description: string
    titleLabel: string
    messageLabel: string
    messagePlaceholder: string
    toLabel: string
    toPlaceholder: string
    fromLabel: string
    fromPlaceholder: string
    optional: string
    seal: string
    sealing: string
    preview: string
    readyTitle: string
    share: string
    sharing: string
    copy: string
    copied: string
    editAgain: string
    privacy: string
    back: string
    recent: string
    open: string
    delete: string
    emptyRecent: string
    shareText: string
    qrHint: string
    saveQr: string
    shareHow: string
    wishStyleLabel: string
    wishKen: string
    wishClassic: string
  }
  play: {
    loading: string
    instruction: string
    giftReady: string
    letterReady: string
    openLetter: string
    emptyGift: string
    letterHint: string
    badge: string
    replay: string
    createOwn: string
    tuck: string
    reread: string
    from: (name: string) => string
    defaultTitle: string
    skipToLetter: string
    letterKicker: string
    fallbackTitle: string
    fallbackBody: string
    try3d: string
    coach: {
      title: string
      step1: string
      step2: string
      step3: string
      gotIt: string
      hint: string
    }
  }
  settings: {
    title: string
    language: string
    createCard: string
    close: string
    audio: string
    music: string
    sfx: string
    credits: string
    disclaimer: string
  }
}

const en: Content = {
  brand: 'Ken Xmas',
  pageTitle: 'Ken Xmas｜Private Christmas card',
  create: {
    title: 'Create Christmas card',
    description: 'Write on the card, seal it, then share your private link.',
    titleLabel: 'Card title',
    messageLabel: 'Your Christmas wish',
    messagePlaceholder: 'Write your own Christmas wish…',
    toLabel: 'To',
    toPlaceholder: 'Their name',
    fromLabel: 'From',
    fromPlaceholder: 'Your name',
    optional: 'Optional',
    seal: 'Seal & share',
    sealing: 'Sealing…',
    preview: 'Preview letter',
    readyTitle: 'Your card is ready',
    share: 'Share card',
    sharing: 'Sharing…',
    copy: 'Copy link',
    copied: 'Link copied.',
    editAgain: 'Edit & reseal',
    privacy: 'Local-only · link holds the message · avoid sensitive details.',
    back: 'Back to card',
    recent: 'Recent cards',
    open: 'Open',
    delete: 'Delete',
    emptyRecent: 'No sealed cards in this browser yet.',
    shareText: 'A private Christmas surprise — open it. Zero effort required.',
    qrHint: 'Scan this QR (best for WhatsApp / AirDrop photo). No account needed.',
    saveQr: 'Save QR image',
    shareHow: 'Free · no sign-up · compressed link #/?c=… Prefer QR if the link feels long.',
    wishStyleLabel: 'Default message',
    wishKen: 'Ken style',
    wishClassic: 'Classic wish',
  },
  play: {
    loading: 'Warming up the workshop…',
    instruction: 'Drag the little helper left & right · or hold ← → / A D',
    giftReady: 'Tap gifts · gold one has the card',
    letterReady: 'Gold letter is here — tap it or open below',
    openLetter: 'Open Christmas card',
    emptyGift: 'Not this one — the glowing gold letter holds the card.',
    letterHint: 'Look for the gold envelope with a seal',
    badge: 'Gift charge',
    replay: 'Start over',
    createOwn: 'Write a new card',
    tuck: 'Tuck letter away',
    reread: 'Read letter again',
    from: (name) => `With love, ${name}`,
    defaultTitle: 'Merry Christmas — lie flat',
    skipToLetter: 'Open letter now',
    letterKicker: 'A letter for you',
    fallbackTitle: 'Your Christmas letter is ready',
    fallbackBody: 'This device skipped the 3D workshop. You can still open the letter.',
    try3d: 'Try 3D workshop',
    coach: {
      title: 'How to open the surprise',
      step1: 'The red helper in the middle is yours — drag it left & right.',
      step2: 'Gift boxes drop. One glowing gold envelope is the Christmas card.',
      step3: 'Tap the gold letter (or “Open Christmas card”) to read.',
      gotIt: 'Got it — let’s play',
      hint: 'Or tap “Open letter now” below to skip the game.',
    },
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    createCard: 'Create a card',
    close: 'Close',
    audio: 'Audio',
    music: 'Christmas music',
    sfx: 'Sound effects',
    credits:
      'BGM: Atlas Audio “Merry Christmas” (user pack). Short cues: original library trims. Tiny mecha accents only.',
    disclaimer: 'Personal experimental project · not a commercial product · not affiliated with any brand.',
  },
}

const zh: Content = {
  brand: 'Ken 聖誕卡',
  pageTitle: 'Ken 聖誕卡｜私人驚喜',
  create: {
    title: '整張聖誕卡',
    description: '卡上面寫祝福，蓋完章就分享私人 link。',
    titleLabel: '標題',
    messageLabel: '你想講嘅聖誕說話',
    messagePlaceholder: '想講咩就寫咩⋯⋯',
    toLabel: '俾邊個',
    toPlaceholder: '對方個名',
    fromLabel: '邊個送',
    fromPlaceholder: '你個名',
    optional: '唔填都得',
    seal: '蓋章同分享',
    sealing: '蓋緊章⋯⋯',
    preview: '先睇下信面',
    readyTitle: '搞掂，可以出貨',
    share: '分享出去',
    sharing: '分享緊⋯⋯',
    copy: '抄 link',
    copied: 'link 抄咗。',
    editAgain: '改完再蓋',
    privacy: '只喺呢部機 · link 就係內容 · 敏感嘢唔好寫。',
    back: '返去睇卡',
    recent: '最近啲卡',
    open: '打開',
    delete: '刪',
    emptyRecent: '呢個瀏覽器未有蓋過章嘅卡。',
    shareText: '聖誕驚喜私人貨——撳開就得，唔使努力。',
    qrHint: 'WhatsApp／相簿傳呢個 QR 最穩（唔使註冊、唔使短網址）。',
    saveQr: '儲存 QR 圖',
    shareHow: '免費 · 免註冊 · 壓縮 link #/?c=… 覺得長就傳 QR。',
    wishStyleLabel: '預設祝福',
    wishKen: 'Ken style',
    wishClassic: '正路祝福',
  },
  play: {
    loading: '工作室整緊禮物⋯⋯',
    instruction: '左右拖中間個小幫手掉禮物 · 或者按住 ← → / A D',
    giftReady: '撳禮物 · 金色嗰封先有卡',
    letterReady: '金信封喺度——撳佢，或者下面開卡',
    openLetter: '開聖誕卡',
    emptyGift: '唔係呢盒——發光金信封入面先有聖誕卡。',
    letterHint: '搵有蠟印嘅金信封',
    badge: '禮物蓄力',
    replay: '再來一次',
    createOwn: '自己寫一張',
    tuck: '收埋信',
    reread: '再睇一次',
    from: (name) => `${name} 送上`,
    defaultTitle: '聖誕快樂 · 躺平',
    skipToLetter: '直接開信',
    letterKicker: '有信俾你',
    fallbackTitle: '你份聖誕信準備好',
    fallbackBody: '部機略過 3D 工房都得，直接開信睇祝福。',
    try3d: '試 3D 工房',
    coach: {
      title: '點樣拆驚喜',
      step1: '中間嗰個紅色小幫手係你嘅——左右拖佢。',
      step2: '會掉禮物盒；有一封發光金信封＝聖誕卡。',
      step3: '撳金信封（或者「開聖誕卡」）睇祝福。',
      gotIt: '得，開始',
      hint: '想偷懶就撳下面「直接開信」。',
    },
  },
  settings: {
    title: '設定',
    language: '語言',
    createCard: '整張賀卡',
    close: '閂',
    audio: '聲音',
    music: '聖誕音樂',
    sfx: '音效',
    credits:
      'BGM：Atlas Audio「Merry Christmas」（你提供）。短音效：自有庫裁剪。機甲只作氣氛點綴。',
    disclaimer: '個人實驗作品 · 唔係商業產品 · 同任何品牌無關。',
  },
}

export function getContent(locale: Locale): Content {
  return locale === 'zh-Hant' ? zh : en
}

export function messageHint(locale: Locale, n = MESSAGE_MAX): string {
  return locale === 'zh-Hant' ? `最多 ${n} 個字（口語都得）` : `Up to ${n} characters`
}
