import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getThemePalette, hexToRgbTuple } from '../../../utils/themeColors.js'

gsap.registerPlugin(ScrollTrigger)

const CHAPTER_DATES = [
  '2026 / 01 / 09',
  '2026 / 03 / 28',
  '2026 / 05 / 12',
  '2026 / 08 / 27',
  '2026 / 11 / 19',
  '2026 / 12 / 18',
]

const KEYS = [
  { x: 430, y: 470, z: 1.5 },
  { x: 700, y: 540, z: 1.0 },
  { x: 1700, y: 545, z: 1.45 },
  { x: 790, y: 590, z: 1.15 },
  { x: 2060, y: 470, z: 1.2 },
  { x: 1230, y: 490, z: 0.58 },
]

function clamp(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v))
}

function smooth(t) {
  return t * t * (3 - 2 * t)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function createRng(seedInit) {
  let seed = seedInit >>> 0
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function buildHarbourWorld() {
  const QUAY = 600
  const branchX = 1090
  const r = createRng(1907)
  const B = []
  const lamps = []
  const boats = []
  const stars = []
  const hillWin = []

  const finalTh = (cx) => 5.05 + 0.8 * Math.min(1, Math.abs(cx - branchX) / 1300)

  const terrace = (x0, x1) => {
    let x = x0
    while (x < x1 - 50) {
      const w = Math.min(x1 - x, 70 + r() * 60)
      const h = 130 + r() * 130
      const tone = 16 + r() * 9
      const roof = ['pitch', 'flat', 'gable', 'pitch'][(r() * 4) | 0]
      const b = { x, w, h, roof, tone, win: [] }
      const cols = Math.max(1, Math.floor((w - 16) / 26))
      const rows = Math.max(1, Math.floor((h - 46) / 42))
      const gx = (w - cols * 12) / (cols + 1)
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const wx = x + gx + j * (12 + gx)
          const wy = QUAY - h + 22 + i * 42
          const base = r() < 0.14
          const hue = r()
          b.win.push({
            x: wx,
            y: wy,
            w: 12,
            h: 19,
            th: base ? -1 : finalTh(wx),
            colKind: hue < 0.62 ? 'warm' : hue < 0.86 ? 'accent' : 'cool',
          })
        }
      }
      B.push(b)
      x += w + 2
    }
  }

  terrace(40, 965)
  terrace(1215, 1470)
  terrace(2185, 2480)

  const mb = B.reduce((a, b) =>
    Math.abs(b.x + b.w / 2 - 430) < Math.abs(a.x + a.w / 2 - 430) ? b : a,
  )
  const mw = mb.win.reduce((a, w) =>
    w.y < a.y || (w.y === a.y && w.x > a.x) ? w : a,
  )
  mw.th = 0.12
  mw.colKind = 'mara'
  mw.mara = true

  for (let i = 0; i < 17; i++) {
    const lx = 100 + i * 140
    lamps.push({
      x: lx,
      th: i === 0 || i === 6 || i === 11 ? -1 : 1.08 + (lx / 2400) * 0.8,
    })
  }

  ;[540, 640, 755, 860, 935].forEach((bx, i) =>
    boats.push({ x: bx, s: 0.8 + r() * 0.5, ph: r() * 6, cabin: i === 2 }),
  )

  for (let i = 0; i < 170; i++) {
    stars.push({
      x: -900 + r() * 4200,
      y: -500 + r() * 900,
      s: 0.6 + r() * 1.4,
      ph: r() * 6,
    })
  }

  for (let i = 0; i < 46; i++) {
    hillWin.push({
      x: -500 + r() * 3400,
      dy: 4 + r() * 30,
      th: r() < 0.3 ? -1 : 5.1 + r() * 0.8,
    })
  }

  const walkers = Array.from({ length: 40 }, (_, i) => ({
    o: i / 40 + r() * 0.02,
    sp: 0.8 + r() * 0.5,
  }))

  return { B, lamps, boats, stars, hillWin, mw, walkers, finalTh }
}

export default function YearStageSection({ onStageActiveChange }) {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const topLbRef = useRef(null)
  const bottomLbRef = useRef(null)
  const capWrapRef = useRef(null)
  const triggerRef = useRef(null)
  const targetPRef = useRef(0)
  const [activeChapter, setActiveChapter] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const world = buildHarbourWorld()
    const WATER = 640
    const QUAY = 600
    let W = 0
    let H = 0
    let dpr = 1
    let mobile = false

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth || window.innerWidth
      H = canvas.clientHeight || window.innerHeight
      canvas.width = Math.max(1, Math.floor(W * dpr))
      canvas.height = Math.max(1, Math.floor(H * dpr))
      mobile = W < 760
    }
    size()

    const hillY = (x) =>
      520 +
      Math.sin(x * 0.004) * 22 +
      Math.sin(x * 0.011 + 1) * 9 +
      Math.sin(x * 0.0023 + 2) * 30

    const camAt = (p) => {
      const q = clamp(p - 0.5, 0, 5)
      const i = Math.min(4, Math.floor(q))
      const f = smooth(q - i)
      const a = KEYS[i]
      const b = KEYS[i + 1]
      return {
        x: lerp(a.x, b.x, f),
        y: lerp(a.y, b.y, f),
        z: lerp(a.z, b.z, f),
      }
    }

    const drawLabel = (txt, x, y, s, a, pal) => {
      if (a <= 0.01) return
      ctx.save()
      ctx.globalAlpha = a
      ctx.font = `500 ${13 / s}px ${pal.monoFont}`
      ctx.fillStyle = pal.accent
      ctx.fillText(txt, x, y)
      ctx.strokeStyle = pal.accentLine
      ctx.lineWidth = 1 / s
      ctx.beginPath()
      ctx.moveTo(x - 4 / s, y + 4 / s)
      ctx.lineTo(x - 16 / s, y + 22 / s)
      ctx.stroke()
      ctx.restore()
    }

    const renderScene = (p, t) => {
      const theme = getThemePalette()
      const acc = hexToRgbTuple(theme.accent)
      const warm = hexToRgbTuple(theme.highlightWarm)
      const coral = hexToRgbTuple(theme.highlightCoral)
      const sea = hexToRgbTuple(theme.secondary)
      const doorRgb = hexToRgbTuple(theme.sceneDoorWarm)
      const coolRgb = [170, 196, 220]
      const monoFont =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--font-mono')
          .trim() || 'ui-monospace, monospace'
      const labelPal = {
        accent: theme.accent,
        accentLine: `rgba(${acc[0]},${acc[1]},${acc[2]},0.7)`,
        monoFont,
      }

      const colTuple = (kind) => {
        if (kind === 'warm') return warm
        if (kind === 'accent') return acc
        if (kind === 'mara') return doorRgb
        return coolRgb
      }

      const cam = camAt(p)
      const zoomFit = mobile ? 1.18 : 1
      const s = (H / 1000) * cam.z * zoomFit
      const fx = mobile ? W * 0.5 : W * 0.4
      const fy = mobile ? H * 0.52 : H * 0.5
      const ox = fx - cam.x * s
      const oy = fy - cam.y * s
      const storm = clamp((p - 3.05) / 0.25) * (1 - clamp((p - 3.8) / 0.2))
      const finale = smooth(clamp((p - 5.05) / 0.7))
      const flash =
        Math.max(0, 1 - Math.abs(p - 3.42) / 0.03) +
        Math.max(0, 1 - Math.abs(p - 3.58) / 0.02) * 0.6

      // Sky in screen space
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const hz = oy + WATER * s
      const sky = ctx.createLinearGradient(0, 0, 0, Math.max(20, hz))
      sky.addColorStop(0, theme.skyTop)
      sky.addColorStop(
        0.7,
        storm > 0
          ? `rgb(${Math.round(12 - storm * 4)},${Math.round(16 - storm * 4)},${Math.round(22 - storm * 4)})`
          : theme.skyBottom,
      )
      sky.addColorStop(
        1,
        `rgb(${Math.round(34 + finale * 30)},${Math.round(28 + finale * 16)},26)`,
      )
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, W, Math.max(0, hz) + 2)
      ctx.fillStyle = theme.surfaceDeep
      ctx.fillRect(0, hz, W, H - hz)

      // World transform
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy)

      // Stars & Moon
      const starA = 1 - storm
      if (starA > 0) {
        ctx.fillStyle = theme.text
        for (const st of world.stars) {
          ctx.globalAlpha = starA * (0.25 + 0.35 * Math.sin(t * 1.3 + st.ph) ** 2)
          ctx.fillRect(st.x, st.y, st.s, st.s)
        }
        ctx.globalAlpha = starA * 0.9
        const mg = ctx.createRadialGradient(1760, 150, 0, 1760, 150, 120)
        mg.addColorStop(0, 'rgba(232,220,198,0.22)')
        mg.addColorStop(1, 'rgba(232,220,198,0)')
        ctx.fillStyle = mg
        ctx.fillRect(1640, 30, 240, 240)
        ctx.save()
        ctx.beginPath()
        ctx.rect(1700, 90, 120, 120)
        ctx.arc(1771, 143, 22, 0, Math.PI * 2)
        ctx.clip('evenodd')
        ctx.fillStyle = theme.sceneMoon
        ctx.beginPath()
        ctx.arc(1760, 150, 24, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        ctx.globalAlpha = 1
      }

      // Hills
      ctx.fillStyle = theme.sceneHill
      ctx.beginPath()
      ctx.moveTo(-1200, WATER)
      for (let x = -1200; x <= 3600; x += 40) ctx.lineTo(x, hillY(x))
      ctx.lineTo(3600, WATER)
      ctx.closePath()
      ctx.fill()

      for (const h of world.hillWin) {
        const a = h.th < 0 ? 0.7 : clamp((p - h.th) / 0.2) * 0.8
        if (a <= 0) continue
        ctx.fillStyle = `rgba(${warm[0]},${warm[1]},${warm[2]},${a})`
        ctx.fillRect(h.x, hillY(h.x) + h.dy, 3, 3)
      }

      // Harbour Terraces & Windows
      const lights = []
      for (const b of world.B) {
        ctx.fillStyle = `rgb(${Math.round(b.tone)},${Math.round(b.tone + 3)},${Math.round(b.tone + 8)})`
        const tp = QUAY - b.h
        ctx.beginPath()
        ctx.moveTo(b.x, QUAY)
        ctx.lineTo(b.x, tp)
        if (b.roof === 'pitch') {
          ctx.lineTo(b.x + b.w / 2, tp - b.w * 0.34)
        } else if (b.roof === 'gable') {
          ctx.lineTo(b.x + b.w * 0.3, tp)
          ctx.lineTo(b.x + b.w * 0.5, tp - 26)
          ctx.lineTo(b.x + b.w * 0.7, tp)
        }
        ctx.lineTo(b.x + b.w, tp)
        ctx.lineTo(b.x + b.w, QUAY)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = 'rgba(240,220,190,0.05)'
        ctx.lineWidth = 1
        ctx.stroke()

        for (const w of b.win) {
          const a = w.th < 0 ? 1 : clamp((p - w.th) / 0.12)
          const rgb = colTuple(w.colKind)
          ctx.fillStyle = 'rgba(48,58,70,0.55)'
          ctx.fillRect(w.x, w.y, w.w, w.h)
          if (a > 0) {
            ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`
            ctx.fillRect(w.x, w.y, w.w, w.h)
            ctx.fillStyle = `rgba(20,14,8,${0.5 * a})`
            ctx.fillRect(w.x + w.w / 2 - 0.5, w.y, 1, w.h)
            lights.push({
              x: w.x + w.w / 2,
              w: w.w,
              i: a * 0.45,
              rgb,
            })
          }
        }
      }

      // Quayshare Branch (Quay Street)
      const bx = 985
      const bw = 210
      const bh = 225
      const btp = QUAY - bh
      ctx.fillStyle = theme.sceneBranch
      ctx.fillRect(bx, btp, bw, bh)
      ctx.fillRect(bx + bw / 2 - 22, btp - 70, 44, 70)
      ctx.beginPath()
      ctx.moveTo(bx + bw / 2 - 28, btp - 70)
      ctx.lineTo(bx + bw / 2, btp - 104)
      ctx.lineTo(bx + bw / 2 + 28, btp - 70)
      ctx.fill()

      ctx.fillStyle = theme.sceneMoon
      ctx.beginPath()
      ctx.arc(bx + bw / 2, btp - 40, 13, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = theme.sceneBranch
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(bx + bw / 2, btp - 40)
      ctx.lineTo(bx + bw / 2, btp - 50)
      ctx.moveTo(bx + bw / 2, btp - 40)
      ctx.lineTo(bx + bw / 2 + 7, btp - 38)
      ctx.stroke()

      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 6; j++) {
          const wx = bx + 14 + j * 32
          const wy = btp + 24 + i * 46
          const a = i === 0 ? clamp((p - world.finalTh(wx)) / 0.12) : 1
          ctx.fillStyle = 'rgba(48,58,70,0.55)'
          ctx.fillRect(wx, wy, 18, 28)
          if (a > 0) {
            ctx.fillStyle = `rgba(${warm[0]},${warm[1]},${warm[2]},${a})`
            ctx.fillRect(wx, wy, 18, 28)
            lights.push({ x: wx + 9, w: 18, i: a * 0.4, rgb: warm })
          }
        }
      }
      ctx.fillStyle = theme.sceneSignBg
      ctx.fillRect(bx + 8, QUAY - 98, bw - 16, 22)
      ctx.font = `600 13px ${monoFont}`
      ctx.fillStyle = theme.accent
      ctx.textAlign = 'center'
      ctx.fillText('QUAYSHARE CREDIT UNION', bx + bw / 2, QUAY - 82)
      ctx.textAlign = 'start'
      ctx.fillStyle = theme.highlightWarm
      ctx.fillRect(bx + 16, QUAY - 66, 64, 56)
      ctx.fillRect(bx + bw - 80, QUAY - 66, 64, 56)
      ctx.fillStyle = theme.sceneDoorWarm
      ctx.fillRect(bx + bw / 2 - 16, QUAY - 62, 32, 62)
      lights.push(
        { x: bx + 48, w: 60, i: 0.55, rgb: warm },
        { x: bx + bw - 48, w: 60, i: 0.55, rgb: warm },
      )

      // Viaduct & 6 Arches
      const vx = 1480
      const vw = 430
      ctx.fillStyle = theme.sceneViaductBody
      ctx.fillRect(vx, QUAY - 126, vw, 126)
      ctx.fillStyle = theme.sceneViaductCap
      ctx.fillRect(vx - 6, QUAY - 132, vw + 12, 10)
      const arch6 = smooth(clamp((p - 2.08) / 0.3))
      for (let i = 0; i < 6; i++) {
        const ax = vx + 14 + i * 70
        const aw = 54
        const top = QUAY - 70
        ctx.beginPath()
        ctx.moveTo(ax, QUAY)
        ctx.lineTo(ax, top)
        ctx.arc(ax + aw / 2, top, aw / 2, Math.PI, 0)
        ctx.lineTo(ax + aw, QUAY)
        ctx.closePath()
        if (i === 5) {
          const g = ctx.createLinearGradient(0, top - 27, 0, QUAY)
          g.addColorStop(0, `rgba(255,190,110,${0.15 + 0.75 * arch6})`)
          g.addColorStop(1, `rgba(${acc[0]},${acc[1]},${acc[2]},${0.1 + 0.8 * arch6})`)
          ctx.fillStyle = theme.sceneArchDark
          ctx.fill()
          ctx.fillStyle = g
          ctx.fill()
          if (arch6 > 0) {
            lights.push({ x: ax + aw / 2, w: aw, i: arch6 * 0.7, rgb: acc })
            ctx.fillStyle = `rgba(20,12,6,${arch6})`
            ctx.fillRect(ax + 10, QUAY - 26, 34, 14)
            ctx.fillRect(ax + 14, QUAY - 12, 4, 12)
            ctx.fillRect(ax + 36, QUAY - 12, 4, 12)
            const spark = clamp((p - 2.2) / 0.1) * (1 - clamp((p - 2.95) / 0.1))
            if (spark > 0) {
              ctx.fillStyle = `rgba(255,220,150,${spark})`
              for (let k = 0; k < 14; k++) {
                const ph = (t * 1.7 + k * 0.37) % 1
                const sxx = ax + 30 + Math.cos(k * 2.1) * ph * 30
                const syy =
                  QUAY - 28 - Math.sin(1 + k) * ph * 22 + ph * ph * 30
                ctx.fillRect(sxx, syy, 1.6, 1.6)
              }
            }
          }
        } else {
          const dim = i === 1 || i === 3
          ctx.fillStyle = dim ? theme.sceneSignBg : theme.sceneArchDark
          ctx.fill()
          if (dim) lights.push({ x: ax + aw / 2, w: 40, i: 0.18, rgb: warm })
          const late = clamp((p - world.finalTh(ax)) / 0.2)
          if (late > 0 && !dim) {
            ctx.fillStyle = `rgba(${warm[0]},${warm[1]},${warm[2]},${late * 0.55})`
            ctx.fill()
          }
        }
      }

      // Seamen's Hall 1888
      const hx = 1935
      const hw = 235
      const hh = 300
      const htp = QUAY - hh
      ctx.fillStyle = theme.sceneHall
      ctx.fillRect(hx, htp, hw, hh)
      ctx.beginPath()
      ctx.moveTo(hx - 8, htp)
      ctx.lineTo(hx + hw / 2, htp - 60)
      ctx.lineTo(hx + hw + 8, htp)
      ctx.closePath()
      ctx.fill()
      for (let i = 0; i < 4; i++) {
        const wx = hx + 22 + i * 52
        const wy = htp + 60
        const a = clamp((p - (4.1 + i * 0.06)) / 0.14)
        ctx.beginPath()
        ctx.moveTo(wx, wy + 120)
        ctx.lineTo(wx, wy + 14)
        ctx.arc(wx + 14, wy + 14, 14, Math.PI, 0)
        ctx.lineTo(wx + 28, wy + 120)
        ctx.closePath()
        ctx.fillStyle = 'rgba(48,58,70,0.55)'
        ctx.fill()
        if (a > 0) {
          ctx.fillStyle = `rgba(${doorRgb[0]},${doorRgb[1]},${doorRgb[2]},${a})`
          ctx.fill()
          lights.push({ x: wx + 14, w: 28, i: a * 0.5, rgb: doorRgb })
        }
      }
      const door = clamp((p - 4.05) / 0.2)
      ctx.fillStyle =
        door > 0
          ? `rgba(${doorRgb[0]},${doorRgb[1]},${doorRgb[2]},${0.3 + 0.7 * door})`
          : theme.sceneHallDoorOff
      ctx.fillRect(hx + hw / 2 - 20, QUAY - 56, 40, 56)
      ctx.font = `500 11px ${monoFont}`
      ctx.fillStyle = 'rgba(233,223,203,0.5)'
      ctx.textAlign = 'center'
      ctx.fillText("SEAMEN'S HALL 1888", hx + hw / 2, htp + 36)
      ctx.textAlign = 'start'

      // Quay surface
      ctx.fillStyle = theme.sceneQuay
      ctx.fillRect(-1200, QUAY, 4800, WATER - QUAY)
      ctx.fillStyle = 'rgba(240,220,190,0.10)'
      ctx.fillRect(-1200, QUAY, 4800, 1.5)

      // Walkers to AGM
      const walkA =
        clamp((p - 3.95) / 0.15) * (1 - clamp((p - 4.85) / 0.15))
      if (walkA > 0) {
        for (const wk of world.walkers) {
          const ph = ((p - 4) * 0.9 * wk.sp + wk.o + t * 0.012) % 1
          const wx = 880 + ph * (hx + hw / 2 - 880)
          ctx.fillStyle = `rgba(${doorRgb[0]},${doorRgb[1]},${doorRgb[2]},${walkA * (ph > 0.96 ? (1 - ph) * 25 : 1)})`
          ctx.fillRect(wx, QUAY - 9 - ((wk.o * 7) % 3), 2.4, 2.4)
        }
      }

      // 17 Sodium Streetlamps
      for (const L of world.lamps) {
        const a = L.th < 0 ? 1 : clamp((p - L.th) / 0.08)
        ctx.fillStyle = theme.sceneLampPost
        ctx.fillRect(L.x - 1.5, QUAY - 76, 3, 76)
        ctx.fillRect(L.x - 1.5, QUAY - 78, 14, 3)
        ctx.fillStyle =
          a > 0
            ? `rgba(${acc[0]},${acc[1]},${acc[2]},${0.3 + 0.7 * a})`
            : theme.sceneLampOff
        ctx.fillRect(L.x + 6, QUAY - 76, 8, 5)
        if (a > 0) {
          ctx.globalCompositeOperation = 'lighter'
          const g = ctx.createRadialGradient(L.x + 10, QUAY - 72, 0, L.x + 10, QUAY - 72, 90)
          g.addColorStop(0, `rgba(${acc[0]},${acc[1]},${acc[2]},${0.42 * a})`)
          g.addColorStop(1, `rgba(${acc[0]},${acc[1]},${acc[2]},0)`)
          ctx.fillStyle = g
          ctx.fillRect(L.x - 80, QUAY - 162, 180, 180)
          ctx.fillStyle = `rgba(${acc[0]},${acc[1]},${acc[2]},${0.08 * a})`
          ctx.beginPath()
          ctx.moveTo(L.x + 7, QUAY - 72)
          ctx.lineTo(L.x + 13, QUAY - 72)
          ctx.lineTo(L.x + 46, QUAY)
          ctx.lineTo(L.x - 26, QUAY)
          ctx.closePath()
          ctx.fill()
          ctx.globalCompositeOperation = 'source-over'
          lights.push({ x: L.x + 10, w: 10, i: a * 0.9, rgb: acc })
        }
      }

      // December Festoon Lights
      const fest = clamp((p - 5.3) / 0.3)
      if (fest > 0) {
        for (let i = 4; i < 12; i++) {
          const a = world.lamps[i]
          const b = world.lamps[i + 1]
          for (let k = 1; k < 10; k++) {
            const f = k / 10
            const xx = lerp(a.x, b.x, f)
            const yy = QUAY - 74 + Math.sin(f * Math.PI) * 18
            ctx.fillStyle =
              (k + i) % 2
                ? `rgba(${doorRgb[0]},${doorRgb[1]},${doorRgb[2]},${fest})`
                : `rgba(${acc[0]},${acc[1]},${acc[2]},${fest})`
            ctx.fillRect(xx, yy, 2.6, 2.6)
          }
        }
      }

      // Water + Horizontal Ripples + Additive Reflections
      const wg = ctx.createLinearGradient(0, WATER, 0, WATER + 500)
      wg.addColorStop(0, theme.waterTop)
      wg.addColorStop(1, theme.waterBottom)
      ctx.fillStyle = wg
      ctx.fillRect(-1200, WATER, 4800, 1600)
      ctx.fillStyle = `rgba(${sea[0]},${sea[1]},${sea[2]},0.06)`
      for (let k = 0; k < 26; k++) {
        const yy = WATER + 8 + k * 12 + k * k * 0.6
        const off = Math.sin(t * 0.6 + k) * 40
        for (let x = -1200; x < 3600; x += 160) {
          ctx.fillRect(
            x + off + (k % 3) * 50,
            yy + Math.sin(t * (1 + storm * 3) + x * 0.01 + k) * (1 + storm * 6),
            70,
            1.2,
          )
        }
      }

      ctx.globalCompositeOperation = 'lighter'
      for (const L of lights) {
        for (let k = 0; k < 8; k++) {
          const yy = WATER + 5 + k * 10 + k * k * 2
          const ox2 =
            Math.sin(t * 1.6 + k * 1.3 + L.x * 0.05) *
            (2 + k * 1.3) *
            (1 + storm * 2.5)
          const ww = L.w * (1 + k * 0.3)
          ctx.fillStyle = `rgba(${L.rgb[0]},${L.rgb[1]},${L.rgb[2]},${L.i * 0.3 * (1 - k / 8)})`
          ctx.fillRect(L.x - ww / 2 + ox2, yy, ww, 2 + k * 0.3)
        }
      }
      ctx.globalCompositeOperation = 'source-over'

      // 5 Moored Boats
      for (const b of world.boats) {
        const ang = Math.sin(t * 1.2 + b.ph) * (0.02 + storm * 0.14)
        const bob = Math.sin(t * 1.5 + b.ph) * (1.5 + storm * 7)
        ctx.save()
        ctx.translate(b.x, WATER + 18 + bob)
        ctx.rotate(ang)
        ctx.scale(b.s, b.s)
        ctx.fillStyle = theme.sceneBoat
        ctx.beginPath()
        ctx.moveTo(-36, -4)
        ctx.lineTo(38, -4)
        ctx.lineTo(28, 10)
        ctx.lineTo(-30, 10)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = 'rgba(240,220,190,0.16)'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.fillRect(-10, -18, 20, 14)
        ctx.beginPath()
        ctx.moveTo(-2, -18)
        ctx.lineTo(-2, -82)
        ctx.stroke()
        if (b.cabin) {
          ctx.fillStyle = `rgba(${doorRgb[0]},${doorRgb[1]},${doorRgb[2]},0.9)`
          ctx.fillRect(-6, -14, 5, 5)
          ctx.fillRect(2, -14, 5, 5)
        }
        ctx.restore()
      }

      // Floating Annotations
      drawLabel(
        'Flat 3, Mara Pennock',
        world.mw.x + 18,
        world.mw.y - 18,
        s,
        (1 - clamp((p - 0.85) / 0.1)) * clamp((p - 0.12) / 0.1),
        labelPal,
      )
      drawLabel(
        'Arch 6',
        vx + 14 + 5 * 70 + 6,
        QUAY - 112,
        s,
        clamp((p - 2.05) / 0.1) * (1 - clamp((p - 2.9) / 0.1)),
        labelPal,
      )
      drawLabel(
        "Seamen's Hall, AGM 19:30",
        hx + 10,
        htp - 76,
        s,
        clamp((p - 4.05) / 0.1) * (1 - clamp((p - 4.9) / 0.1)),
        labelPal,
      )
      drawLabel(
        'Quayshare, Quay Street',
        bx + 20,
        btp - 118,
        s,
        clamp((p - 5.2) / 0.1),
        labelPal,
      )

      // Screen-space Storm Rain, Lightning, and Between-Chapter Film Leaks
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (storm > 0) {
        ctx.fillStyle = `rgba(6,10,16,${storm * 0.35})`
        ctx.fillRect(0, 0, W, H)
        ctx.strokeStyle = `rgba(190,205,220,${0.28 * storm})`
        ctx.lineWidth = 1
        ctx.beginPath()
        const n = Math.floor(260 * storm)
        for (let i = 0; i < n; i++) {
          const rx = ((i * 97.3 + t * 120) % (W + 200)) - 100
          const ry =
            ((i * 61.7 + t * 900 * (1 + (i % 3) * 0.2)) % (H + 80)) - 40
          ctx.moveTo(rx, ry)
          ctx.lineTo(rx - 7, ry + 22)
        }
        ctx.stroke()
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(220,230,245,${Math.min(0.55, flash * 0.55)})`
        ctx.fillRect(0, 0, W, H)
      }

      const between = 1 - smooth(clamp(Math.abs(p - Math.round(p)) / 0.2))
      const leak =
        (Math.round(p) >= 1 && Math.round(p) <= 5 ? between * 0.6 : 0) +
        finale * 0.7
      if (leak > 0.01) {
        ctx.globalCompositeOperation = 'lighter'
        const lx = W * (0.82 + 0.06 * Math.sin(t * 0.4))
        const ly = H * 0.25
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.6)
        g.addColorStop(0, `rgba(${acc[0]},${acc[1]},${acc[2]},${0.34 * leak})`)
        g.addColorStop(0.5, `rgba(${coral[0]},${coral[1]},${coral[2]},${0.12 * leak})`)
        g.addColorStop(1, `rgba(${coral[0]},${coral[1]},${coral[2]},0)`)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
        const g2 = ctx.createLinearGradient(W - 260, 0, W, 0)
        g2.addColorStop(0, `rgba(${acc[0]},${acc[1]},${acc[2]},0)`)
        g2.addColorStop(1, `rgba(${acc[0]},${acc[1]},${acc[2]},${0.22 * leak})`)
        ctx.fillStyle = g2
        ctx.fillRect(W - 260, 0, 260, H)
        ctx.globalCompositeOperation = 'source-over'
      }

      return between
    }

    let smoothP = targetPRef.current
    let lastCap = -1
    let lastExtra = -1
    let visible = true
    let running = false
    let rafId = 0

    const applyChapter = (idx, instant = false) => {
      if (idx === lastCap) return
      lastCap = idx
      const capEl = capWrapRef.current
      if (instant || !capEl) {
        setActiveChapter(idx)
        return
      }
      gsap.killTweensOf(capEl)
      gsap.to(capEl, {
        opacity: 0,
        y: 10,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => {
          setActiveChapter(idx)
          gsap.to(capEl, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
          })
        },
      })
    }

    const loop = (now) => {
      if (!visible || document.visibilityState === 'hidden') {
        running = false
        return
      }
      const target = targetPRef.current
      smoothP += (target - smoothP) * 0.085
      if (Math.abs(target - smoothP) < 0.0005) smoothP = target

      const between = renderScene(smoothP, now / 1000)
      const extra = Math.round(between * (mobile ? 26 : 46))
      if (extra !== lastExtra) {
        lastExtra = extra
        const val = `${extra}px`
        if (topLbRef.current) topLbRef.current.style.setProperty('--lbx', val)
        if (bottomLbRef.current) bottomLbRef.current.style.setProperty('--lbx', val)
      }

      const idx = Math.min(5, Math.max(0, Math.floor(smoothP + 0.02)))
      applyChapter(idx, false)

      if (Math.abs(target - smoothP) >= 0.0005 || visible) {
        rafId = window.requestAnimationFrame(loop)
      } else {
        running = false
      }
    }

    const kick = () => {
      if (!running && visible && document.visibilityState !== 'hidden') {
        running = true
        rafId = window.requestAnimationFrame(loop)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting)
        if (visible) kick()
      },
      { rootMargin: '100px' },
    )
    io.observe(section)

    const onVis = () => kick()
    const onResize = () => {
      size()
      ScrollTrigger.refresh()
      kick()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('resize', onResize)

    const stCtx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${window.innerHeight * 6}`,
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          targetPRef.current = self.progress * 6
          kick()
        },
        onToggle: (self) => {
          onStageActiveChange(self.isActive)
        },
      })
      triggerRef.current = st
    }, section)
    applyChapter(0, true)
    kick()
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh())
    }

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', onResize)
      window.cancelAnimationFrame(rafId)
      stCtx.revert()
      onStageActiveChange(false)
    }
  }, [onStageActiveChange])

  const jumpToChapter = (idx) => {
    const st = triggerRef.current
    if (st) {
      const targetScroll = st.start + ((idx + 0.55) / 6) * (st.end - st.start)
      window.scrollTo({ top: targetScroll, behavior: 'smooth' })
    }
    targetPRef.current = idx
    setActiveChapter(idx)
  }

  return (
    <section
      ref={sectionRef}
      id="year"
      data-page-id="home"
      data-section-id="home-year-stage"
      aria-label="A year at Brinmouth"
      className="relative h-[100svh] bg-surface-deep overflow-hidden isolate scroll-mt-0"
    >
      <canvas
        ref={canvasRef}
        id="scene"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Top letterbox */}
      <div
        ref={topLbRef}
        className="absolute top-0 left-0 right-0 z-[4] bg-letterbox h-[calc(var(--bar-height)+var(--lbx,0px))] flex items-end pb-[18px] px-[var(--gutter)] gap-[18px] font-mono text-[0.8125rem] text-faint"
      >
        <span id="stageT" data-editable="home-year-stage-label">
          A year at Brinmouth, in six chapters
        </span>
        <span id="stageTc" className="text-accent ml-auto tabular-nums">
          {CHAPTER_DATES[activeChapter]}
        </span>
      </div>

      {/* Bottom-left chapter overlay — all 6 kept explicit in JSX with literal markers */}
      <div
        ref={capWrapRef}
        id="cap"
        className="absolute z-[3] left-4 min-[761px]:left-[var(--gutter)] right-4 min-[761px]:right-auto top-[calc(var(--bar-height)+18px)] min-[761px]:top-auto bottom-auto min-[761px]:bottom-[calc(var(--bar-height)+6vh)] max-w-none min-[761px]:max-w-[min(40ch,42vw)]"
      >
        <div
          className="stage-cap-scrim absolute -inset-x-[120px] -top-[60px] -bottom-[40px] -z-[1] pointer-events-none"
          aria-hidden="true"
        />

        <div
          aria-hidden={activeChapter !== 0}
          className={
            activeChapter === 0
              ? 'relative opacity-100'
              : 'absolute inset-0 opacity-0 pointer-events-none'
          }
        >
          <p
            data-editable="home-year-ch1-number"
            className="font-mono text-[0.875rem] text-accent m-0"
          >
            Chapter 01 of 06
          </p>
          <span
            data-editable="home-year-ch1-month"
            className="block font-display font-extrabold uppercase text-[4.25rem] min-[761px]:text-[clamp(5rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.005em] my-1 min-[761px]:mt-2 min-[761px]:mb-2.5 text-ink"
          >
            Jan
          </span>
          <h2
            data-editable="home-year-ch1-title"
            className="font-display font-bold uppercase text-[1.6rem] min-[761px]:text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none mb-1.5 min-[761px]:mb-3 text-ink m-0"
          >
            First account
          </h2>
          <p
            data-editable="home-year-ch1-description"
            className="text-[1rem] min-[761px]:text-[1.0625rem] leading-[1.6] text-ink drop-shadow-[0_1px_14px_var(--color-overlay-strong)] m-0"
          >
            Mara Pennock, a boat joiner, walks into Quay Street with £6. One pound buys her member
            share, five go in the account. She is member 11,204, and an owner.
          </p>
        </div>

        <div
          aria-hidden={activeChapter !== 1}
          className={
            activeChapter === 1
              ? 'relative opacity-100'
              : 'absolute inset-0 opacity-0 pointer-events-none'
          }
        >
          <p
            data-editable="home-year-ch2-number"
            className="font-mono text-[0.875rem] text-accent m-0"
          >
            Chapter 02 of 06
          </p>
          <span
            data-editable="home-year-ch2-month"
            className="block font-display font-extrabold uppercase text-[4.25rem] min-[761px]:text-[clamp(5rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.005em] my-1 min-[761px]:mt-2 min-[761px]:mb-2.5 text-ink"
          >
            Mar
          </span>
          <h2
            data-editable="home-year-ch2-title"
            className="font-display font-bold uppercase text-[1.6rem] min-[761px]:text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none mb-1.5 min-[761px]:mb-3 text-ink m-0"
          >
            Putting by
          </h2>
          <p
            data-editable="home-year-ch2-description"
            className="text-[1rem] min-[761px]:text-[1.0625rem] leading-[1.6] text-ink drop-shadow-[0_1px_14px_var(--color-overlay-strong)] m-0"
          >
            Round-ups and a payday sweep fill a pot called Workshop fund. Every lamp on the quay is
            somebody&apos;s savings, lent to a neighbour.
          </p>
        </div>

        <div
          aria-hidden={activeChapter !== 2}
          className={
            activeChapter === 2
              ? 'relative opacity-100'
              : 'absolute inset-0 opacity-0 pointer-events-none'
          }
        >
          <p
            data-editable="home-year-ch3-number"
            className="font-mono text-[0.875rem] text-accent m-0"
          >
            Chapter 03 of 06
          </p>
          <span
            data-editable="home-year-ch3-month"
            className="block font-display font-extrabold uppercase text-[4.25rem] min-[761px]:text-[clamp(5rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.005em] my-1 min-[761px]:mt-2 min-[761px]:mb-2.5 text-ink"
          >
            May
          </span>
          <h2
            data-editable="home-year-ch3-title"
            className="font-display font-bold uppercase text-[1.6rem] min-[761px]:text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none mb-1.5 min-[761px]:mb-3 text-ink m-0"
          >
            The arch
          </h2>
          <p
            data-editable="home-year-ch3-description"
            className="text-[1rem] min-[761px]:text-[1.0625rem] leading-[1.6] text-ink drop-shadow-[0_1px_14px_var(--color-overlay-strong)] m-0"
          >
            She needs a lathe and the lease on Arch 6. The loan is decided at Quay Street by someone
            who came to see the arch: £8,400 at 6.9%.
          </p>
        </div>

        <div
          aria-hidden={activeChapter !== 3}
          className={
            activeChapter === 3
              ? 'relative opacity-100'
              : 'absolute inset-0 opacity-0 pointer-events-none'
          }
        >
          <p
            data-editable="home-year-ch4-number"
            className="font-mono text-[0.875rem] text-accent m-0"
          >
            Chapter 04 of 06
          </p>
          <span
            data-editable="home-year-ch4-month"
            className="block font-display font-extrabold uppercase text-[4.25rem] min-[761px]:text-[clamp(5rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.005em] my-1 min-[761px]:mt-2 min-[761px]:mb-2.5 text-ink"
          >
            Aug
          </span>
          <h2
            data-editable="home-year-ch4-title"
            className="font-display font-bold uppercase text-[1.6rem] min-[761px]:text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none mb-1.5 min-[761px]:mb-3 text-ink m-0"
          >
            Storm week
          </h2>
          <p
            data-editable="home-year-ch4-description"
            className="text-[1rem] min-[761px]:text-[1.0625rem] leading-[1.6] text-ink drop-shadow-[0_1px_14px_var(--color-overlay-strong)] m-0"
          >
            A gale takes the arch roof. One message in the app pauses September&apos;s payment. No
            fee, no mark on her file.
          </p>
        </div>

        <div
          aria-hidden={activeChapter !== 4}
          className={
            activeChapter === 4
              ? 'relative opacity-100'
              : 'absolute inset-0 opacity-0 pointer-events-none'
          }
        >
          <p
            data-editable="home-year-ch5-number"
            className="font-mono text-[0.875rem] text-accent m-0"
          >
            Chapter 05 of 06
          </p>
          <span
            data-editable="home-year-ch5-month"
            className="block font-display font-extrabold uppercase text-[4.25rem] min-[761px]:text-[clamp(5rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.005em] my-1 min-[761px]:mt-2 min-[761px]:mb-2.5 text-ink"
          >
            Nov
          </span>
          <h2
            data-editable="home-year-ch5-title"
            className="font-display font-bold uppercase text-[1.6rem] min-[761px]:text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none mb-1.5 min-[761px]:mb-3 text-ink m-0"
          >
            One member, one vote
          </h2>
          <p
            data-editable="home-year-ch5-description"
            className="text-[1rem] min-[761px]:text-[1.0625rem] leading-[1.6] text-ink drop-shadow-[0_1px_14px_var(--color-overlay-strong)] m-0"
          >
            At Seamen&apos;s Hall the members vote on the surplus. Mara has one vote, the same as
            the chair of the board.
          </p>
        </div>

        <div
          aria-hidden={activeChapter !== 5}
          className={
            activeChapter === 5
              ? 'relative opacity-100'
              : 'absolute inset-0 opacity-0 pointer-events-none'
          }
        >
          <p
            data-editable="home-year-ch6-number"
            className="font-mono text-[0.875rem] text-accent m-0"
          >
            Chapter 06 of 06
          </p>
          <span
            data-editable="home-year-ch6-month"
            className="block font-display font-extrabold uppercase text-[4.25rem] min-[761px]:text-[clamp(5rem,12vw,10.5rem)] leading-[0.82] tracking-[-0.005em] my-1 min-[761px]:mt-2 min-[761px]:mb-2.5 text-ink"
          >
            Dec
          </span>
          <h2
            data-editable="home-year-ch6-title"
            className="font-display font-bold uppercase text-[1.6rem] min-[761px]:text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none mb-1.5 min-[761px]:mb-3 text-ink m-0"
          >
            Shared out
          </h2>
          <p
            data-editable="home-year-ch6-description"
            className="text-[1rem] min-[761px]:text-[1.0625rem] leading-[1.6] text-ink drop-shadow-[0_1px_14px_var(--color-overlay-strong)] m-0"
          >
            The year closes with £1.91m to spare. It goes back to the members who saved and
            borrowed. Mara&apos;s share is £39.87.
          </p>
        </div>
      </div>

      {/* Exact Phone Mockup matching live site design */}
      <div
        role="group"
        aria-label="The Quayshare app, as Mara sees it this chapter"
        className="phone-frame phone-stage absolute z-[3] right-1/2 min-[761px]:right-[clamp(24px,9vw,170px)] top-auto min-[761px]:top-1/2 bottom-[calc(var(--bar-height)+8px)] min-[761px]:bottom-auto -mr-[136px] min-[761px]:mr-0 min-[761px]:-mt-[280px] w-[272px] h-[560px] rounded-[40px] bg-device border border-device-border p-2.5 origin-bottom min-[761px]:origin-center scale-[0.6] min-[761px]:scale-100"
      >
        <div className="relative w-full h-full rounded-[31px] overflow-hidden bg-app-bg text-app-ink">
          {/* Dynamic Island Notch */}
          <div
            aria-hidden="true"
            className="absolute top-2 left-1/2 w-[82px] h-[22px] -ml-[41px] rounded-[12px] bg-device z-[3]"
          />

          {/* 6 Cross-fading App Screens */}
          {/* Screen 0: Jan */}
          <div
            data-s="0"
            aria-hidden={activeChapter !== 0}
            className={`absolute inset-x-0 top-0 bottom-[56px] pt-[40px] px-4 pb-3 flex flex-col gap-2.5 text-[0.875rem] leading-[1.4] transition-opacity duration-500 ease-[var(--ease-out)] ${
              activeChapter === 0
                ? 'opacity-100 visible z-[2]'
                : 'opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="absolute top-3 left-6 right-6 flex justify-between font-mono font-medium text-[0.8125rem] leading-none text-app-ink">
              <span data-editable="home-year-phone-0-time">09:12</span>
              <span data-editable="home-year-phone-0-date">9 Jan</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-[0.9375rem]">
              <span data-editable="home-year-phone-0-header">Quayshare</span>
              <small
                data-editable="home-year-phone-0-member"
                className="font-medium text-[0.8125rem] text-app-muted"
              >
                Owner No. 11204
              </small>
            </div>
            <p
              data-editable="home-year-phone-0-greeting"
              className="text-[1.05rem] font-semibold leading-[1.25] m-0"
            >
              Good morning, Mara. Your share is active.
            </p>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-0-card1-label"
                className="block text-[0.8125rem] text-app-muted"
              >
                Everyday saver
              </span>
              <div
                data-editable="home-year-phone-0-card1-balance"
                className="font-mono font-medium text-[1.75rem] leading-[1.1] tracking-[-0.02em] mb-1"
              >
                £5.00
              </div>
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-0-share-label">Owner stake</span>
                <b
                  data-editable="home-year-phone-0-share-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £1.00
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-0-vote-label">AGM voting right</span>
                <b
                  data-editable="home-year-phone-0-vote-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  1 member vote
                </b>
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-0-next-label"
                className="block text-[0.8125rem] text-app-muted"
              >
                Getting started
              </span>
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-0-pot-label">Open a goal pot</span>
                <b
                  data-editable="home-year-phone-0-pot-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  Under 2 min
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-0-card-label">Card dispatch</span>
                <b
                  data-editable="home-year-phone-0-card-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  Wed 14 Jan
                </b>
              </div>
            </div>
            <div className="mt-auto rounded-[12px] bg-app-ink text-app-bg text-center py-[11px] font-semibold text-[0.875rem]">
              <span data-editable="home-year-phone-0-cta">Start a goal pot</span>
            </div>
          </div>

          {/* Screen 1: Mar */}
          <div
            data-s="1"
            aria-hidden={activeChapter !== 1}
            className={`absolute inset-x-0 top-0 bottom-[56px] pt-[40px] px-4 pb-3 flex flex-col gap-2.5 text-[0.875rem] leading-[1.4] transition-opacity duration-500 ease-[var(--ease-out)] ${
              activeChapter === 1
                ? 'opacity-100 visible z-[2]'
                : 'opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="absolute top-3 left-6 right-6 flex justify-between font-mono font-medium text-[0.8125rem] leading-none text-app-ink">
              <span data-editable="home-year-phone-1-time">18:40</span>
              <span data-editable="home-year-phone-1-date">28 Mar</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-[0.9375rem]">
              <span data-editable="home-year-phone-1-header">Goal Pots</span>
              <small
                data-editable="home-year-phone-1-count"
                className="font-medium text-[0.8125rem] text-app-muted"
              >
                3 active
              </small>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-1-pot-name"
                className="block text-[0.8125rem] text-app-muted"
              >
                Boatyard tools
              </span>
              <div
                data-editable="home-year-phone-1-pot-amount"
                className="font-mono font-medium text-[1.75rem] leading-[1.1] tracking-[-0.02em]"
              >
                £640.00
              </div>
              <div className="h-1.5 rounded-[3px] bg-app-border overflow-hidden mt-1.5 mb-1">
                <i className="block h-full w-[32%] bg-app-accent rounded-[3px]" />
              </div>
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-1-goal-label">Target</span>
                <b
                  data-editable="home-year-phone-1-goal-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £2,000 by Jul
                </b>
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-1-roundups-label">Card round-ups</span>
                <b
                  data-editable="home-year-phone-1-roundups-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £18.42
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-1-sweep-label">Monthly sweep</span>
                <b
                  data-editable="home-year-phone-1-sweep-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £150.00
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-1-rainy-label">Emergency buffer</span>
                <b
                  data-editable="home-year-phone-1-rainy-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £212.50
                </b>
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-1-pill"
                className="inline-flex items-center px-[9px] py-0.5 rounded-full bg-app-ok-bg text-app-ok-ink text-[0.8125rem] font-medium"
              >
                Sweep complete
              </span>
              <p
                data-editable="home-year-phone-1-sweep-note"
                className="mt-1.5 mb-0 text-[0.8125rem]"
              >
                Transferred £150.00 to Boatyard tools at 06:00.
              </p>
            </div>
          </div>

          {/* Screen 2: May */}
          <div
            data-s="2"
            aria-hidden={activeChapter !== 2}
            className={`absolute inset-x-0 top-0 bottom-[56px] pt-[40px] px-4 pb-3 flex flex-col gap-2.5 text-[0.875rem] leading-[1.4] transition-opacity duration-500 ease-[var(--ease-out)] ${
              activeChapter === 2
                ? 'opacity-100 visible z-[2]'
                : 'opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="absolute top-3 left-6 right-6 flex justify-between font-mono font-medium text-[0.8125rem] leading-none text-app-ink">
              <span data-editable="home-year-phone-2-time">11:40</span>
              <span data-editable="home-year-phone-2-date">12 May</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-[0.9375rem]">
              <span data-editable="home-year-phone-2-header">Equipment loan</span>
              <span
                data-editable="home-year-phone-2-pill"
                className="inline-flex items-center px-[9px] py-0.5 rounded-full bg-app-ok-bg text-app-ok-ink text-[0.8125rem] font-medium"
              >
                Approved
              </span>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-2-purpose"
                className="block text-[0.8125rem] text-app-muted"
              >
                Workshop lathe &amp; lease
              </span>
              <div
                data-editable="home-year-phone-2-amount"
                className="font-mono font-medium text-[1.75rem] leading-[1.1] tracking-[-0.02em]"
              >
                £8,400
              </div>
              <span
                data-editable="home-year-phone-2-terms"
                className="block text-[0.8125rem] text-app-muted"
              >
                48 monthly payments · 6.9% APR
              </span>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-2-monthly-label">Monthly repayment</span>
                <b
                  data-editable="home-year-phone-2-monthly-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £200.76
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-2-interest-label">Total interest cost</span>
                <b
                  data-editable="home-year-phone-2-interest-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £1,236.43
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-2-first-label">First instalment</span>
                <b
                  data-editable="home-year-phone-2-first-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  1 June
                </b>
              </div>
            </div>
            <p
              data-editable="home-year-phone-2-note"
              className="text-[0.8125rem] text-app-muted m-0"
            >
              Reviewed in person at Arch 6 by Ruth Abara. Approved 26 hours after your request.
            </p>
            <div className="mt-auto rounded-[12px] bg-app-ink text-app-bg text-center py-[11px] font-semibold text-[0.875rem]">
              <span data-editable="home-year-phone-2-cta">Accept &amp; draw funds</span>
            </div>
          </div>

          {/* Screen 3: Aug */}
          <div
            data-s="3"
            aria-hidden={activeChapter !== 3}
            className={`absolute inset-x-0 top-0 bottom-[56px] pt-[40px] px-4 pb-3 flex flex-col gap-2.5 text-[0.875rem] leading-[1.4] transition-opacity duration-500 ease-[var(--ease-out)] ${
              activeChapter === 3
                ? 'opacity-100 visible z-[2]'
                : 'opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="absolute top-3 left-6 right-6 flex justify-between font-mono font-medium text-[0.8125rem] leading-none text-app-ink">
              <span data-editable="home-year-phone-3-time">22:05</span>
              <span data-editable="home-year-phone-3-date">27 Aug</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-[0.9375rem]">
              <span data-editable="home-year-phone-3-header">Branch inbox</span>
              <small
                data-editable="home-year-phone-3-sub"
                className="font-medium text-[0.8125rem] text-app-muted"
              >
                Quay Street
              </small>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-3-pill"
                className="inline-flex items-center px-[9px] py-0.5 rounded-full bg-app-amber-bg text-app-amber-ink text-[0.8125rem] font-medium"
              >
                Storm support
              </span>
              <p
                data-editable="home-year-phone-3-status"
                className="mt-2 mb-0 font-semibold"
              >
                Holiday payment granted
              </p>
              <p
                data-editable="home-year-phone-3-body"
                className="text-[0.8125rem] mt-1 mb-0"
              >
                Your September instalment (£200.76) shifts to the end of the schedule with zero
                penalty.
              </p>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-3-final-label">Updated end date</span>
                <b
                  data-editable="home-year-phone-3-final-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  June 2030
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-3-paused-label">Pauses used</span>
                <b
                  data-editable="home-year-phone-3-paused-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  1 of 3 available
                </b>
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <p
                data-editable="home-year-phone-3-quote"
                className="text-[0.8125rem] m-0"
              >
                Ruth: &ldquo;Glad the workshop stayed dry. Bring the repair estimate in and
                we&apos;ll help file the claim.&rdquo;
              </p>
            </div>
          </div>

          {/* Screen 4: Nov */}
          <div
            data-s="4"
            aria-hidden={activeChapter !== 4}
            className={`absolute inset-x-0 top-0 bottom-[56px] pt-[40px] px-4 pb-3 flex flex-col gap-2.5 text-[0.875rem] leading-[1.4] transition-opacity duration-500 ease-[var(--ease-out)] ${
              activeChapter === 4
                ? 'opacity-100 visible z-[2]'
                : 'opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="absolute top-3 left-6 right-6 flex justify-between font-mono font-medium text-[0.8125rem] leading-none text-app-ink">
              <span data-editable="home-year-phone-4-time">20:15</span>
              <span data-editable="home-year-phone-4-date">19 Nov</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-[0.9375rem]">
              <span data-editable="home-year-phone-4-header">Annual Vote</span>
              <small
                data-editable="home-year-phone-4-sub"
                className="font-medium text-[0.8125rem] text-app-muted"
              >
                Seamen&apos;s Hall
              </small>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-4-motion-label"
                className="block text-[0.8125rem] text-app-muted"
              >
                Proposal 03
              </span>
              <p
                data-editable="home-year-phone-4-motion-title"
                className="font-semibold mt-0.5 mb-2.5"
              >
                Increase Harbour Community Fund to 5% of surplus
              </p>
              <div className="grid gap-1.5">
                <div className="grid grid-cols-[62px_1fr_auto] gap-2 items-center text-[0.8125rem]">
                  <span data-editable="home-year-phone-4-for-label">Approve</span>
                  <span className="h-1.5 rounded-[3px] bg-app-border overflow-hidden">
                    <i className="block h-full w-[86.8%] bg-app-accent rounded-[3px]" />
                  </span>
                  <b data-editable="home-year-phone-4-for-val" className="font-mono font-medium">
                    6,912
                  </b>
                </div>
                <div className="grid grid-cols-[62px_1fr_auto] gap-2 items-center text-[0.8125rem]">
                  <span data-editable="home-year-phone-4-against-label">Decline</span>
                  <span className="h-1.5 rounded-[3px] bg-app-border overflow-hidden">
                    <i className="block h-full w-[13.2%] bg-app-bar-muted rounded-[3px]" />
                  </span>
                  <b data-editable="home-year-phone-4-against-val" className="font-mono font-medium">
                    1,048
                  </b>
                </div>
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-4-vote-label">Ballot cast</span>
                <b
                  data-editable="home-year-phone-4-vote-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  Approve
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-4-turnout-label">Member turnout</span>
                <b
                  data-editable="home-year-phone-4-turnout-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  71.0%
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-4-result-label">Outcome</span>
                <b
                  data-editable="home-year-phone-4-result-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  Passed
                </b>
              </div>
            </div>
          </div>

          {/* Screen 5: Dec */}
          <div
            data-s="5"
            aria-hidden={activeChapter !== 5}
            className={`absolute inset-x-0 top-0 bottom-[56px] pt-[40px] px-4 pb-3 flex flex-col gap-2.5 text-[0.875rem] leading-[1.4] transition-opacity duration-500 ease-[var(--ease-out)] ${
              activeChapter === 5
                ? 'opacity-100 visible z-[2]'
                : 'opacity-0 invisible pointer-events-none'
            }`}
          >
            <div className="absolute top-3 left-6 right-6 flex justify-between font-mono font-medium text-[0.8125rem] leading-none text-app-ink">
              <span data-editable="home-year-phone-5-time">07:30</span>
              <span data-editable="home-year-phone-5-date">18 Dec</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-[0.9375rem]">
              <span data-editable="home-year-phone-5-header">Annual share-out</span>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <span
                data-editable="home-year-phone-5-paid-label"
                className="block text-[0.8125rem] text-app-muted"
              >
                Credited to everyday balance
              </span>
              <div
                data-editable="home-year-phone-5-paid-amount"
                className="font-mono font-medium text-[1.75rem] leading-[1.1] tracking-[-0.02em]"
              >
                £39.87
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-5-div-label">
                  Savings dividend (2.10%)
                </span>
                <b
                  data-editable="home-year-phone-5-div-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4] shrink-0"
                >
                  £26.04
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-5-reb-label">
                  5% loan interest rebate
                </span>
                <b
                  data-editable="home-year-phone-5-reb-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4] shrink-0"
                >
                  £13.83
                </b>
              </div>
            </div>
            <div className="bg-app-surface border border-app-border rounded-[16px] p-3">
              <div className="flex justify-between gap-2 py-1.5 text-[0.8125rem]">
                <span data-editable="home-year-phone-5-shared-label">Total returned locally</span>
                <b
                  data-editable="home-year-phone-5-shared-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  £1,560,800
                </b>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-t border-app-border text-[0.8125rem]">
                <span data-editable="home-year-phone-5-members-label">Members credited</span>
                <b
                  data-editable="home-year-phone-5-members-val"
                  className="font-mono font-medium text-[0.8125rem] leading-[1.4]"
                >
                  11,204
                </b>
              </div>
            </div>
          </div>

          {/* Bottom Tab Bar with 16x16 rounded square icons */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[56px] grid grid-cols-4 border-t border-app-border bg-app-surface text-[0.8125rem] text-app-muted text-center items-center"
          >
            <span
              data-editable="home-year-phone-tab-home"
              className="text-app-accent font-semibold before:content-[''] before:block before:w-4 before:h-4 before:mx-auto before:mb-[3px] before:rounded-[5px] before:border-[1.5px] before:border-current"
            >
              Overview
            </span>
            <span
              data-editable="home-year-phone-tab-pots"
              className="before:content-[''] before:block before:w-4 before:h-4 before:mx-auto before:mb-[3px] before:rounded-[5px] before:border-[1.5px] before:border-current"
            >
              Goals
            </span>
            <span
              data-editable="home-year-phone-tab-loans"
              className="before:content-[''] before:block before:w-4 before:h-4 before:mx-auto before:mb-[3px] before:rounded-[5px] before:border-[1.5px] before:border-current"
            >
              Credit
            </span>
            <span
              data-editable="home-year-phone-tab-wait"
              className="before:content-[''] before:block before:w-4 before:h-4 before:mx-auto before:mb-[3px] before:rounded-[5px] before:border-[1.5px] before:border-current"
            >
              Queue
            </span>
          </div>
        </div>
      </div>

      {/* Bottom letterbox with 6-button chapter nav */}
      <div
        ref={bottomLbRef}
        className="absolute bottom-0 left-0 right-0 z-[4] bg-letterbox h-[calc(var(--bar-height)+var(--lbx,0px))] flex items-start pt-3 px-[var(--gutter)]"
      >
        <nav
          aria-label="Story chapters"
          className="flex gap-1 flex-wrap w-full"
        >
          <button
            type="button"
            aria-current={activeChapter === 0 ? 'step' : undefined}
            aria-label="Chapter 1, Jan: First account"
            onClick={() => jumpToChapter(0)}
            className={`flex-1 min-w-0 flex flex-col items-start border-0 border-t-2 bg-transparent pt-1.5 pr-1 cursor-pointer text-left transition-colors duration-300 ${
              activeChapter === 0
                ? 'border-accent text-ink'
                : 'border-line-strong text-faint hover:text-ink'
            }`}
          >
            <span data-editable="home-year-nav-1-date" className="font-mono text-[0.8125rem]">
              01 Jan
            </span>
            <b
              data-editable="home-year-nav-1-title"
              className="hidden min-[761px]:block font-medium text-[0.875rem] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            >
              First account
            </b>
          </button>

          <button
            type="button"
            aria-current={activeChapter === 1 ? 'step' : undefined}
            aria-label="Chapter 2, Mar: Putting by"
            onClick={() => jumpToChapter(1)}
            className={`flex-1 min-w-0 flex flex-col items-start border-0 border-t-2 bg-transparent pt-1.5 pr-1 cursor-pointer text-left transition-colors duration-300 ${
              activeChapter === 1
                ? 'border-accent text-ink'
                : 'border-line-strong text-faint hover:text-ink'
            }`}
          >
            <span data-editable="home-year-nav-2-date" className="font-mono text-[0.8125rem]">
              02 Mar
            </span>
            <b
              data-editable="home-year-nav-2-title"
              className="hidden min-[761px]:block font-medium text-[0.875rem] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            >
              Putting by
            </b>
          </button>

          <button
            type="button"
            aria-current={activeChapter === 2 ? 'step' : undefined}
            aria-label="Chapter 3, May: The arch"
            onClick={() => jumpToChapter(2)}
            className={`flex-1 min-w-0 flex flex-col items-start border-0 border-t-2 bg-transparent pt-1.5 pr-1 cursor-pointer text-left transition-colors duration-300 ${
              activeChapter === 2
                ? 'border-accent text-ink'
                : 'border-line-strong text-faint hover:text-ink'
            }`}
          >
            <span data-editable="home-year-nav-3-date" className="font-mono text-[0.8125rem]">
              03 May
            </span>
            <b
              data-editable="home-year-nav-3-title"
              className="hidden min-[761px]:block font-medium text-[0.875rem] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            >
              The arch
            </b>
          </button>

          <button
            type="button"
            aria-current={activeChapter === 3 ? 'step' : undefined}
            aria-label="Chapter 4, Aug: Storm week"
            onClick={() => jumpToChapter(3)}
            className={`flex-1 min-w-0 flex flex-col items-start border-0 border-t-2 bg-transparent pt-1.5 pr-1 cursor-pointer text-left transition-colors duration-300 ${
              activeChapter === 3
                ? 'border-accent text-ink'
                : 'border-line-strong text-faint hover:text-ink'
            }`}
          >
            <span data-editable="home-year-nav-4-date" className="font-mono text-[0.8125rem]">
              04 Aug
            </span>
            <b
              data-editable="home-year-nav-4-title"
              className="hidden min-[761px]:block font-medium text-[0.875rem] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            >
              Storm week
            </b>
          </button>

          <button
            type="button"
            aria-current={activeChapter === 4 ? 'step' : undefined}
            aria-label="Chapter 5, Nov: One member, one vote"
            onClick={() => jumpToChapter(4)}
            className={`flex-1 min-w-0 flex flex-col items-start border-0 border-t-2 bg-transparent pt-1.5 pr-1 cursor-pointer text-left transition-colors duration-300 ${
              activeChapter === 4
                ? 'border-accent text-ink'
                : 'border-line-strong text-faint hover:text-ink'
            }`}
          >
            <span data-editable="home-year-nav-5-date" className="font-mono text-[0.8125rem]">
              05 Nov
            </span>
            <b
              data-editable="home-year-nav-5-title"
              className="hidden min-[761px]:block font-medium text-[0.875rem] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            >
              One member, one vote
            </b>
          </button>

          <button
            type="button"
            aria-current={activeChapter === 5 ? 'step' : undefined}
            aria-label="Chapter 6, Dec: Shared out"
            onClick={() => jumpToChapter(5)}
            className={`flex-1 min-w-0 flex flex-col items-start border-0 border-t-2 bg-transparent pt-1.5 pr-1 cursor-pointer text-left transition-colors duration-300 ${
              activeChapter === 5
                ? 'border-accent text-ink'
                : 'border-line-strong text-faint hover:text-ink'
            }`}
          >
            <span data-editable="home-year-nav-6-date" className="font-mono text-[0.8125rem]">
              06 Dec
            </span>
            <b
              data-editable="home-year-nav-6-title"
              className="hidden min-[761px]:block font-medium text-[0.875rem] whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
            >
              Shared out
            </b>
          </button>
        </nav>
      </div>
    </section>
  )
}
