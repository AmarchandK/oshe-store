import { Link } from 'react-router-dom'

// An empty clothes hanger swinging gently on a rail: OSHE's "nothing here" picture.
export function HangerArt({ size = 180 }) {
  return (
    <svg className="hanger-art" width={size} height={size * 0.85} viewBox="0 0 200 170" role="img" aria-label="An empty hanger">
      <line className="hanger-rail" x1="22" y1="14" x2="178" y2="14" />
      <g className="hanger-swing">
        <path className="hanger-hook" d="M92 30 C87 21 92 10 100 10 C108 10 113 19 107 26 C103 30 100 32 100 39 V46" />
        <path className="hanger-body" d="M100 46 L36 92 Q29 99 39 100 H161 Q171 99 164 92 Z" />
        <path className="hanger-ghost" d="M46 100 Q56 132 64 160 M154 100 Q144 132 136 160 M64 160 Q100 152 136 160" />
        <circle className="hanger-gleam" cx="100" cy="10" r="2.4" />
      </g>
      <ellipse className="hanger-shadow" cx="100" cy="164" rx="44" ry="4" />
    </svg>
  )
}

export default function EmptyState({ title, text, action, to = '/shop', onAction, small = false }) {
  return (
    <div className={'empty' + (small ? ' empty-small' : '')} role="status">
      <HangerArt size={small ? 120 : 180} />
      <h2 className="empty-title">{title}</h2>
      {text && <p className="muted">{text}</p>}
      {action && (onAction
        ? <button type="button" className="btn btn-ghost" onClick={onAction}>{action}</button>
        : <Link to={to} className="btn btn-primary">{action}</Link>)}
    </div>
  )
}
