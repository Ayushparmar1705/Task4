import { useEffect, useMemo, useRef, useState } from 'react'
import Container from '../../ui/Container.jsx'

function nextRng(prevSeed) {
  const seed = (prevSeed * 1664525 + 1013904223) >>> 0
  return [seed, seed / 4294967296]
}

const WAIT_LIM = 10

const BASE_DESKS = [
  { id: 'quay', name: 'Quay Street counter', wait: 4, appt: false },
  { id: 'mill', name: 'Mill Lane counter', wait: 12, appt: false },
  { id: 'line', name: "Members' line", wait: 2, appt: false },
  { id: 'chat', name: 'Chat in the app', wait: 1, appt: false },
  { id: 'loans', name: 'Loans desk', wait: 0, appt: true },
]

function createInitialBoardState() {
  let seed = 52 >>> 0
  const r = () => {
    const [nextSeed, val] = nextRng(seed)
    seed = nextSeed
    return val
  }
  const waits = {}
  const sparks = {}

  BASE_DESKS.forEach((d) => {
    const hist = Array.from({ length: 12 }, () =>
      Math.max(0, d.wait + Math.round((r() - 0.5) * 6)),
    )
    hist.push(d.wait)
    waits[d.id] = d.wait
    sparks[d.id] = hist
  })

  // Match live initial synchronous tick(true)
  BASE_DESKS.forEach((d) => {
    if (d.appt) return
    const nextWait = Math.max(0, Math.min(18, waits[d.id] + Math.round((r() - 0.5) * 2.4)))
    waits[d.id] = nextWait
    sparks[d.id] = [...sparks[d.id].slice(1), nextWait]
  })

  return { waits, sparks, seed }
}

function Sparkline({ points }) {
  const w = 120
  const ht = 28
  const mx = Math.max(6, ...points)

  const coords = points.map((v, i) => [
    (i / (points.length - 1)) * (w - 6) + 3,
    ht - 3 - (v / mx) * (ht - 6),
  ])

  const pathD = coords
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ')
  const last = coords[coords.length - 1]

  return (
    <svg
      viewBox="0 0 120 28"
      className="w-[120px] h-7 shrink-0 block"
      aria-hidden="true"
    >
      <path
        d={pathD}
        fill="none"
        stroke="var(--color-secondary)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0].toFixed(1)} cy={last[1].toFixed(1)} r="2.5" fill="var(--color-accent)" />
    </svg>
  )
}

function formatNextSlot(date, waitMinutes) {
  if (waitMinutes <= 1) return 'Now'
  const future = new Date(date.getTime() + waitMinutes * 60000)
  return `${String(future.getHours()).padStart(2, '0')}:${String(future.getMinutes()).padStart(2, '0')}`
}

export default function AccountsSection({ heldRows = {}, onHoldAction }) {
  const boardRef = useRef(null)
  const [sortBy, setSortBy] = useState('wait') // 'wait' | 'name'
  const [paused, setPaused] = useState(false)
  const [nowDate, setNowDate] = useState(() => new Date())
  const [board, setBoard] = useState(() => createInitialBoardState())
  const { waits, sparks } = board

  const stepBoard = () => {
    setNowDate(new Date())
    setBoard((prev) => {
      let seed = prev.seed
      const nextWaits = { ...prev.waits }
      const nextSparks = { ...prev.sparks }
      BASE_DESKS.forEach((d) => {
        if (d.appt) return
        const [nextSeed, rand] = nextRng(seed)
        seed = nextSeed
        const nextWait = Math.max(
          0,
          Math.min(18, prev.waits[d.id] + Math.round((rand - 0.5) * 2.4)),
        )
        nextWaits[d.id] = nextWait
        nextSparks[d.id] = [...prev.sparks[d.id].slice(1), nextWait]
      })
      return { waits: nextWaits, sparks: nextSparks, seed }
    })
  }

  useEffect(() => {
    if (paused) return undefined
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const rect = boardRef.current?.getBoundingClientRect()
      if (rect && (rect.bottom < 0 || rect.top > window.innerHeight)) return
      stepBoard()
    }, 4000)

    return () => window.clearInterval(id)
  }, [paused])

  const handleTogglePause = () => {
    const nextPaused = !paused
    setPaused(nextPaused)
    if (nextPaused) {
      setNowDate(new Date())
    } else {
      stepBoard()
    }
  }

  const liveTime = nowDate.toTimeString().slice(0, 8)

  const orderMap = useMemo(() => {
    const items = BASE_DESKS.map((d) => ({
      id: d.id,
      name: d.name,
      appt: d.appt ? 1 : 0,
      wait: waits[d.id],
    }))
    items.sort((a, b) =>
      sortBy === 'name'
        ? a.name.localeCompare(b.name)
        : a.appt - b.appt || a.wait - b.wait,
    )
    const map = {}
    items.forEach((item, index) => {
      map[item.id] = index
    })
    return map
  }, [sortBy, waits])

  return (
    <section
      id="accounts"
      aria-labelledby="featT"
      data-page-id="home"
      data-section-id="home-accounts"
      className="pt-10 pb-[88px] min-[761px]:pb-[128px] bg-bg"
    >
      <Container>
        <div className="rv origin-left h-px bg-line mb-14" aria-hidden="true" />
        <p
          data-editable="home-accounts-kicker"
          className="rv font-mono text-[0.875rem] leading-[1.6] text-accent m-0 mb-[18px]"
        >
          Accounts, loans, the app
        </p>
        <h2
          id="featT"
          data-editable="home-accounts-title"
          className="rv font-display font-extrabold text-[clamp(3rem,6.6vw,6.2rem)] leading-none uppercase tracking-[0.005em] max-w-[20ch] text-ink m-0"
        >
          Plain accounts, local loans, an app that tells you the wait.
        </h2>

        <div className="grid grid-cols-1 min-[1001px]:grid-cols-12 gap-6 mt-16">
          {/* Card 1: Accounts Statement */}
          <article className="rv min-[1001px]:col-span-6 rounded-[18px] border border-line bg-surface p-[18px] min-[761px]:p-6">
            <h3
              data-editable="home-accounts-card1-title"
              className="font-display font-extrabold text-[2.2rem] leading-none tracking-[0.005em] uppercase text-ink m-0 mb-2"
            >
              Accounts
            </h3>
            <p
              data-editable="home-accounts-card1-intro"
              className="text-muted text-[1.0625rem] leading-[1.6] max-w-[52ch] m-0 mb-5"
            >
              A share account that pays a dividend, an everyday account with a card, pots with
              round-ups, and a junior saver. No monthly fees, ever.
            </p>

            <table className="w-full border-collapse text-[0.9375rem] leading-[1.6]">
              <caption className="sr-only">Everyday account statement, December 2026</caption>
              <thead>
                <tr>
                  <th
                    className="pb-2 font-medium text-[0.8125rem] leading-[1.6] text-faint text-left border-b border-line"
                    data-editable="home-accounts-stmt-h-date"
                  >
                    Date
                  </th>
                  <th
                    className="pb-2 font-medium text-[0.8125rem] leading-[1.6] text-faint text-left border-b border-line"
                    data-editable="home-accounts-stmt-h-detail"
                  >
                    Detail
                  </th>
                  <th
                    className="pb-2 font-mono font-medium tabular-nums text-[0.8125rem] leading-[1.6] text-faint text-right border-b border-line"
                    data-editable="home-accounts-stmt-h-in"
                  >
                    In
                  </th>
                  <th
                    className="pb-2 font-mono font-medium tabular-nums text-[0.8125rem] leading-[1.6] text-faint text-right border-b border-line"
                    data-editable="home-accounts-stmt-h-out"
                  >
                    Out
                  </th>
                  <th
                    className="pb-2 font-mono font-medium tabular-nums text-[0.8125rem] leading-[1.6] text-faint text-right border-b border-line"
                    data-editable="home-accounts-stmt-h-balance"
                  >
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    className="py-2.5 font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-1-date"
                  >
                    18 Dec
                  </td>
                  <td className="py-2.5 text-ink border-b border-line align-top">
                    <span data-editable="home-accounts-stmt-1-title">Dividend on savings</span>
                    <small
                      data-editable="home-accounts-stmt-1-sub"
                      className="block text-faint text-[0.8125rem] leading-[1.6]"
                    >
                      2.10% on average £1,240
                    </small>
                  </td>
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-success border-b border-line align-top"
                    data-editable="home-accounts-stmt-1-in"
                  >
                    26.04
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums border-b border-line align-top" />
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-1-bal"
                  >
                    375.16
                  </td>
                </tr>

                <tr>
                  <td
                    className="py-2.5 font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-2-date"
                  >
                    18 Dec
                  </td>
                  <td className="py-2.5 text-ink border-b border-line align-top">
                    <span data-editable="home-accounts-stmt-2-title">Loan interest rebate</span>
                    <small
                      data-editable="home-accounts-stmt-2-sub"
                      className="block text-faint text-[0.8125rem] leading-[1.6]"
                    >
                      5% of interest paid in 2026
                    </small>
                  </td>
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-success border-b border-line align-top"
                    data-editable="home-accounts-stmt-2-in"
                  >
                    13.83
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums border-b border-line align-top" />
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-2-bal"
                  >
                    349.12
                  </td>
                </tr>

                <tr>
                  <td
                    className="py-2.5 font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-3-date"
                  >
                    16 Dec
                  </td>
                  <td className="py-2.5 text-ink border-b border-line align-top">
                    <span data-editable="home-accounts-stmt-3-title">Round-ups to Workshop fund</span>
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums border-b border-line align-top" />
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-3-out"
                  >
                    3.12
                  </td>
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-3-bal"
                  >
                    335.29
                  </td>
                </tr>

                <tr>
                  <td
                    className="py-2.5 font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-4-date"
                  >
                    15 Dec
                  </td>
                  <td className="py-2.5 text-ink border-b border-line align-top">
                    <span data-editable="home-accounts-stmt-4-title">Tidegate Café</span>
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums border-b border-line align-top" />
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-4-out"
                  >
                    8.40
                  </td>
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-4-bal"
                  >
                    338.41
                  </td>
                </tr>

                <tr>
                  <td
                    className="py-2.5 font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-5-date"
                  >
                    12 Dec
                  </td>
                  <td className="py-2.5 text-ink border-b border-line align-top">
                    <span data-editable="home-accounts-stmt-5-title">Brinmouth Chandlery</span>
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums border-b border-line align-top" />
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-5-out"
                  >
                    64.90
                  </td>
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-5-bal"
                  >
                    346.81
                  </td>
                </tr>

                <tr>
                  <td
                    className="py-2.5 font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-6-date"
                  >
                    01 Dec
                  </td>
                  <td className="py-2.5 text-ink border-b border-line align-top">
                    <span data-editable="home-accounts-stmt-6-title">Workshop loan</span>
                    <small
                      data-editable="home-accounts-stmt-6-sub"
                      className="block text-faint text-[0.8125rem] leading-[1.6]"
                    >
                      payment 6 of 48
                    </small>
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums border-b border-line align-top" />
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-6-out"
                  >
                    200.76
                  </td>
                  <td
                    className="py-2.5 text-right font-mono tabular-nums text-ink border-b border-line align-top"
                    data-editable="home-accounts-stmt-6-bal"
                  >
                    411.72
                  </td>
                </tr>
              </tbody>
            </table>
          </article>

          {/* Card 2: Loans Timeline */}
          <article className="rv min-[1001px]:col-span-6 rounded-[18px] border border-line bg-surface p-[18px] min-[761px]:p-6">
            <h3
              data-editable="home-accounts-card2-title"
              className="font-display font-extrabold text-[2.2rem] leading-none tracking-[0.005em] uppercase text-ink m-0 mb-2"
            >
              Loans
            </h3>
            <p
              data-editable="home-accounts-card2-intro"
              className="text-muted text-[1.0625rem] leading-[1.6] max-w-[52ch] m-0 mb-5"
            >
              Every loan is read and decided by a person in Brinmouth, who will come and look at the
              boat, the van or the arch if it helps. Here is Mara&apos;s, start to finish.
            </p>

            <ol className="relative m-0 p-0 list-none">
              <li className="relative grid grid-cols-1 min-[761px]:grid-cols-[118px_1fr] gap-0.5 min-[761px]:gap-3.5 pl-[22px] pb-[18px] before:content-[''] before:absolute before:left-[4px] before:top-[8px] before:w-[9px] before:h-[9px] before:rounded-full before:bg-accent before:border-2 before:border-accent after:content-[''] after:absolute after:left-[8px] after:top-[20px] after:bottom-0 after:w-px after:bg-line-strong">
                <time
                  data-editable="home-accounts-tl-1-time"
                  className="font-mono text-[0.875rem] leading-[1.6] text-muted"
                >
                  Mon 11 May 09:14
                </time>
                <div>
                  <strong
                    data-editable="home-accounts-tl-1-title"
                    className="block font-medium text-ink"
                  >
                    Asked in the app
                  </strong>
                  <small
                    data-editable="home-accounts-tl-1-detail"
                    className="block text-[0.875rem] leading-[1.6] text-faint"
                  >
                    £8,400 for a lathe and the Arch 6 lease
                  </small>
                </div>
              </li>

              <li className="relative grid grid-cols-1 min-[761px]:grid-cols-[118px_1fr] gap-0.5 min-[761px]:gap-3.5 pl-[22px] pb-[18px] before:content-[''] before:absolute before:left-[4px] before:top-[8px] before:w-[9px] before:h-[9px] before:rounded-full before:bg-accent before:border-2 before:border-accent after:content-[''] after:absolute after:left-[8px] after:top-[20px] after:bottom-0 after:w-px after:bg-line-strong">
                <time
                  data-editable="home-accounts-tl-2-time"
                  className="font-mono text-[0.875rem] leading-[1.6] text-muted"
                >
                  Mon 11 May 11:02
                </time>
                <div>
                  <strong
                    data-editable="home-accounts-tl-2-title"
                    className="block font-medium text-ink"
                  >
                    Read by Ruth Abara
                  </strong>
                  <small
                    data-editable="home-accounts-tl-2-detail"
                    className="block text-[0.875rem] leading-[1.6] text-faint"
                  >
                    Loans desk, Quay Street
                  </small>
                </div>
              </li>

              <li className="relative grid grid-cols-1 min-[761px]:grid-cols-[118px_1fr] gap-0.5 min-[761px]:gap-3.5 pl-[22px] pb-[18px] before:content-[''] before:absolute before:left-[4px] before:top-[8px] before:w-[9px] before:h-[9px] before:rounded-full before:bg-accent before:border-2 before:border-accent after:content-[''] after:absolute after:left-[8px] after:top-[20px] after:bottom-0 after:w-px after:bg-line-strong">
                <time
                  data-editable="home-accounts-tl-3-time"
                  className="font-mono text-[0.875rem] leading-[1.6] text-muted"
                >
                  Tue 12 May 10:30
                </time>
                <div>
                  <strong
                    data-editable="home-accounts-tl-3-title"
                    className="block font-medium text-ink"
                  >
                    Walked round Arch 6 together
                  </strong>
                  <small
                    data-editable="home-accounts-tl-3-detail"
                    className="block text-[0.875rem] leading-[1.6] text-faint"
                  >
                    Order book and the lease checked on site
                  </small>
                </div>
              </li>

              <li className="relative grid grid-cols-1 min-[761px]:grid-cols-[118px_1fr] gap-0.5 min-[761px]:gap-3.5 pl-[22px] pb-[18px] before:content-[''] before:absolute before:left-[4px] before:top-[8px] before:w-[9px] before:h-[9px] before:rounded-full before:bg-accent before:border-2 before:border-accent after:content-[''] after:absolute after:left-[8px] after:top-[20px] after:bottom-0 after:w-px after:bg-line-strong">
                <time
                  data-editable="home-accounts-tl-4-time"
                  className="font-mono text-[0.875rem] leading-[1.6] text-muted"
                >
                  Tue 12 May 11:40
                </time>
                <div>
                  <strong
                    data-editable="home-accounts-tl-4-title"
                    className="block font-medium text-ink"
                  >
                    Approved at 6.9% APR
                  </strong>
                  <small
                    data-editable="home-accounts-tl-4-detail"
                    className="block text-[0.875rem] leading-[1.6] text-faint"
                  >
                    48 months, £200.76 a month
                  </small>
                </div>
              </li>

              <li className="relative grid grid-cols-1 min-[761px]:grid-cols-[118px_1fr] gap-0.5 min-[761px]:gap-3.5 pl-[22px] pb-[18px] before:content-[''] before:absolute before:left-[4px] before:top-[8px] before:w-[9px] before:h-[9px] before:rounded-full before:bg-surface before:border-2 before:border-secondary">
                <time
                  data-editable="home-accounts-tl-5-time"
                  className="font-mono text-[0.875rem] leading-[1.6] text-muted"
                >
                  Tue 12 May 14:05
                </time>
                <div>
                  <strong
                    data-editable="home-accounts-tl-5-title"
                    className="block font-medium text-ink"
                  >
                    Money in her account
                  </strong>
                  <small
                    data-editable="home-accounts-tl-5-detail"
                    className="block text-[0.875rem] leading-[1.6] text-faint"
                  >
                    Same day, no arrangement fee
                  </small>
                </div>
              </li>
            </ol>

            <div className="flex items-baseline gap-2.5 mt-1.5 pt-4 border-t border-line">
              <strong
                data-editable="home-accounts-decided-value"
                className="font-display font-bold tabular-nums text-[2.6rem] leading-none text-accent"
              >
                26 h 26 m
              </strong>
              <span data-editable="home-accounts-decided-label" className="text-[0.9375rem] text-muted">
                from asking to approved
              </span>
            </div>
          </article>

          {/* Card 3: Live Counter Wait Board */}
          <article
            ref={boardRef}
            aria-labelledby="boardT"
            className="rv min-[1001px]:col-span-12 rounded-[18px] border border-line bg-surface p-[18px] min-[761px]:p-6"
          >
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mb-3.5">
              <h3
                id="boardT"
                data-editable="home-accounts-wait-title"
                className="font-display font-extrabold text-[2.2rem] leading-none tracking-[0.005em] uppercase text-ink m-0"
              >
                The wait, right now
              </h3>

              <span className="inline-flex items-center gap-2 font-mono text-[0.875rem] leading-[1.6] text-muted">
                <i
                  className={`w-2 h-2 rounded-full ${paused ? 'bg-faint' : 'bg-success'}`}
                  aria-hidden="true"
                />
                <span id="liveTxt">
                  {paused ? `Paused, ${liveTime}` : `Live, ${liveTime}`}
                </span>
              </span>

              <div className="flex flex-wrap gap-2 ml-0 min-[761px]:ml-auto">
                <div
                  role="group"
                  aria-label="Sort desks"
                  className="inline-flex border border-line-strong rounded-full p-[3px]"
                >
                  <button
                    type="button"
                    aria-pressed={sortBy === 'wait'}
                    onClick={() => setSortBy('wait')}
                    className={`border-0 rounded-full px-3.5 py-1.5 text-[0.9375rem] leading-[1.6] transition-[background-color,color] duration-200 ease-[var(--ease-out)] cursor-pointer ${
                      sortBy === 'wait'
                        ? 'bg-surface-elevated text-ink'
                        : 'bg-transparent text-muted hover:text-ink'
                    }`}
                  >
                    <span data-editable="home-accounts-wait-sort-shortest">Shortest wait</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={sortBy === 'name'}
                    onClick={() => setSortBy('name')}
                    className={`border-0 rounded-full px-3.5 py-1.5 text-[0.9375rem] leading-[1.6] transition-[background-color,color] duration-200 ease-[var(--ease-out)] cursor-pointer ${
                      sortBy === 'name'
                        ? 'bg-surface-elevated text-ink'
                        : 'bg-transparent text-muted hover:text-ink'
                    }`}
                  >
                    <span data-editable="home-accounts-wait-sort-az">Desk A to Z</span>
                  </button>
                </div>

                <button
                  type="button"
                  id="livePause"
                  aria-pressed={paused}
                  onClick={handleTogglePause}
                  className="inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full border border-line-strong bg-transparent text-[0.9375rem] font-medium leading-[1.6] text-ink hover:border-accent-border hover:bg-accent-faint transition-[background-color,border-color,color,transform] duration-[250ms] ease-[var(--ease-out)] active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                >
                  <span className={paused ? 'hidden' : ''} data-editable="home-accounts-wait-pause">
                    Pause live
                  </span>
                  <span className={paused ? '' : 'hidden'} data-editable="home-accounts-wait-resume">
                    Resume live
                  </span>
                </button>
              </div>
            </div>

            <p
              data-editable="home-accounts-wait-intro"
              className="text-muted text-[1.0625rem] leading-[1.6] max-w-[62ch] m-0 mb-[18px]"
            >
              The app shows every queue we run, updated every few seconds, so nobody stands in a
              line they could have skipped. Hold your place and we call you up when you are next.
            </p>

            <div
              className="hidden min-[1001px]:grid grid-cols-[minmax(0,2.2fr)_120px_90px_130px_110px_150px] gap-4 items-center px-3.5 pb-2.5 text-[0.8125rem] leading-[1.6] text-faint border-b border-line"
              aria-hidden="true"
            >
              <span data-editable="home-accounts-wait-h-desk">Desk</span>
              <span data-editable="home-accounts-wait-h-status">Status</span>
              <span data-editable="home-accounts-wait-h-wait">Wait</span>
              <span data-editable="home-accounts-wait-h-hour">Last hour</span>
              <span data-editable="home-accounts-wait-h-next">Next</span>
              <span />
            </div>

            <ul className="list-none m-0 p-0 flex flex-col" aria-label="Queues">
              {/* Row 1: Members' line */}
              <li
                style={{ order: orderMap.line }}
                className={`grid grid-cols-[1fr_auto] min-[1001px]:grid-cols-[minmax(0,2.2fr)_120px_90px_130px_110px_150px] items-center gap-x-3 gap-y-2.5 min-[1001px]:gap-4 p-3.5 border-b border-line transition-colors duration-300 ease-[var(--ease-out)] ${
                  heldRows.line ? 'bg-accent-soft' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="col-start-1 row-start-1 min-[1001px]:col-start-auto min-[1001px]:row-start-auto">
                  <strong data-editable="home-accounts-wait-line-name" className="block text-ink font-medium">
                    Members&apos; line
                  </strong>
                  <small data-editable="home-accounts-wait-line-address" className="block text-[0.875rem] leading-[1.6] text-faint">
                    0555 014 2290, we call you back
                  </small>
                </span>
                <span className="col-start-2 row-start-1 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <span
                    data-editable="home-accounts-wait-line-status"
                    className={`inline-flex items-center gap-[7px] px-2.5 py-[3px] rounded-full text-[0.8125rem] font-medium w-max ${
                      waits.line > WAIT_LIM
                        ? 'bg-warning-soft text-warning'
                        : 'bg-success-soft text-success'
                    }`}
                  >
                    <i className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                    {waits.line > WAIT_LIM ? 'Busy' : 'Open'}
                  </span>
                </span>
                <span className="col-start-1 row-start-2 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono font-medium tabular-nums text-[1.375rem] leading-none text-ink">
                  {waits.line}
                  <small className="text-[0.8125rem] font-normal text-faint ml-[3px]">min</small>
                </span>
                <span className="col-start-2 row-start-2 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <Sparkline points={sparks.line} />
                </span>
                <span
                  data-editable="home-accounts-wait-line-note"
                  className="col-start-1 row-start-3 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono text-[0.9375rem] text-muted"
                >
                  {formatNextSlot(nowDate, waits.line)}
                </span>
                <span className="col-start-2 row-start-3 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-stretch min-[1001px]:w-full">
                  <button
                    type="button"
                    aria-pressed={Boolean(heldRows.line)}
                    onClick={() =>
                      onHoldAction(
                        'line',
                        `Members' line: your place is held. We will call you up at ${formatNextSlot(nowDate, waits.line)}.`,
                        "Members' line: released.",
                      )
                    }
                    className={`w-full inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full text-[0.9375rem] font-medium border transition-[background-color,border-color,color,transform] duration-[250ms] ease-[var(--ease-out)] active:translate-y-[1px] cursor-pointer whitespace-nowrap ${
                      heldRows.line
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-transparent text-ink border-line-strong hover:border-accent-border hover:bg-accent-faint'
                    }`}
                  >
                    <span className={heldRows.line ? 'hidden' : ''} data-editable="home-accounts-wait-line-cta">
                      Call me back
                    </span>
                    <span className={heldRows.line ? '' : 'hidden'}>Held, release</span>
                  </button>
                </span>
              </li>

              {/* Row 2: Chat in the app */}
              <li
                style={{ order: orderMap.chat }}
                className={`grid grid-cols-[1fr_auto] min-[1001px]:grid-cols-[minmax(0,2.2fr)_120px_90px_130px_110px_150px] items-center gap-x-3 gap-y-2.5 min-[1001px]:gap-4 p-3.5 border-b border-line transition-colors duration-300 ease-[var(--ease-out)] ${
                  heldRows.chat ? 'bg-accent-soft' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="col-start-1 row-start-1 min-[1001px]:col-start-auto min-[1001px]:row-start-auto">
                  <strong data-editable="home-accounts-wait-chat-name" className="block text-ink font-medium">
                    Chat in the app
                  </strong>
                  <small data-editable="home-accounts-wait-chat-address" className="block text-[0.875rem] leading-[1.6] text-faint">
                    staffed from Quay Street
                  </small>
                </span>
                <span className="col-start-2 row-start-1 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <span
                    data-editable="home-accounts-wait-chat-status"
                    className={`inline-flex items-center gap-[7px] px-2.5 py-[3px] rounded-full text-[0.8125rem] font-medium w-max ${
                      waits.chat > WAIT_LIM
                        ? 'bg-warning-soft text-warning'
                        : 'bg-success-soft text-success'
                    }`}
                  >
                    <i className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                    {waits.chat > WAIT_LIM ? 'Busy' : 'Open'}
                  </span>
                </span>
                <span className="col-start-1 row-start-2 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono font-medium tabular-nums text-[1.375rem] leading-none text-ink">
                  {waits.chat}
                  <small className="text-[0.8125rem] font-normal text-faint ml-[3px]">min</small>
                </span>
                <span className="col-start-2 row-start-2 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <Sparkline points={sparks.chat} />
                </span>
                <span
                  data-editable="home-accounts-wait-chat-note"
                  className="col-start-1 row-start-3 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono text-[0.9375rem] text-muted"
                >
                  {formatNextSlot(nowDate, waits.chat)}
                </span>
                <span className="col-start-2 row-start-3 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-stretch min-[1001px]:w-full">
                  <button
                    type="button"
                    aria-pressed={Boolean(heldRows.chat)}
                    onClick={() =>
                      onHoldAction(
                        'chat',
                        `Chat in the app: your place is held. We will call you up at ${formatNextSlot(nowDate, waits.chat)}.`,
                        'Chat in the app: released.',
                      )
                    }
                    className={`w-full inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full text-[0.9375rem] font-medium border transition-[background-color,border-color,color,transform] duration-[250ms] ease-[var(--ease-out)] active:translate-y-[1px] cursor-pointer whitespace-nowrap ${
                      heldRows.chat
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-transparent text-ink border-line-strong hover:border-accent-border hover:bg-accent-faint'
                    }`}
                  >
                    <span className={heldRows.chat ? 'hidden' : ''} data-editable="home-accounts-wait-chat-cta">
                      Start a chat
                    </span>
                    <span className={heldRows.chat ? '' : 'hidden'}>Held, release</span>
                  </button>
                </span>
              </li>

              {/* Row 3: Quay Street counter */}
              <li
                style={{ order: orderMap.quay }}
                className={`grid grid-cols-[1fr_auto] min-[1001px]:grid-cols-[minmax(0,2.2fr)_120px_90px_130px_110px_150px] items-center gap-x-3 gap-y-2.5 min-[1001px]:gap-4 p-3.5 border-b border-line transition-colors duration-300 ease-[var(--ease-out)] ${
                  heldRows.quay ? 'bg-accent-soft' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="col-start-1 row-start-1 min-[1001px]:col-start-auto min-[1001px]:row-start-auto">
                  <strong data-editable="home-accounts-wait-quay-name" className="block text-ink font-medium">
                    Quay Street counter
                  </strong>
                  <small data-editable="home-accounts-wait-quay-address" className="block text-[0.875rem] leading-[1.6] text-faint">
                    14 Ropery Steps
                  </small>
                </span>
                <span className="col-start-2 row-start-1 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <span
                    data-editable="home-accounts-wait-quay-status"
                    className={`inline-flex items-center gap-[7px] px-2.5 py-[3px] rounded-full text-[0.8125rem] font-medium w-max ${
                      waits.quay > WAIT_LIM
                        ? 'bg-warning-soft text-warning'
                        : 'bg-success-soft text-success'
                    }`}
                  >
                    <i className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                    {waits.quay > WAIT_LIM ? 'Busy' : 'Open'}
                  </span>
                </span>
                <span className="col-start-1 row-start-2 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono font-medium tabular-nums text-[1.375rem] leading-none text-ink">
                  {waits.quay}
                  <small className="text-[0.8125rem] font-normal text-faint ml-[3px]">min</small>
                </span>
                <span className="col-start-2 row-start-2 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <Sparkline points={sparks.quay} />
                </span>
                <span
                  data-editable="home-accounts-wait-quay-note"
                  className="col-start-1 row-start-3 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono text-[0.9375rem] text-muted"
                >
                  {formatNextSlot(nowDate, waits.quay)}
                </span>
                <span className="col-start-2 row-start-3 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-stretch min-[1001px]:w-full">
                  <button
                    type="button"
                    aria-pressed={Boolean(heldRows.quay)}
                    onClick={() =>
                      onHoldAction(
                        'quay',
                        `Quay Street counter: your place is held. We will call you up at ${formatNextSlot(nowDate, waits.quay)}.`,
                        'Quay Street counter: released.',
                      )
                    }
                    className={`w-full inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full text-[0.9375rem] font-medium border transition-[background-color,border-color,color,transform] duration-[250ms] ease-[var(--ease-out)] active:translate-y-[1px] cursor-pointer whitespace-nowrap ${
                      heldRows.quay
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-transparent text-ink border-line-strong hover:border-accent-border hover:bg-accent-faint'
                    }`}
                  >
                    <span className={heldRows.quay ? 'hidden' : ''} data-editable="home-accounts-wait-quay-cta">
                      Hold my place
                    </span>
                    <span className={heldRows.quay ? '' : 'hidden'}>Held, release</span>
                  </button>
                </span>
              </li>

              {/* Row 4: Mill Lane counter */}
              <li
                style={{ order: orderMap.mill }}
                className={`grid grid-cols-[1fr_auto] min-[1001px]:grid-cols-[minmax(0,2.2fr)_120px_90px_130px_110px_150px] items-center gap-x-3 gap-y-2.5 min-[1001px]:gap-4 p-3.5 border-b border-line transition-colors duration-300 ease-[var(--ease-out)] ${
                  heldRows.mill ? 'bg-accent-soft' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="col-start-1 row-start-1 min-[1001px]:col-start-auto min-[1001px]:row-start-auto">
                  <strong data-editable="home-accounts-wait-mill-name" className="block text-ink font-medium">
                    Mill Lane counter
                  </strong>
                  <small data-editable="home-accounts-wait-mill-address" className="block text-[0.875rem] leading-[1.6] text-faint">
                    3 Mill Lane
                  </small>
                </span>
                <span className="col-start-2 row-start-1 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <span
                    data-editable="home-accounts-wait-mill-status"
                    className={`inline-flex items-center gap-[7px] px-2.5 py-[3px] rounded-full text-[0.8125rem] font-medium w-max ${
                      waits.mill > WAIT_LIM
                        ? 'bg-warning-soft text-warning'
                        : 'bg-success-soft text-success'
                    }`}
                  >
                    <i className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                    {waits.mill > WAIT_LIM ? 'Busy' : 'Open'}
                  </span>
                </span>
                <span className="col-start-1 row-start-2 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono font-medium tabular-nums text-[1.375rem] leading-none text-ink">
                  {waits.mill}
                  <small className="text-[0.8125rem] font-normal text-faint ml-[3px]">min</small>
                </span>
                <span className="col-start-2 row-start-2 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <Sparkline points={sparks.mill} />
                </span>
                <span
                  data-editable="home-accounts-wait-mill-note"
                  className="col-start-1 row-start-3 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono text-[0.9375rem] text-muted"
                >
                  {formatNextSlot(nowDate, waits.mill)}
                </span>
                <span className="col-start-2 row-start-3 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-stretch min-[1001px]:w-full">
                  <button
                    type="button"
                    aria-pressed={Boolean(heldRows.mill)}
                    onClick={() =>
                      onHoldAction(
                        'mill',
                        `Mill Lane counter: your place is held. We will call you up at ${formatNextSlot(nowDate, waits.mill)}.`,
                        'Mill Lane counter: released.',
                      )
                    }
                    className={`w-full inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full text-[0.9375rem] font-medium border transition-[background-color,border-color,color,transform] duration-[250ms] ease-[var(--ease-out)] active:translate-y-[1px] cursor-pointer whitespace-nowrap ${
                      heldRows.mill
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-transparent text-ink border-line-strong hover:border-accent-border hover:bg-accent-faint'
                    }`}
                  >
                    <span className={heldRows.mill ? 'hidden' : ''} data-editable="home-accounts-wait-mill-cta">
                      Hold my place
                    </span>
                    <span className={heldRows.mill ? '' : 'hidden'}>Held, release</span>
                  </button>
                </span>
              </li>

              {/* Row 5: Loans desk */}
              <li
                style={{ order: orderMap.loans }}
                className={`grid grid-cols-[1fr_auto] min-[1001px]:grid-cols-[minmax(0,2.2fr)_120px_90px_130px_110px_150px] items-center gap-x-3 gap-y-2.5 min-[1001px]:gap-4 p-3.5 border-b border-line transition-colors duration-300 ease-[var(--ease-out)] ${
                  heldRows.loans ? 'bg-accent-soft' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="col-start-1 row-start-1 min-[1001px]:col-start-auto min-[1001px]:row-start-auto">
                  <strong data-editable="home-accounts-wait-loans-name" className="block text-ink font-medium">
                    Loans desk
                  </strong>
                  <small data-editable="home-accounts-wait-loans-address" className="block text-[0.875rem] leading-[1.6] text-faint">
                    by appointment, Quay Street
                  </small>
                </span>
                <span className="col-start-2 row-start-1 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <span
                    data-editable="home-accounts-wait-loans-status"
                    className="inline-flex items-center gap-[7px] px-2.5 py-[3px] rounded-full bg-secondary-soft text-secondary text-[0.8125rem] font-medium w-max"
                  >
                    <i className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                    Appointments
                  </span>
                </span>
                <span
                  data-editable="home-accounts-wait-loans-wait"
                  className="col-start-1 row-start-2 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono font-medium tabular-nums text-[1.375rem] leading-none text-ink"
                >
                  None
                </span>
                <span className="col-start-2 row-start-2 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-start">
                  <span
                    data-editable="home-accounts-wait-loans-slots"
                    className="font-mono text-[0.9375rem] text-muted"
                  >
                    Slots daily
                  </span>
                </span>
                <span
                  data-editable="home-accounts-wait-loans-next"
                  className="col-start-1 row-start-3 min-[1001px]:col-start-auto min-[1001px]:row-start-auto font-mono text-[0.9375rem] text-muted"
                >
                  Thu 10:30
                </span>
                <span className="col-start-2 row-start-3 justify-self-end min-[1001px]:col-start-auto min-[1001px]:row-start-auto min-[1001px]:justify-self-stretch min-[1001px]:w-full">
                  <button
                    type="button"
                    aria-pressed={Boolean(heldRows.loans)}
                    onClick={() =>
                      onHoldAction(
                        'loans',
                        'Loans desk booked for Thu 10:30. We will text you the day before.',
                        'Loans desk: released.',
                      )
                    }
                    className={`w-full inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full text-[0.9375rem] font-medium border transition-[background-color,border-color,color,transform] duration-[250ms] ease-[var(--ease-out)] active:translate-y-[1px] cursor-pointer whitespace-nowrap ${
                      heldRows.loans
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-transparent text-ink border-line-strong hover:border-accent-border hover:bg-accent-faint'
                    }`}
                  >
                    <span className={heldRows.loans ? 'hidden' : ''} data-editable="home-accounts-wait-loans-cta">
                      Book Thu 10:30
                    </span>
                    <span className={heldRows.loans ? '' : 'hidden'}>Booked, cancel</span>
                  </button>
                </span>
              </li>
            </ul>
          </article>
        </div>
      </Container>
    </section>
  )
}
