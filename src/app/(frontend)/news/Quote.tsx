/** A verbatim quote with the person behind it: photo, name, role, linked to their page when they have one. */
export type Q = { text: string; name: string; role: string; img: string; href: string }

export function Who({ q }: { q: Q }) {
  const inner = (
    <>
      {q.img ? <img className="nw_av" src={q.img} alt="" /> : <span className="nw_av is-init">{q.name.slice(0, 1)}</span>}
      <span><b>{q.name}</b>{q.role ? <span>{q.role}</span> : null}</span>
    </>
  )
  return q.href ? <a className="nw_who" href={q.href}>{inner}</a> : <span className="nw_who">{inner}</span>
}

export function PullQuote({ q }: { q: Q }) {
  return (
    <figure className="nw_pull">
      <blockquote>“{q.text}”</blockquote>
      <figcaption><Who q={q} /></figcaption>
    </figure>
  )
}
