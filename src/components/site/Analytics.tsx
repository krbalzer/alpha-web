'use client'
import Script from 'next/script'
import { useEffect, useState } from 'react'

/** GA4 (property "Alpha Aesthetics Partners"). Not a secret. Loads only on the real domain, after the page is interactive,
 *  so vercel.app previews and local dev never pollute the data. Enhanced measurement tracks client-side navigation. */
const GA_ID = 'G-6L33GFQNRJ'
const LIVE = /(^|\.)partnerwithalpha\.com$/

export function Analytics() {
  const [on, setOn] = useState(false)
  useEffect(() => { setOn(LIVE.test(location.hostname)) }, [])
  if (!on) return null
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}')`}</Script>
    </>
  )
}
