import { useEffect, useRef } from 'react'
import Header from '../components/layout/Header.jsx'
import Footer from '../components/layout/Footer.jsx'

export default function SiteLayout({
  headerSolid,
  headerAway,
  onOpenJoin,
  children,
}) {
  const grainRef = useRef(null)

  useEffect(() => {
    const el = grainRef.current
    if (!el) return
    const canvas = document.createElement('canvas')
    canvas.width = 160
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const imgData = ctx.createImageData(160, 160)
    const data = imgData.data
    let seed = 77
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(nextRand() * 255)
      data[i] = v
      data[i + 1] = v
      data[i + 2] = v
      data[i + 3] = 255
    }
    ctx.putImageData(imgData, 0, 0)
    el.style.backgroundImage = `url(${canvas.toDataURL()})`
  }, [])

  return (
    <div className="min-h-screen bg-bg text-ink relative">
      <a
        href="#main"
        className="fixed left-4 -top-[60px] focus-visible:top-3 z-[90] rounded-full bg-accent text-on-accent px-4 py-2 font-medium text-sm no-underline transition-[top] duration-150"
      >
        <span data-editable="shared-skip-link">Skip to content</span>
      </a>

      <div
        ref={grainRef}
        id="grain"
        aria-hidden="true"
        className="film-grain fixed -inset-1/2 z-[80] pointer-events-none opacity-[0.085] mix-blend-overlay bg-repeat"
      />
      <div
        aria-hidden="true"
        className="film-vignette fixed inset-0 z-[80] pointer-events-none"
      />

      <Header solid={headerSolid} away={headerAway} onOpenJoin={onOpenJoin} />

      <main id="main">{children}</main>

      <Footer />
    </div>
  )
}
