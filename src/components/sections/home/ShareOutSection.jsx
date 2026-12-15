import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Container from '../../ui/Container.jsx'
import Button from '../../ui/Button.jsx'

const SLICES = [
  { id: 0, value: 1108200, amount: '£1,108,200', color: 'var(--color-accent)' },
  { id: 1, value: 452600, amount: '£452,600', color: 'var(--color-highlight-warm)' },
  { id: 2, value: 256000, amount: '£256,000', color: 'var(--color-secondary)' },
  { id: 3, value: 95600, amount: '£95,600', color: 'var(--color-highlight-coral)' },
]

const TOTAL_SURPLUS = SLICES.reduce((sum, s) => sum + s.value, 0)
const MEMBER_SHARE = (SLICES[0].value + SLICES[1].value) / TOTAL_SURPLUS
const C_CENTER = 300
const R_RING = 196
const R_DOTS = 262
const N_DOTS = 112

function polarPoint(angle, radius) {
  return [C_CENTER + Math.cos(angle) * radius, C_CENTER + Math.sin(angle) * radius]
}

const ARCS = SLICES.reduce(
  (acc, s) => {
    const gapRad = 0.025
    const sweep = (s.value / TOTAL_SURPLUS) * Math.PI * 2
    const start = acc.a0 + gapRad / 2
    const end = acc.a0 + sweep - gapRad / 2
    const [x0, y0] = polarPoint(start, R_RING)
    const [x1, y1] = polarPoint(end, R_RING)
    const largeArc = end - start > Math.PI ? 1 : 0
    const pathD = `M${x0} ${y0} A${R_RING} ${R_RING} 0 ${largeArc} 1 ${x1} ${y1}`
    const length = R_RING * (end - start)
    const duration = 0.5 + (s.value / TOTAL_SURPLUS) * 2.6

    acc.items.push({ ...s, pathD, length, duration })
    acc.a0 += sweep
    return acc
  },
  { a0: -Math.PI / 2, items: [] },
).items

const OUTER_DOTS = Array.from({ length: N_DOTS }, (_, i) => {
  const a = -Math.PI / 2 + (i / N_DOTS) * Math.PI * 2
  const [cx, cy] = polarPoint(a, R_DOTS)
  return { cx, cy }
})

const OUTER_SPOKES = Array.from({ length: N_DOTS / 4 }, (_, idx) => {
  const i = idx * 4
  const a = -Math.PI / 2 + (i / N_DOTS) * Math.PI * 2
  const [x1, y1] = polarPoint(a, R_RING + 20)
  const [x2, y2] = polarPoint(a, R_DOTS - 8)
  return { x1, y1, x2, y2 }
})

export default function ShareOutSection() {
  const ringRef = useRef(null)
  const spokesRef = useRef(null)
  const hasPlayedRef = useRef(false)
  const [activeSlice, setActiveSlice] = useState(null)
  const [lockedSlice, setLockedSlice] = useState(null)
  const [replayNonce, setReplayNonce] = useState(0)
  const [prefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const highlighted = activeSlice !== null ? activeSlice : lockedSlice

  const applyFinalPose = useCallback(() => {
    const svg = ringRef.current
    const spokesEl = spokesRef.current
    if (!svg) return
    const arcEls = svg.querySelectorAll('[data-ring-arc]')
    arcEls.forEach((el) => {
      gsap.killTweensOf(el)
      el.setAttribute('stroke-dashoffset', '0')
    })
    const dotEls = svg.querySelectorAll('[data-member-dot]')
    dotEls.forEach((el) => {
      gsap.killTweensOf(el)
      el.setAttribute('fill', 'var(--color-accent)')
    })
    if (spokesEl) {
      gsap.killTweensOf(spokesEl)
      spokesEl.setAttribute('opacity', '1')
    }
  }, [])

  const runDrawAnimation = useCallback(() => {
    const svg = ringRef.current
    const spokesEl = spokesRef.current
    if (!svg) return undefined

    const ctx = gsap.context(() => {
      const arcEls = Array.from(svg.querySelectorAll('[data-ring-arc]'))
      const dotEls = Array.from(svg.querySelectorAll('[data-member-dot]'))

      arcEls.forEach((el) => {
        const len = Number(el.getAttribute('data-arc-len') || 0)
        gsap.set(el, { attr: { 'stroke-dashoffset': len } })
      })
      gsap.set(dotEls, { attr: { fill: 'var(--color-ring-dot-off)' } })
      if (spokesEl) gsap.set(spokesEl, { attr: { opacity: 0 } })

      let delay = 0
      arcEls.forEach((el) => {
        const dur = Number(el.getAttribute('data-arc-dur') || 0.8)
        gsap.to(el, {
          attr: { 'stroke-dashoffset': 0 },
          duration: dur,
          delay,
          ease: 'none',
        })
        delay += dur
      })

      const memberEnd = 0.5 * 2 + MEMBER_SHARE * 2.6
      const postDelay = 0.4 + memberEnd

      dotEls.forEach((el, i) => {
        gsap.to(el, {
          attr: { fill: 'var(--color-accent)' },
          duration: 0.3,
          delay: postDelay + i * 0.018,
          ease: 'none',
        })
      })

      if (spokesEl) {
        gsap.to(spokesEl, {
          attr: { opacity: 1 },
          duration: 0.9,
          delay: postDelay,
          ease: 'none',
        })
      }
    }, svg)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const el = ringRef.current
    if (!el) return undefined

    if (prefersReducedMotion) {
      applyFinalPose()
      return undefined
    }

    let cleanupAnim = null

    if (replayNonce > 0) {
      hasPlayedRef.current = true
      cleanupAnim = runDrawAnimation()
      return () => {
        if (cleanupAnim) cleanupAnim()
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasPlayedRef.current) {
          hasPlayedRef.current = true
          cleanupAnim = runDrawAnimation()
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -25% 0px' },
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      if (cleanupAnim) cleanupAnim()
    }
  }, [applyFinalPose, prefersReducedMotion, replayNonce, runDrawAnimation])

  const selectedData = highlighted !== null ? SLICES[highlighted] : null

  return (
    <section
      id="shareout"
      aria-labelledby="shareT"
      data-page-id="home"
      data-section-id="home-shareout"
      className="relative py-[88px] min-[761px]:py-[128px] bg-bg"
    >
      <Container>
        <div className="rv h-px bg-line mb-14 origin-left" />
        <p
          data-editable="home-shareout-kicker"
          className="rv font-mono text-[0.875rem] text-accent mt-0 mb-[18px]"
        >
          Year end, 18 December 2026
        </p>
        <div className="grid grid-cols-1 min-[901px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-y-6 gap-x-[56px] items-end">
          <h2
            id="shareT"
            data-editable="home-shareout-title"
            className="rv font-display font-extrabold text-[clamp(3rem,6.6vw,6.2rem)] leading-none uppercase tracking-[0.005em] max-w-[14ch] text-ink m-0"
          >
            WHERE LAST YEAR&apos;S £1.91M WENT.
          </h2>
          <p
            data-editable="home-shareout-intro"
            className="rv text-[1.125rem] leading-[1.6] text-muted max-w-[56ch] mt-0 mb-[6px]"
          >
            A bank with shareholders pays them first. We have none outside the town, so the
            surplus goes back to the members who saved and borrowed, with a slice kept for hard
            years and a slice for the harbour.
          </p>
        </div>

        <div className="grid grid-cols-1 min-[901px]:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-[clamp(32px,6vw,96px)] items-center mt-14">
          {/* Interactive SVG Donut Ring */}
          <div className="rv relative w-full max-w-[420px] min-[901px]:max-w-[560px] aspect-square justify-self-center">
            <svg
              ref={ringRef}
              id="ringSvg"
              viewBox="0 0 600 600"
              className="w-full h-full block"
              aria-hidden="true"
            >
              {/* Base track circle */}
              <circle
                cx={C_CENTER}
                cy={C_CENTER}
                r={R_RING}
                fill="none"
                stroke="var(--color-ring-track)"
                strokeWidth="34"
              />

              {/* 4 Segmented arcs */}
              {ARCS.map((arc) => {
                const isDimmed = highlighted !== null && highlighted !== arc.id
                const isFocused = highlighted === arc.id
                return (
                  <path
                    key={`arc-${arc.id}`}
                    data-ring-arc="true"
                    data-arc-len={arc.length}
                    data-arc-dur={arc.duration}
                    d={arc.pathD}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={isFocused ? 46 : 34}
                    strokeLinecap="butt"
                    strokeDasharray={arc.length}
                    strokeDashoffset={prefersReducedMotion ? 0 : arc.length}
                    opacity={isDimmed ? 0.3 : 1}
                    className="transition-[stroke-width,opacity] duration-200 cursor-pointer"
                    onMouseEnter={() => setActiveSlice(arc.id)}
                    onMouseLeave={() => setActiveSlice(null)}
                    onClick={() =>
                      setLockedSlice((prev) => (prev === arc.id ? null : arc.id))
                    }
                  />
                )
              })}

              {/* 112 Outer member dots */}
              {OUTER_DOTS.map((d, i) => (
                <circle
                  key={`dot-${i}`}
                  data-member-dot="true"
                  cx={d.cx}
                  cy={d.cy}
                  r="3.5"
                  fill={prefersReducedMotion ? 'var(--color-accent)' : 'var(--color-ring-dot-off)'}
                />
              ))}

              {/* 28 Radial spokes */}
              <g ref={spokesRef} opacity={prefersReducedMotion ? 1 : 0}>
                {OUTER_SPOKES.map((sp, i) => (
                  <line
                    key={`spoke-${i}`}
                    x1={sp.x1}
                    y1={sp.y1}
                    x2={sp.x2}
                    y2={sp.y2}
                    stroke="var(--color-accent)"
                    strokeWidth="1"
                    strokeOpacity="0.35"
                  />
                ))}
              </g>
            </svg>

            {/* Center readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <b
                id="ringTotal"
                data-editable="home-shareout-total-amount"
                className="font-display font-extrabold tabular-nums text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.9] text-ink"
              >
                {selectedData ? selectedData.amount : '£1,912,400'}
              </b>
              <span
                data-editable="home-shareout-total-label"
                className="text-[0.875rem] leading-[1.6] text-muted max-w-[18ch]"
              >
                surplus for the year, shared by member vote
              </span>
            </div>
          </div>

          {/* Interactive Legend */}
          <div className="rv">
            <ul id="legend" className="list-none m-0 p-0 grid gap-[2px]">
              <li>
                <button
                  type="button"
                  aria-pressed={highlighted === 0}
                  onMouseEnter={() => setActiveSlice(0)}
                  onMouseLeave={() => setActiveSlice(null)}
                  onFocus={() => setActiveSlice(0)}
                  onBlur={() => setActiveSlice(null)}
                  onClick={() => setLockedSlice((prev) => (prev === 0 ? null : 0))}
                  className={`w-full grid grid-cols-[14px_minmax(0,1fr)_auto] gap-x-4 gap-y-[6px] items-baseline px-1 py-4 border-0 border-t border-line text-left cursor-pointer transition-[background-color] duration-200 ease-[var(--ease-out)] ${
                    highlighted === 0 ? 'bg-accent-faint' : 'bg-transparent hover:bg-accent-faint'
                  }`}
                >
                  <i className="w-3 h-3 rounded-full self-center bg-accent" aria-hidden="true" />
                  <b data-editable="home-shareout-slice1-label" className="font-semibold text-[1.0625rem] text-ink">
                    Dividend on savings
                  </b>
                  <span data-editable="home-shareout-slice1-amount" className="font-mono tabular-nums text-[1rem] text-ink">
                    £1,108,200
                  </span>
                  <small className="col-start-2 col-end-4 text-[0.9375rem] leading-[1.6] text-muted">
                    <span data-editable="home-shareout-slice1-pct">58%</span>, 2.10% on every member&apos;s average savings balance
                  </small>
                </button>
              </li>

              <li>
                <button
                  type="button"
                  aria-pressed={highlighted === 1}
                  onMouseEnter={() => setActiveSlice(1)}
                  onMouseLeave={() => setActiveSlice(null)}
                  onFocus={() => setActiveSlice(1)}
                  onBlur={() => setActiveSlice(null)}
                  onClick={() => setLockedSlice((prev) => (prev === 1 ? null : 1))}
                  className={`w-full grid grid-cols-[14px_minmax(0,1fr)_auto] gap-x-4 gap-y-[6px] items-baseline px-1 py-4 border-0 border-t border-line text-left cursor-pointer transition-[background-color] duration-200 ease-[var(--ease-out)] ${
                    highlighted === 1 ? 'bg-accent-faint' : 'bg-transparent hover:bg-accent-faint'
                  }`}
                >
                  <i className="w-3 h-3 rounded-full self-center bg-highlight-warm" aria-hidden="true" />
                  <b data-editable="home-shareout-slice2-label" className="font-semibold text-[1.0625rem] text-ink">
                    Loan interest rebates
                  </b>
                  <span data-editable="home-shareout-slice2-amount" className="font-mono tabular-nums text-[1rem] text-ink">
                    £452,600
                  </span>
                  <small className="col-start-2 col-end-4 text-[0.9375rem] leading-[1.6] text-muted">
                    <span data-editable="home-shareout-slice2-pct">24%</span>, 5% of the interest each borrower paid this year
                  </small>
                </button>
              </li>

              <li>
                <button
                  type="button"
                  aria-pressed={highlighted === 2}
                  onMouseEnter={() => setActiveSlice(2)}
                  onMouseLeave={() => setActiveSlice(null)}
                  onFocus={() => setActiveSlice(2)}
                  onBlur={() => setActiveSlice(null)}
                  onClick={() => setLockedSlice((prev) => (prev === 2 ? null : 2))}
                  className={`w-full grid grid-cols-[14px_minmax(0,1fr)_auto] gap-x-4 gap-y-[6px] items-baseline px-1 py-4 border-0 border-t border-line text-left cursor-pointer transition-[background-color] duration-200 ease-[var(--ease-out)] ${
                    highlighted === 2 ? 'bg-accent-faint' : 'bg-transparent hover:bg-accent-faint'
                  }`}
                >
                  <i className="w-3 h-3 rounded-full self-center bg-secondary" aria-hidden="true" />
                  <b data-editable="home-shareout-slice3-label" className="font-semibold text-[1.0625rem] text-ink">
                    Reserves for hard years
                  </b>
                  <span data-editable="home-shareout-slice3-amount" className="font-mono tabular-nums text-[1rem] text-ink">
                    £256,000
                  </span>
                  <small className="col-start-2 col-end-4 text-[0.9375rem] leading-[1.6] text-muted">
                    <span data-editable="home-shareout-slice3-pct">13%</span>, kept so a bad winter never touches your savings
                  </small>
                </button>
              </li>

              <li>
                <button
                  type="button"
                  aria-pressed={highlighted === 3}
                  onMouseEnter={() => setActiveSlice(3)}
                  onMouseLeave={() => setActiveSlice(null)}
                  onFocus={() => setActiveSlice(3)}
                  onBlur={() => setActiveSlice(null)}
                  onClick={() => setLockedSlice((prev) => (prev === 3 ? null : 3))}
                  className={`w-full grid grid-cols-[14px_minmax(0,1fr)_auto] gap-x-4 gap-y-[6px] items-baseline px-1 py-4 border-0 border-t border-line text-left cursor-pointer transition-[background-color] duration-200 ease-[var(--ease-out)] ${
                    highlighted === 3 ? 'bg-accent-faint' : 'bg-transparent hover:bg-accent-faint'
                  }`}
                >
                  <i className="w-3 h-3 rounded-full self-center bg-highlight-coral" aria-hidden="true" />
                  <b data-editable="home-shareout-slice4-label" className="font-semibold text-[1.0625rem] text-ink">
                    Harbour Fund
                  </b>
                  <span data-editable="home-shareout-slice4-amount" className="font-mono tabular-nums text-[1rem] text-ink">
                    £95,600
                  </span>
                  <small className="col-start-2 col-end-4 text-[0.9375rem] leading-[1.6] text-muted">
                    <span data-editable="home-shareout-slice4-pct">5%</span>, grants voted by members, Motion 3 at the AGM
                  </small>
                </button>
              </li>
            </ul>

            <div className="flex items-center gap-4 flex-wrap mt-5 text-muted text-[0.9375rem]">
              <span data-editable="home-shareout-dots-note">
                Each dot on the ring is about 100 members.
              </span>
              <Button
                id="replay"
                size="sm"
                hidden={prefersReducedMotion}
                onClick={() => setReplayNonce((n) => n + 1)}
              >
                <span data-editable="home-shareout-replay">Replay the share-out</span>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
