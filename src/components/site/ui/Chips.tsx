import './ui.css'

/** Filter pills: mono caps, the selected one filled. */
export function Chips<K extends string>({ items, value, onChange, label }: { items: { key: K; label: string }[]; value: K; onChange: (k: K) => void; label: string }) {
  return (
    <div className="ui-chips" role="group" aria-label={label}>
      {items.map((x) => <button key={x.key} type="button" className={'ui-chip' + (x.key === value ? ' is-on' : '')} aria-pressed={x.key === value} onClick={() => onChange(x.key)}>{x.label}</button>)}
    </div>
  )
}
