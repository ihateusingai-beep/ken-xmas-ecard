import { Link } from 'react-router-dom'
import { publicUrl } from '../lib/asset'
import { useLocale } from '../lib/locale'

type Props = {
  left?: React.ReactNode
  right?: React.ReactNode
  showBrandLink?: boolean
}

export function AppBar({ left, right, showBrandLink = true }: Props) {
  const { content } = useLocale()
  const brand = (
    <span className="appbar-brand">
      <img src={publicUrl('icon.jpg')} alt="" width={28} height={28} />
      {content.brand}
    </span>
  )

  return (
    <header className="appbar">
      <div style={{ minWidth: 40 }}>{left}</div>
      {showBrandLink ? (
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          {brand}
        </Link>
      ) : (
        brand
      )}
      <div style={{ minWidth: 40, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>{right}</div>
    </header>
  )
}
