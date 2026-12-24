import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'

type Props = {
  url: string
  label: string
  saveLabel: string
  size?: number
}

export function ShareQr({ url, label, saveLabel, size = 220 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !url) return
    let cancelled = false
    setErr(null)
    void QRCode.toCanvas(canvas, url, {
      width: size,
      margin: 2,
      color: { dark: '#2a1f18', light: '#fffaf3' },
      errorCorrectionLevel: 'M',
    }).catch(() => {
      if (!cancelled) setErr('QR failed')
    })
    return () => {
      cancelled = true
    }
  }, [url, size])

  const savePng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'ken-xmas-card-qr.png'
    a.click()
  }

  return (
    <div className="qr-box">
      <p className="privacy" style={{ marginBottom: 8 }}>
        {label}
      </p>
      <canvas ref={canvasRef} width={size} height={size} className="qr-canvas" />
      {err && <p className="feedback err">{err}</p>}
      <button className="btn btn-ghost" type="button" onClick={savePng} style={{ marginTop: 8 }}>
        {saveLabel}
      </button>
    </div>
  )
}
