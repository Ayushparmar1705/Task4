import { useEffect, useMemo, useRef, useState } from 'react'
import Container from '../../ui/Container.jsx'

const PURPOSES = [
  { id: 'boat', label: 'Boat and workshop', apr: 6.9, bankApr: 11.8 },
  { id: 'personal', label: 'Personal', apr: 9.4, bankApr: 13.9 },
  { id: 'car', label: 'Car or van', apr: 7.4, bankApr: 10.6 },
  { id: 'home', label: 'Home improvement', apr: 7.9, bankApr: 10.2 },
]

const GBP = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const GBP_INT = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

function computeSchedule(principal, annualApr, months) {
  const r = annualApr / 100 / 12
  const monthly = r ? (principal * r) / (1 - Math.pow(1 + r, -months)) : principal / months
  let balance = principal
  let totalInterest = 0
  const rows = []
  const cumInterest = [0]

  for (let m = 1; m <= months; m++) {
    const interest = balance * r
    const cap = monthly - interest
    balance = Math.max(0, balance - cap)
    totalInterest += interest
    cumInterest.push(totalInterest)

    const yIdx = Math.ceil(m / 12) - 1
    if (!rows[yIdx]) {
      rows[yIdx] = { year: yIdx + 1, paid: 0, interest: 0, capital: 0, owed: 0 }
    }
    rows[yIdx].paid += monthly
    rows[yIdx].interest += interest
    rows[yIdx].capital += cap
    rows[yIdx].owed = balance < 0.01 ? 0 : balance
  }

  return {
    monthly,
    totalInterest: monthly * months - principal,
    rows,
    cumInterest,
  }
}

export default function CalculatorSection() {
  const [purpose, setPurpose] = useState('boat')
  const [amount, setAmount] = useState(8400)
  const [months, setMonths] = useState(48)
  const chartRef = useRef(null)
  const [chartWidth, setChartWidth] = useState(661)

  useEffect(() => {
    const el = chartRef.current
    if (!el) return undefined

    const updateWidth = () => {
      const next = Math.max(300, Math.round(el.clientWidth || 640))
      setChartWidth((prev) => (prev === next ? prev : next))
    }

    updateWidth()
    window.addEventListener('resize', updateWidth)
    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateWidth)
      ro.observe(el)
    }

    return () => {
      window.removeEventListener('resize', updateWidth)
      ro?.disconnect()
    }
  }, [])

  const calc = useMemo(() => {
    const spec = PURPOSES.find((p) => p.id === purpose) || PURPOSES[0]
    const q = computeSchedule(amount, spec.apr, months)
    const b = computeSchedule(amount, spec.bankApr, months)
    const saved = Math.max(0, b.totalInterest - q.totalInterest)
    const yr1Rebate = q.rows[0] ? q.rows[0].interest * 0.05 : 0
    return { spec, q, b, saved, yr1Rebate }
  }, [purpose, amount, months])

  const chart = useMemo(() => {
    const W = chartWidth
    const H = 200
    const padL = 68
    const padR = 8
    const padT = 10
    const padB = 22
    const plotW = W - padL - padR
    const plotH = H - padT - padB
    const maxY = Math.max(100, calc.b.totalInterest * 1.08)

    const xForMonth = (m) => padL + (m / months) * plotW
    const yForVal = (v) => H - padB - (v / maxY) * plotH

    const linePath = (series) =>
      series
        .map((v, m) => `${m === 0 ? 'M' : 'L'}${xForMonth(m).toFixed(1)} ${yForVal(v).toFixed(1)}`)
        .join(' ')

    const qLine = linePath(calc.q.cumInterest)
    const bLine = linePath(calc.b.cumInterest)
    const qArea = `${qLine} L${xForMonth(months)} ${yForVal(0)} L${xForMonth(0)} ${yForVal(0)} Z`

    const gridLines = [0, 1, 2, 3].map((k) => {
      const val = (maxY * k) / 3
      return { k, y: yForVal(val), label: GBP_INT.format(val) }
    })

    const yearTicks = []
    for (let m = 12; m <= months; m += 12) {
      yearTicks.push({ year: m / 12, x: xForMonth(m) })
    }

    return { W, H, padL, padR, gridLines, qLine, bLine, qArea, yearTicks }
  }, [calc, chartWidth, months])

  return (
    <section
      id="calculator"
      aria-labelledby="calcT"
      data-page-id="home"
      data-section-id="home-calculator"
      className="relative py-[88px] min-[761px]:py-[128px] bg-surface border-y border-line"
    >
      <Container>
        <p
          data-editable="home-calculator-kicker"
          className="rv font-mono text-[0.875rem] text-accent mt-0 mb-[18px]"
        >
          Loan calculator
        </p>

        <div className="grid grid-cols-1 min-[901px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-y-6 gap-x-[56px] items-end">
          <h2
            id="calcT"
            data-editable="home-calculator-title"
            className="rv font-display font-extrabold text-[clamp(3rem,6.6vw,6.2rem)] leading-none uppercase tracking-[0.005em] max-w-[14ch] text-ink m-0"
          >
            WORK OUT A LOAN. THEN COMPARE IT.
          </h2>
          <p
            data-editable="home-calculator-intro"
            className="rv text-[1.125rem] leading-[1.6] text-muted max-w-[56ch] mt-0 mb-[6px]"
          >
            Fixed rates, no arrangement fee, pay off early for free. The average bank figure is
            the mean advertised rate of twelve national lenders for the same kind of loan, checked
            on 1 December 2026.
          </p>
        </div>

        <div className="grid grid-cols-[1fr] min-[901px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-6 mt-[56px]">
          {/* Left Controls Form */}
          <form
            id="calcForm"
            onSubmit={(e) => e.preventDefault()}
            className="rv rounded-[18px] border border-line bg-bg p-6 max-[760px]:p-[18px] flex flex-col gap-[26px]"
          >
            <fieldset className="border-0 p-0 m-0">
              <legend
                data-editable="home-calculator-purpose-legend"
                className="p-0 text-[0.9375rem] text-muted mb-[10px]"
              >
                What it is for
              </legend>

              <div className="grid grid-cols-2 gap-2">
                <label
                  className={`relative flex flex-col gap-[2px] rounded-[12px] border px-[14px] py-3 cursor-pointer transition-[border-color,background-color] duration-200 ease-[var(--ease-out)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2 ${
                    purpose === 'boat'
                      ? 'border-accent bg-accent-soft'
                      : 'border-line-strong hover:border-accent-border'
                  }`}
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="boat"
                    checked={purpose === 'boat'}
                    onChange={() => setPurpose('boat')}
                    className="absolute opacity-0 pointer-events-none"
                  />
                  <span data-editable="home-calculator-purpose-boat-title" className="font-medium text-[0.9375rem] text-ink">
                    Boat and workshop
                  </span>
                  <small data-editable="home-calculator-purpose-boat-rate" className="font-mono text-[0.8125rem] text-muted">
                    6.9% APR
                  </small>
                </label>

                <label
                  className={`relative flex flex-col gap-[2px] rounded-[12px] border px-[14px] py-3 cursor-pointer transition-[border-color,background-color] duration-200 ease-[var(--ease-out)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2 ${
                    purpose === 'personal'
                      ? 'border-accent bg-accent-soft'
                      : 'border-line-strong hover:border-accent-border'
                  }`}
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="personal"
                    checked={purpose === 'personal'}
                    onChange={() => setPurpose('personal')}
                    className="absolute opacity-0 pointer-events-none"
                  />
                  <span data-editable="home-calculator-purpose-personal-title" className="font-medium text-[0.9375rem] text-ink">
                    Personal
                  </span>
                  <small data-editable="home-calculator-purpose-personal-rate" className="font-mono text-[0.8125rem] text-muted">
                    9.4% APR
                  </small>
                </label>

                <label
                  className={`relative flex flex-col gap-[2px] rounded-[12px] border px-[14px] py-3 cursor-pointer transition-[border-color,background-color] duration-200 ease-[var(--ease-out)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2 ${
                    purpose === 'car'
                      ? 'border-accent bg-accent-soft'
                      : 'border-line-strong hover:border-accent-border'
                  }`}
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="car"
                    checked={purpose === 'car'}
                    onChange={() => setPurpose('car')}
                    className="absolute opacity-0 pointer-events-none"
                  />
                  <span data-editable="home-calculator-purpose-car-title" className="font-medium text-[0.9375rem] text-ink">
                    Car or van
                  </span>
                  <small data-editable="home-calculator-purpose-car-rate" className="font-mono text-[0.8125rem] text-muted">
                    7.4% APR
                  </small>
                </label>

                <label
                  className={`relative flex flex-col gap-[2px] rounded-[12px] border px-[14px] py-3 cursor-pointer transition-[border-color,background-color] duration-200 ease-[var(--ease-out)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2 ${
                    purpose === 'home'
                      ? 'border-accent bg-accent-soft'
                      : 'border-line-strong hover:border-accent-border'
                  }`}
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="home"
                    checked={purpose === 'home'}
                    onChange={() => setPurpose('home')}
                    className="absolute opacity-0 pointer-events-none"
                  />
                  <span data-editable="home-calculator-purpose-home-title" className="font-medium text-[0.9375rem] text-ink">
                    Home improvement
                  </span>
                  <small data-editable="home-calculator-purpose-home-rate" className="font-mono text-[0.8125rem] text-muted">
                    7.9% APR
                  </small>
                </label>
              </div>
            </fieldset>

            <div>
              <div className="flex justify-between gap-3 text-[0.9375rem] text-muted mb-[10px]">
                <label
                  htmlFor="calcAmount"
                  data-editable="home-calculator-amount-label"
                >
                  Amount
                </label>
                <output
                  htmlFor="calcAmount"
                  className="font-mono tabular-nums text-[1rem] text-ink"
                >
                  {GBP_INT.format(amount)}
                </output>
              </div>
              <input
                id="calcAmount"
                type="range"
                min={500}
                max={25000}
                step={100}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="range-slider w-full h-7 m-[2px] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between gap-3 text-[0.9375rem] text-muted mb-[10px]">
                <label
                  htmlFor="calcTerm"
                  data-editable="home-calculator-term-label"
                >
                  Term
                </label>
                <output
                  htmlFor="calcTerm"
                  className="font-mono tabular-nums text-[1rem] text-ink"
                >
                  {months} months
                </output>
              </div>
              <input
                id="calcTerm"
                type="range"
                min={6}
                max={84}
                step={6}
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="range-slider w-full h-7 m-[2px] cursor-pointer"
              />
            </div>

            <p
              data-editable="home-calculator-representative-note"
              className="text-[0.875rem] leading-[1.6] text-muted max-w-[52ch] mt-0 mb-5"
            >
              Representative example: £8,400 over 48 months at 6.9% APR fixed. 48 payments of
              £200.76, total repayable £9,636.43.
            </p>
          </form>

          {/* Right Results Panel */}
          <div
            aria-live="polite"
            className="rv rounded-[18px] border border-line bg-surface p-6 max-[760px]:p-[18px] flex flex-col gap-[22px]"
          >
            <div className="flex flex-wrap items-end gap-y-3 gap-x-[40px]">
              <div>
                <b className="font-display font-extrabold tabular-nums text-[clamp(4rem,7vw,6rem)] leading-[0.85] text-ink">
                  {GBP.format(calc.q.monthly)}
                </b>
                <span
                  data-editable="home-calculator-monthly-label"
                  className="block text-[0.9375rem] text-muted"
                >
                  a month with Dockshare
                </span>
              </div>

              <div>
                <b className="font-display font-extrabold tabular-nums text-[clamp(2.4rem,4vw,3.4rem)] leading-[0.85] text-secondary">
                  {GBP.format(calc.b.monthly)}
                </b>
                <span
                  data-editable="home-calculator-bank-label"
                  className="block text-[0.9375rem] text-muted"
                >
                  a month at the average bank
                </span>
              </div>
            </div>

            {/* 3-cell hairline comparison grid */}
            <div className="grid grid-cols-1 min-[901px]:grid-cols-3 gap-px bg-line rounded-[14px] overflow-hidden border border-line">
              <div className="bg-surface px-4 py-[14px]">
                <span
                  data-editable="home-calculator-total-interest-label"
                  className="block text-[0.875rem] text-muted"
                >
                  Total interest
                </span>
                <b className="font-mono tabular-nums text-[1.25rem] leading-[1.3] font-medium text-ink">
                  {GBP.format(calc.q.totalInterest)}
                </b>
              </div>

              <div className="bg-surface px-4 py-[14px]">
                <span
                  data-editable="home-calculator-bank-interest-label"
                  className="block text-[0.875rem] text-muted"
                >
                  Average bank interest
                </span>
                <b className="font-mono tabular-nums text-[1.25rem] leading-[1.3] font-medium text-ink">
                  {GBP.format(calc.b.totalInterest)}
                </b>
              </div>

              <div className="bg-surface px-4 py-[14px]">
                <span
                  data-editable="home-calculator-saved-label"
                  className="block text-[0.875rem] text-muted"
                >
                  You keep
                </span>
                <b className="font-mono tabular-nums text-[1.25rem] leading-[1.3] font-medium text-accent">
                  {GBP.format(calc.saved)}
                </b>
              </div>
            </div>

            {/* Cumulative Interest SVG Chart */}
            <div>
              <div className="flex gap-5 text-[0.875rem] text-muted">
                <span>
                  <i className="inline-block w-[18px] h-[2px] align-middle mr-2 bg-accent" aria-hidden="true" />
                  <span data-editable="home-calculator-chart-legend-quay">Interest paid, Dockshare</span>
                </span>
                <span>
                  <i className="inline-block w-[18px] h-[2px] align-middle mr-2 bg-secondary" aria-hidden="true" />
                  <span data-editable="home-calculator-chart-legend-bank">Average bank</span>
                </span>
              </div>

              <svg
                ref={chartRef}
                id="chart"
                viewBox={`0 0 ${chart.W} ${chart.H}`}
                className="w-full h-[200px] block"
                role="img"
                aria-label="Cumulative interest over the loan, Dockshare against the average bank"
              >
                <g>
                  {chart.gridLines.map((line) => (
                    <g key={`grid-${line.k}`}>
                      <line
                        x1={chart.padL}
                        x2={chart.W - chart.padR}
                        y1={line.y}
                        y2={line.y}
                        stroke="var(--color-border)"
                        strokeWidth="1"
                      />
                      <text
                        x={chart.padL - 8}
                        y={line.y + 4}
                        textAnchor="end"
                        fill="var(--color-text-faint)"
                        fontFamily="var(--font-mono)"
                        fontSize="13"
                      >
                        {line.label}
                      </text>
                    </g>
                  ))}

                  {chart.yearTicks.map((tick) => (
                    <text
                      key={`yr-${tick.year}`}
                      x={tick.x}
                      y={chart.H - 4}
                      textAnchor="middle"
                      fill="var(--color-text-faint)"
                      fontFamily="var(--font-mono)"
                      fontSize="13"
                    >
                      Yr {tick.year}
                    </text>
                  ))}
                </g>

                <path
                  d={chart.bLine}
                  fill="none"
                  stroke="var(--color-secondary)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={chart.qArea}
                  fill="var(--color-accent-soft)"
                />
                <path
                  d={chart.qLine}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            {/* Year-by-year amortisation table */}
            <table className="w-full border-collapse text-[0.9375rem]">
              <caption className="sr-only">Amortisation by year</caption>
              <thead>
                <tr>
                  <th
                    className="font-medium text-faint text-[0.8125rem] text-left pt-0 px-0 pb-2 border-b border-line"
                    data-editable="home-calculator-sched-h-year"
                  >
                    Year
                  </th>
                  <th
                    className="font-medium text-faint text-[0.8125rem] text-right pt-0 px-0 pb-2 border-b border-line"
                    data-editable="home-calculator-sched-h-paid"
                  >
                    Paid
                  </th>
                  <th
                    className="font-medium text-faint text-[0.8125rem] text-right pt-0 px-0 pb-2 border-b border-line"
                    data-editable="home-calculator-sched-h-interest"
                  >
                    Interest
                  </th>
                  <th
                    className="font-medium text-faint text-[0.8125rem] text-right pt-0 px-0 pb-2 border-b border-line"
                    data-editable="home-calculator-sched-h-capital"
                  >
                    Capital
                  </th>
                  <th
                    className="font-medium text-faint text-[0.8125rem] text-right pt-0 px-0 pb-2 border-b border-line"
                    data-editable="home-calculator-sched-h-owed"
                  >
                    Owed at end
                  </th>
                </tr>
              </thead>
              <tbody>
                {calc.q.rows.map((row) => (
                  <tr key={`sched-${row.year}`}>
                    <td className="text-left py-[9px] px-0 border-b border-line font-mono tabular-nums text-[0.9375rem] text-ink">
                      Year {row.year}
                    </td>
                    <td className="text-right py-[9px] px-0 border-b border-line font-mono tabular-nums text-[0.9375rem] text-ink">
                      {GBP.format(row.paid)}
                    </td>
                    <td className="text-right py-[9px] px-0 border-b border-line font-mono tabular-nums text-[0.9375rem] text-ink">
                      {GBP.format(row.interest)}
                    </td>
                    <td className="text-right py-[9px] px-0 border-b border-line font-mono tabular-nums text-[0.9375rem] text-ink">
                      {GBP.format(row.capital)}
                    </td>
                    <td className="text-right py-[9px] px-0 border-b border-line font-mono tabular-nums text-[0.9375rem] text-ink">
                      {GBP.format(row.owed)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p id="rebateNote" className="text-[0.875rem] leading-[1.6] text-muted max-w-[52ch] mt-0 mb-5">
              <span data-editable="home-calculator-rebate-prefix">
                If members vote the same 5% interest rebate as in 2025 and 2026, your first year
                would earn back about
              </span>{' '}
              {GBP.format(calc.yr1Rebate)}.{' '}
              <span data-editable="home-calculator-rebate-suffix">
                Rebates are voted each year and never promised.
              </span>
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}
