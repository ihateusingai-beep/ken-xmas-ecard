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
  }
  play: {
    loading: string
    instruction: string
    giftReady: string
    letterReady: string
    openLetter: string
    badge: string
    replay: string
    createOwn: string
    tuck: string
    reread: string
    from: (name: string) => string
    defaultTitle: string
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
    shareText: 'A private Christmas surprise is waiting for you.',
    qrHint: 'Scan this QR (best for WhatsApp / AirDrop photo). No account needed.',
    saveQr: 'Save QR image',
    shareHow: 'Free · no sign-up · link is the card (compressed). Prefer QR if the link feels long.',
  },
  play: {
    loading: 'Warming up the workshop…',
    instruction: 'Drag the helper left & right · or hold ← → / A D',
    giftReady: 'Tap a gift',
    letterReady: 'Open the sealed letter',
    openLetter: 'Open letter',
    badge: 'Shake charge',
    replay: 'Start over',
    createOwn: 'Write a new card',
    tuck: 'Tuck letter away',
    reread: 'Read letter again',
    from: (name) => `With love, ${name}`,
    defaultTitle: 'Merry Christmas!',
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
      'BGM: “Happy synths loop with slight christmas feeling” by 3xBlast (CC0 · OpenGameArt). Short cues: original Ken library trims. Gundam cues are accent-only.',
  },
}

const zh: Content = {
  brand: 'Ken 聖誕卡',
  pageTitle: 'Ken 聖誕卡｜私人驚喜',
  create: {
    title: '建立聖誕賀卡',
    description: '直接在卡上寫祝福，蓋章後分享私人連結。',
    titleLabel: '賀卡標題',
    messageLabel: '你的聖誕祝福',
    messagePlaceholder: '寫下你想講嘅聖誕祝福⋯⋯',
    toLabel: '獻給',
    toPlaceholder: '對方的名字',
    fromLabel: '來自',
    fromPlaceholder: '你的名字',
    optional: '選填',
    seal: '蓋章並分享',
    sealing: '蓋章中⋯⋯',
    preview: '預覽揭信',
    readyTitle: '賀卡已準備好',
    share: '分享賀卡',
    sharing: '分享中⋯⋯',
    copy: '複製連結',
    copied: '連結已複製。',
    editAgain: '修改並重新蓋章',
    privacy: '本機保存 · 連結即內容 · 請勿填寫敏感資料。',
    back: '返回賀卡',
    recent: '最近賀卡',
    open: '開啟',
    delete: '刪除',
    emptyRecent: '這個瀏覽器尚未有蓋章賀卡。',
    shareText: '有一份私人聖誕驚喜正在等你打開。',
    qrHint: '用 WhatsApp／相簿傳呢個 QR 最穩（免註冊、免短網址）。',
    saveQr: '儲存 QR 圖片',
    shareHow: '全免費 · 免註冊 · 壓縮連結即內容。覺得 link 長就傳 QR。',
  },
  play: {
    loading: '工作室正在準備禮物⋯⋯',
    instruction: '左右拖小幫手掉禮物 · 或按住 ← → / A D',
    giftReady: '點禮物',
    letterReady: '拆開密封信',
    openLetter: '打開聖誕信',
    badge: '搖晃蓄力',
    replay: '重新開始',
    createOwn: '寫一張新卡',
    tuck: '收起信',
    reread: '再讀一次',
    from: (name) => `來自 ${name} 的祝福`,
    defaultTitle: '聖誕快樂！',
  },
  settings: {
    title: '設定',
    language: '語言',
    createCard: '建立賀卡',
    close: '關閉',
    audio: '聲音',
    music: '聖誕音樂',
    sfx: '音效',
    credits:
      'BGM：3xBlast「Happy synths loop…」（CC0 · OpenGameArt）。短音效：Ken 自有庫裁剪。高達只作氣氛點綴。',
  },
}

export function getContent(locale: Locale): Content {
  return locale === 'zh-Hant' ? zh : en
}

export function messageHint(locale: Locale, n = MESSAGE_MAX): string {
  return locale === 'zh-Hant' ? `最多 ${n} 個字元` : `Up to ${n} characters`
}
