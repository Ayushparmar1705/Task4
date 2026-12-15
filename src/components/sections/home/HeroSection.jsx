import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import Button from '../../ui/Button.jsx'
import { getThemePalette, hexToRgbTuple } from '../../../utils/themeColors.js'

const BUILDINGS = [
  { d: 'M0 230 V126.13 L38.7 101.36 L77.4 126.13 V230', x: 0, w: 77.4, y: 126.13, cx: 38.7, cols: 2, rows: 3, wx0: 21.8, dx: 25.8, lit: [1, 1, 0, 0, 2, 0] },
  { d: 'M85.57 230 V168.53 H195.6 V230', x: 85.57, w: 110.03, y: 168.53, cx: 140.6, cols: 4, rows: 1, wx0: 103.58, dx: 22.0, lit: [1, 1, 1, 0] },
  { d: 'M205.08 230 V109.82 H292.47 V230', x: 205.08, w: 87.39, y: 109.82, cx: 248.8, cols: 3, rows: 3, wx0: 222.93, dx: 21.85, lit: [1, 1, 2, 0, 0, 0, 2, 1, 2] },
  { d: 'M302.73 230 V88.54 L357.99 53.18 L413.25 88.54 V230', x: 302.73, w: 110.52, y: 88.54, cx: 358.0, cols: 4, rows: 4, wx0: 320.84, dx: 22.1, lit: [0, 2, 0, 0, 0, 0, 1, 1, 1, 1, 0, 2, 2, 1, 0, 0] },
  { d: 'M423.41 230 V89.45 L453.3 70.32 L483.18 89.45 V230', x: 423.41, w: 59.77, y: 89.45, cx: 453.3, cols: 2, rows: 4, wx0: 439.34, dx: 19.92, lit: [0, 0, 0, 1, 2, 1, 1, 1] },
  { d: 'M494.22 230 V96.55 H515.65 V86.55 H579.95 V96.55 H601.39 V230', x: 494.22, w: 107.17, y: 96.55, cx: 547.8, cols: 4, rows: 3, wx0: 511.65, dx: 21.43, lit: [0, 1, 1, 0, 0, 1, 0, 0, 1, 2, 1, 2] },
  { d: 'M840 230 V115.88 L875.58 93.11 L911.16 115.88 V230', x: 840, w: 71.16, y: 115.88, cx: 875.6, cols: 2, rows: 3, wx0: 859.72, dx: 23.72, lit: [1, 0, 0, 2, 2, 0] },
  { d: 'M917.23 230 V92.06 L961.35 63.83 L1005.47 92.06 V230', x: 917.23, w: 88.24, y: 92.06, cx: 961.4, cols: 3, rows: 4, wx0: 935.29, dx: 22.06, lit: [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 2] },
  { d: 'M1250 230 V140.32 H1310.68 V230', x: 1250, w: 60.68, y: 140.32, cx: 1280.3, cols: 2, rows: 2, wx0: 1266.23, dx: 20.23, lit: [1, 2, 1, 0] },
  { d: 'M1319.53 230 V141.94 H1333.58 V131.94 H1375.71 V141.94 H1389.76 V230', x: 1319.53, w: 70.23, y: 141.94, cx: 1354.6, cols: 2, rows: 2, wx0: 1338.94, dx: 23.41, lit: [1, 1, 0, 1] },
  { d: 'M1394.68 230 V163.94 H1411.67 V153.94 H1462.66 V163.94 H1479.65 V230', x: 1394.68, w: 84.97, y: 163.94, cx: 1437.2, cols: 3, rows: 1, wx0: 1411.92, dx: 21.24, lit: [0, 0, 1] },
]

function buildSkylineGeometry() {
  const paths = []
  const windows = []

  // Houses & commercial terraces
  BUILDINGS.forEach((b, bi) => {
    paths.push({ d: b.d, cx: b.cx })
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const idx = r * b.cols + c
        const state = b.lit[idx] ?? 0
        windows.push({
          x: b.wx0 + c * b.dx,
          y: b.y + 18 + r * 28,
          state,
          delay: 1.5 + ((bi + r + c) % 10) * 0.25,
        })
      }
    }
  })

  // Central Quayshare branch (x=640..810) with clock gable & awning
  paths.push({
    d: 'M640 230 V80 H810 V230 M709 80 V34 L725 14 L741 34 V80 M650 184 H800',
    cx: 725,
  })
  const branchLit = [
    2, 1, 1, 0, 0,
    0, 1, 0, 2, 0,
    1, 0, 0, 1, 0,
  ]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const idx = r * 5 + c
      windows.push({
        x: 664.333 + c * 28.333,
        y: 98 + r * 28,
        state: branchLit[idx],
        delay: 1.8 + idx * 0.12,
      })
    }
  }

  // 6 railway viaduct arches (x=1000..1240)
  paths.push({
    d: 'M1000 230 V134 H1240 V230 M1010 230 V184 A15 15 0 0 1 1040 184 V230 M1049 230 V184 A15 15 0 0 1 1079 184 V230 M1088 230 V184 A15 15 0 0 1 1118 184 V230 M1127 230 V184 A15 15 0 0 1 1157 184 V230 M1166 230 V184 A15 15 0 0 1 1196 184 V230 M1205 230 V184 A15 15 0 0 1 1235 184 V230',
    cx: 1120,
  })

  // 12 L-shaped harbour streetlamps + water reflections
  const lamps = []
  for (let lx = 40; lx <= 1360; lx += 120) {
    lamps.push({
      postD: `M${lx} 230 V176 H${lx + 9}`,
      reflD: `M${lx + 9} 238 V300`,
      bx: lx + 9,
      cx: lx,
      delay: 2.2 + (lx / 1440) * 0.9,
    })
  }

  // 3 trapezoid harbour boats
  const boats = [
    { x: 350, y: 266 },
    { x: 440, y: 272 },
    { x: 530, y: 264 },
  ].map((b) => ({
    d: `M${b.x} ${b.y} H${b.x + 60} L${b.x + 52} ${b.y + 10} H${b.x + 6} Z M${b.x + 26} ${b.y} V${b.y - 60}`,
    cx: b.x + 30,
  }))

  return { paths, windows, lamps, boats }
}

export default function HeroSection({ onOpenJoin }) {
  const leaksRef = useRef(null)
  const skylineRef = useRef(null)
  const [timecode, setTimecode] = useState('00:00:00:00')
  const geometry = useMemo(() => buildSkylineGeometry(), [])

  useEffect(() => {
    const canvas = leaksRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let W = 0
    let H = 0
    let rafId = 0
    let inView = true
    const start = performance.now()

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = Math.max(1, canvas.clientWidth)
      H = Math.max(1, canvas.clientHeight)
      canvas.width = Math.floor(W * dpr)
      canvas.height = Math.floor(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawFrame = (now) => {
      rafId = 0
      const t = Math.max(0, (now - start) / 1000)
      const pal = getThemePalette()
      const acc = hexToRgbTuple(pal.accent)
      const coral = hexToRgbTuple(pal.highlightCoral)
      const warm = hexToRgbTuple(pal.highlightWarm)
      const sea = hexToRgbTuple(pal.secondary)

      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'

      const blobs = [
        { rgb: acc, a: 0.3, r: 0.55, x: 0.78, y: 0.18, sx: 0.05, sy: 0.04, f: 0.07 },
        { rgb: coral, a: 0.16, r: 0.42, x: 0.95, y: 0.55, sx: 0.06, sy: 0.05, f: 0.05 },
        { rgb: warm, a: 0.1, r: 0.3, x: 0.62, y: 0.05, sx: 0.08, sy: 0.03, f: 0.09 },
        { rgb: sea, a: 0.08, r: 0.5, x: 0.1, y: 0.95, sx: 0.04, sy: 0.02, f: 0.04 },
      ]

      blobs.forEach((b) => {
        const x = (b.x + Math.sin(t * b.f * 6.28) * b.sx) * W
        const y = (b.y + Math.cos(t * b.f * 5.1) * b.sy) * H
        const rad = b.r * Math.max(W, H)
        const alpha = b.a * (0.75 + 0.25 * Math.sin(t * 0.7 + b.x * 9))
        const grad = ctx.createRadialGradient(x, y, 0, x, y, rad)
        grad.addColorStop(0, `rgba(${b.rgb[0]},${b.rgb[1]},${b.rgb[2]},${alpha})`)
        grad.addColorStop(1, `rgba(${b.rgb[0]},${b.rgb[1]},${b.rgb[2]},0)`)
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, W, H)
      })

      const burnX = W * (0.86 + 0.03 * Math.sin(t * 0.3))
      const streak = ctx.createLinearGradient(burnX - 140, 0, burnX + 140, 0)
      streak.addColorStop(0, `rgba(${acc[0]},${acc[1]},${acc[2]},0)`)
      streak.addColorStop(0.5, `rgba(${acc[0]},${acc[1]},${acc[2]},${0.09 + 0.05 * Math.sin(t * 0.9)})`)
      streak.addColorStop(1, `rgba(${acc[0]},${acc[1]},${acc[2]},0)`)
      ctx.fillStyle = streak
      ctx.fillRect(burnX - 140, 0, 280, H)

      ctx.globalCompositeOperation = 'source-over'

      const totalFrames = Math.floor(t * 24)
      const ff = String(totalFrames % 24).padStart(2, '0')
      const ss = String(Math.floor(totalFrames / 24) % 60).padStart(2, '0')
      const mm = String(Math.floor(totalFrames / 1440) % 60).padStart(2, '0')
      const dd = String(Math.floor(totalFrames / 86400) % 24).padStart(2, '0')
      setTimecode(`${dd}:${mm}:${ss}:${ff}`)

      if (inView && !document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    const onVisibility = () => {
      if (!document.hidden && inView && !rafId) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true
              if (inView && !document.hidden && !rafId) {
                rafId = window.requestAnimationFrame(drawFrame)
              }
            },
            { threshold: 0 },
          )
        : null

    size()
    if (observer) observer.observe(canvas)
    window.addEventListener('resize', size)
    document.addEventListener('visibilitychange', onVisibility)
    rafId = window.requestAnimationFrame(drawFrame)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      if (observer) observer.disconnect()
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    const svg = skylineRef.current
    if (!svg) return undefined

    const ctx = gsap.context(() => {
      svg.querySelectorAll('[data-draw-path]').forEach((el) => {
        const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 600
        const cx = Number(el.getAttribute('data-cx') || 720)
        const extra = Number(el.getAttribute('data-extra-delay') || 0)
        const delay = 0.3 + extra + (Math.abs(cx - 720) / 720) * 1.4
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len })
        gsap.to(el, {
          strokeDashoffset: 0,
          duration: 1.5 + len * 0.0004,
          delay,
          ease: 'power1.inOut',
        })
      })

      svg.querySelectorAll('[data-fade-delay]').forEach((el) => {
        const delay = Number(el.getAttribute('data-fade-delay') || 1.6)
        const target = Number(el.getAttribute('data-target-opacity') || 1)
        const dur = Number(el.getAttribute('data-fade-dur') || 0.7)
        gsap.fromTo(
          el,
          { opacity: 0 },
          { opacity: target, duration: dur, delay, ease: 'power1.out' },
        )
      })
    }, svg)

    return () => ctx.revert()
  }, [])

  return (
    <section
      data-page-id="home"
      data-section-id="home-hero"
      aria-labelledby="h1"
      className="relative min-h-[100svh] flex flex-col bg-bg overflow-hidden [isolation:isolate]"
    >
      <canvas
        ref={leaksRef}
        id="leaks"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-0 pointer-events-none"
      />

      <div className="h-[var(--bar-height)] bg-letterbox shrink-0 relative z-[3]" aria-hidden="true" />

      <div className="relative z-[2] flex-1 grid grid-cols-1 min-[901px]:grid-cols-[minmax(0,1fr)_auto] min-[901px]:grid-rows-[auto_1fr] gap-x-12 content-start pt-[clamp(28px,5.5vh,64px)] pb-[calc(var(--sky-height)+28px)] px-[var(--gutter)]">
        <div className="min-[901px]:row-span-2">
          <p className="font-mono text-[0.875rem] tracking-normal text-muted m-0 mb-[22px]">
            <span data-editable="home-hero-presents">Quayshare Credit Union presents</span>{' '}
            <b data-editable="home-hero-presents-accent" className="text-accent font-medium">
              a year at Brinmouth
            </b>
          </p>

          <h1
            id="h1"
            className="font-display font-extrabold text-[clamp(3.2rem,17vw,5rem)] min-[761px]:text-[clamp(3.6rem,8.6vw,8.4rem)] leading-[0.86] tracking-[0.005em] uppercase max-w-[16ch] text-ink m-0 [text-wrap:balance]"
          >
            <span data-editable="home-hero-title-main">A bank the town</span>{' '}
            <em data-editable="home-hero-title-emphasis" className="not-italic text-accent">
              owns.
            </em>
          </h1>

          <p
            data-editable="home-hero-lede"
            className="m-0 mt-6 max-w-[46ch] text-[clamp(1.0625rem,1.3vw,1.1875rem)] leading-[1.6] text-ink/90"
          >
            Quayshare is the credit union of Brinmouth. 11,204 members, one vote each, no outside
            shareholders. What we make goes back to the people who save and borrow here.
          </p>

          <div className="mt-[28px] flex flex-wrap items-center gap-3">
            <Button variant="lamp" onClick={onOpenJoin} aria-haspopup="dialog">
              <span data-editable="home-hero-cta-primary">Become a member</span>
            </Button>
            <Button as="a" href="#year">
              <span data-editable="home-hero-cta-secondary">Watch the year</span>
            </Button>
          </div>
        </div>

        <dl className="flex flex-row flex-nowrap min-[761px]:flex-wrap min-[901px]:flex-col gap-4 min-[761px]:gap-x-[26px] min-[761px]:gap-y-3 min-[901px]:gap-[22px] mt-[30px] min-[901px]:mt-0 self-start min-[901px]:self-end m-0">
          <div className="flex flex-col">
            <dt
              data-editable="home-hero-fact-1-value"
              className="font-display font-bold tabular-nums leading-none tracking-normal text-ink text-[1.6rem] min-[761px]:text-[1.9rem] min-[901px]:text-[2.6rem]"
            >
              11,204
            </dt>
            <dd
              data-editable="home-hero-fact-1-label"
              className="m-0 text-muted text-[0.8125rem] leading-[1.35] min-[761px]:text-[0.875rem] min-[761px]:leading-[1.6]"
            >
              members, one vote each
            </dd>
          </div>
          <div className="flex flex-col">
            <dt
              data-editable="home-hero-fact-2-value"
              className="font-display font-bold tabular-nums leading-none tracking-normal text-ink text-[1.6rem] min-[761px]:text-[1.9rem] min-[901px]:text-[2.6rem]"
            >
              26 h
            </dt>
            <dd
              data-editable="home-hero-fact-2-label"
              className="m-0 text-muted text-[0.8125rem] leading-[1.35] min-[761px]:text-[0.875rem] min-[761px]:leading-[1.6]"
            >
              median loan decision, in town
            </dd>
          </div>
          <div className="flex flex-col">
            <dt
              data-editable="home-hero-fact-3-value"
              className="font-display font-bold tabular-nums leading-none tracking-normal text-ink text-[1.6rem] min-[761px]:text-[1.9rem] min-[901px]:text-[2.6rem]"
            >
              £1.91m
            </dt>
            <dd
              data-editable="home-hero-fact-3-label"
              className="m-0 text-muted text-[0.8125rem] leading-[1.35] min-[761px]:text-[0.875rem] min-[761px]:leading-[1.6]"
            >
              shared out last December
            </dd>
          </div>
        </dl>
      </div>

      {/* Procedural SVG Brinmouth skyline */}
      <div
        id="skyline"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[var(--bar-height)] h-[var(--sky-height)] z-[1] pointer-events-none"
      >
        <svg
          ref={skylineRef}
          viewBox="0 0 1440 300"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full block"
          fill="none"
        >
          {/* Quay baseline & secondary waterline */}
          <path
            d="M0 230 H1440"
            stroke="var(--color-skyline-stroke)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            data-draw-path="true"
            data-cx="720"
          />
          <path
            d="M0 244 H1440"
            stroke="var(--color-skyline-stroke)"
            strokeWidth="0.8"
            strokeOpacity="0.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            data-draw-path="true"
            data-cx="720"
            data-extra-delay="0.2"
          />

          {/* Line-art architecture */}
          {geometry.paths.map((ln, idx) => (
            <path
              key={`line-${idx}`}
              d={ln.d}
              stroke="var(--color-skyline-stroke)"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              data-draw-path="true"
              data-cx={ln.cx}
            />
          ))}

          {/* Clock face & branch signage */}
          <circle
            cx="725"
            cy="50"
            r="9"
            stroke="var(--color-skyline-stroke)"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            data-draw-path="true"
            data-cx="725"
          />
          <text
            x="757"
            y="178.5"
            textAnchor="middle"
            fill="var(--color-accent)"
            fontFamily="var(--font-mono)"
            fontSize="11"
            data-fade-delay="2.6"
            data-target-opacity="1"
          >
            QUAYSHARE
          </text>

          {/* Lit & unlit outlined windows */}
          {geometry.windows.map((w, idx) => (
            <rect
              key={`win-${idx}`}
              x={w.x}
              y={w.y}
              width="8"
              height="12"
              fill={
                w.state === 1
                  ? 'var(--color-highlight-warm)'
                  : w.state === 2
                    ? 'var(--color-accent)'
                    : 'none'
              }
              stroke="var(--color-skyline-stroke)"
              strokeWidth="0.7"
              strokeOpacity="0.45"
              data-fade-delay={
                w.state > 0
                  ? (2.3 + ((idx * 17) % 10) * 0.25).toFixed(2)
                  : (1.6 + Math.abs(w.x - 720) / 1000).toFixed(2)
              }
              data-fade-dur={w.state > 0 ? '0.5' : '0.6'}
              data-target-opacity="1"
            />
          ))}

          {/* Arch 6 warm fill */}
          <rect
            x="1205"
            y="184"
            width="30"
            height="46"
            fill="var(--color-accent)"
            data-fade-delay="3.0"
            data-target-opacity="0.55"
            opacity="0.55"
          />

          {/* Streetlamp posts, bulbs & water reflections */}
          {geometry.lamps.map((lamp, idx) => (
            <g key={`lamp-${idx}`}>
              <path
                d={lamp.postD}
                stroke="var(--color-skyline-stroke)"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                data-draw-path="true"
                data-cx={lamp.cx}
              />
              <circle
                cx={lamp.bx}
                cy="178"
                r="3"
                fill="var(--color-accent)"
                data-fade-delay={(2.2 + lamp.cx * 0.0005).toFixed(2)}
                data-target-opacity="1"
              />
              <path
                d={lamp.reflD}
                stroke="var(--color-accent)"
                strokeWidth="2"
                strokeDasharray="4 7"
                strokeOpacity="0.5"
                data-fade-delay={(3.0 + lamp.cx * 0.0004).toFixed(2)}
                data-fade-dur="0.9"
                data-target-opacity="1"
              />
            </g>
          ))}

          {/* 3 trapezoid boats */}
          {geometry.boats.map((b, idx) => (
            <path
              key={`boat-${idx}`}
              d={b.d}
              stroke="var(--color-skyline-stroke)"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              data-draw-path="true"
              data-cx={b.cx}
              data-extra-delay={(0.4 + idx * 0.12).toFixed(2)}
            />
          ))}
        </svg>
      </div>

      {/* Bottom letterbox bar */}
      <div className="h-[var(--bar-height)] bg-letterbox flex items-center justify-between gap-4 px-[var(--gutter)] py-3 font-body text-[0.8125rem] text-faint relative z-[3] shrink-0">
        <span data-editable="home-hero-reel-label" className="hidden min-[761px]:inline">
          Reel 01, Brinmouth harbour, night exterior
        </span>
        <span id="heroTc" className="font-mono text-accent tabular-nums" aria-label="Reel timecode">
          {timecode}
        </span>
      </div>
    </section>
  )
}
