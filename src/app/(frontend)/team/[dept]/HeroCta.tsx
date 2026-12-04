'use client'
import React, { useEffect, useState } from 'react'

/**
 * Department hero actions, mirroring the home hero: one button and one underlined link.
 * "Ask Finance" opens Let's Talk; the submit route reads ?ask= and tags the lead's topic ("Asked Finance").
 * "See what we run" only shows when the page has a scope table (#run).
 */
export function HeroCta({ name }: { name: string }) {
  const [run, setRun] = useState(false)
  useEffect(() => { setRun(!!document.getElementById('run')) }, [])
  return (
    <div className="sg_hcta">
      <a className="sg_hbtn" href={`/talk?ask=${encodeURIComponent(name)}`}>Ask {name} <span aria-hidden="true">→</span></a>
      {run ? <a className="sg_hlink" href="#run">See what we run</a> : null}
    </div>
  )
}
