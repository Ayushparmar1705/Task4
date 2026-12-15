import { useMemo, useState } from 'react'
import Container from '../../ui/Container.jsx'

const RATE_DATA = [
  { id: 'r11', name: 'Instant share account', kind: 'Savings', q: 2.1, b: 1.35 },
  { id: 'r10', name: 'Harbour saver', kind: 'Savings', q: 3.4, b: 2.6 },
  { id: 'r8', name: 'Junior saver', kind: 'Savings', q: 3.0, b: 2.05 },
  { id: 'r9', name: 'Christmas club', kind: 'Savings', q: 2.6, b: 1.8 },
  { id: 'r5', name: 'Personal loan', kind: 'Loans', q: 9.4, b: 13.9 },
  { id: 'r4', name: 'Boat and workshop loan', kind: 'Loans', q: 6.9, b: 11.8 },
  { id: 'r6', name: 'Car or van loan', kind: 'Loans', q: 7.4, b: 10.6 },
  { id: 'r7', name: 'Home improvement loan', kind: 'Loans', q: 7.9, b: 10.2 },
  { id: 'r2', name: 'Small loan', kind: 'Loans', q: 14.9, b: 34.9 },
  { id: 'r3', name: "Members' credit card", kind: 'Cards', q: 16.9, b: 24.6 },
  { id: 'r1', name: 'Everyday overdraft', kind: 'Cards', q: 12.0, b: 39.9 },
].map((r) => ({ ...r, diff: r.kind === 'Savings' ? r.q - r.b : r.b - r.q }))

function SortChevron({ isPrimary, direction }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 10"
      className={`w-[10px] h-[10px] transition-[transform,opacity] duration-200 ease-[var(--ease-out)] ${
        isPrimary ? 'opacity-100 text-accent' : 'opacity-35'
      } ${isPrimary && direction === 'desc' ? 'rotate-180' : ''}`}
    >
      <path d="M2 3.5 5 7l3-3.5z" fill="currentColor" />
    </svg>
  )
}

export default function RatesSection() {
  const [filter, setFilter] = useState('All')
  const [sorts, setSorts] = useState([{ key: 'diff', dir: 'desc' }])

  const toggleSort = (key, shiftKey) => {
    setSorts((prev) => {
      const idx = prev.findIndex((s) => s.key === key)
      const defDir = key === 'name' || key === 'kind' ? 'asc' : 'desc'
      if (shiftKey) {
        if (idx >= 0) {
          return prev.map((s, i) =>
            i === idx ? { ...s, dir: s.dir === 'asc' ? 'desc' : 'asc' } : s,
          )
        }
        return [...prev, { key, dir: defDir }]
      }
      const nextDir =
        idx === 0 ? (prev[0].dir === 'asc' ? 'desc' : 'asc') : defDir
      return [{ key, dir: nextDir }]
    })
  }

  const visibleIds = useMemo(() => {
    const filtered = RATE_DATA.filter((item) => filter === 'All' || item.kind === filter)
    filtered.sort((a, b) => {
      for (const s of sorts) {
        let cmp
        if (s.key === 'name' || s.key === 'kind') {
          cmp = a[s.key].localeCompare(b[s.key])
        } else {
          cmp = a[s.key] - b[s.key]
        }
        if (cmp !== 0) return s.dir === 'asc' ? cmp : -cmp
      }
      return 0
    })
    return filtered.map((item) => item.id)
  }, [filter, sorts])

  const getSortState = (key) => {
    const idx = sorts.findIndex((s) => s.key === key)
    if (idx === -1) return null
    return {
      isPrimary: idx === 0,
      ariaSort: idx === 0 ? (sorts[0].dir === 'asc' ? 'ascending' : 'descending') : undefined,
      shortDir: sorts[idx].dir,
      prio: sorts.length > 1 ? idx + 1 : null,
    }
  }

  const rowsById = {
    r1: (
      <tr key="r1" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r1-name" className="block font-medium text-ink">
            Everyday overdraft
          </b>
          <small data-editable="home-rates-r1-sub" className="block text-faint text-[0.875rem]">
            Arranged, up to £500
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r1-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Cards
          </span>
        </td>
        <td data-editable="home-rates-r1-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          12.00%
        </td>
        <td data-editable="home-rates-r1-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          39.90%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r1-diff" className="font-mono tabular-nums text-accent">
            +27.90 pts, £1,395
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '120px' }}
          />
        </td>
      </tr>
    ),
    r2: (
      <tr key="r2" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r2-name" className="block font-medium text-ink">
            Small loan
          </b>
          <small data-editable="home-rates-r2-sub" className="block text-faint text-[0.875rem]">
            £100 to £1,000, 12 months
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r2-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Loans
          </span>
        </td>
        <td data-editable="home-rates-r2-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          14.90%
        </td>
        <td data-editable="home-rates-r2-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          34.90%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r2-diff" className="font-mono tabular-nums text-accent">
            +20.00 pts, £1,000
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '86px' }}
          />
        </td>
      </tr>
    ),
    r3: (
      <tr key="r3" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r3-name" className="block font-medium text-ink">
            Members&apos; credit card
          </b>
          <small data-editable="home-rates-r3-sub" className="block text-faint text-[0.875rem]">
            No annual fee
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r3-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Cards
          </span>
        </td>
        <td data-editable="home-rates-r3-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          16.90%
        </td>
        <td data-editable="home-rates-r3-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          24.60%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r3-diff" className="font-mono tabular-nums text-accent">
            +7.70 pts, £385
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '33px' }}
          />
        </td>
      </tr>
    ),
    r4: (
      <tr key="r4" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r4-name" className="block font-medium text-ink">
            Boat and workshop loan
          </b>
          <small data-editable="home-rates-r4-sub" className="block text-faint text-[0.875rem]">
            £2,000 to £40,000
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r4-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Loans
          </span>
        </td>
        <td data-editable="home-rates-r4-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          6.90%
        </td>
        <td data-editable="home-rates-r4-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          11.80%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r4-diff" className="font-mono tabular-nums text-accent">
            +4.90 pts, £245
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '21px' }}
          />
        </td>
      </tr>
    ),
    r5: (
      <tr key="r5" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r5-name" className="block font-medium text-ink">
            Personal loan
          </b>
          <small data-editable="home-rates-r5-sub" className="block text-faint text-[0.875rem]">
            £1,000 to £15,000
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r5-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Loans
          </span>
        </td>
        <td data-editable="home-rates-r5-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          9.40%
        </td>
        <td data-editable="home-rates-r5-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          13.90%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r5-diff" className="font-mono tabular-nums text-accent">
            +4.50 pts, £225
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '19px' }}
          />
        </td>
      </tr>
    ),
    r6: (
      <tr key="r6" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r6-name" className="block font-medium text-ink">
            Car or van loan
          </b>
          <small data-editable="home-rates-r6-sub" className="block text-faint text-[0.875rem]">
            New or used
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r6-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Loans
          </span>
        </td>
        <td data-editable="home-rates-r6-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          7.40%
        </td>
        <td data-editable="home-rates-r6-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          10.60%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r6-diff" className="font-mono tabular-nums text-accent">
            +3.20 pts, £160
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '14px' }}
          />
        </td>
      </tr>
    ),
    r7: (
      <tr key="r7" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r7-name" className="block font-medium text-ink">
            Home improvement loan
          </b>
          <small data-editable="home-rates-r7-sub" className="block text-faint text-[0.875rem]">
            £1,000 to £25,000
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r7-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Loans
          </span>
        </td>
        <td data-editable="home-rates-r7-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          7.90%
        </td>
        <td data-editable="home-rates-r7-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          10.20%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r7-diff" className="font-mono tabular-nums text-accent">
            +2.30 pts, £115
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '10px' }}
          />
        </td>
      </tr>
    ),
    r8: (
      <tr key="r8" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r8-name" className="block font-medium text-ink">
            Junior saver
          </b>
          <small data-editable="home-rates-r8-sub" className="block text-faint text-[0.875rem]">
            Up to age 16
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r8-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Savings
          </span>
        </td>
        <td data-editable="home-rates-r8-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          3.00%
        </td>
        <td data-editable="home-rates-r8-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          2.05%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r8-diff" className="font-mono tabular-nums text-accent">
            +0.95 pts, £48
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '4px' }}
          />
        </td>
      </tr>
    ),
    r9: (
      <tr key="r9" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r9-name" className="block font-medium text-ink">
            Christmas club
          </b>
          <small data-editable="home-rates-r9-sub" className="block text-faint text-[0.875rem]">
            Pay in monthly, paid out 1 December
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r9-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Savings
          </span>
        </td>
        <td data-editable="home-rates-r9-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          2.60%
        </td>
        <td data-editable="home-rates-r9-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          1.80%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r9-diff" className="font-mono tabular-nums text-accent">
            +0.80 pts, £40
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '3px' }}
          />
        </td>
      </tr>
    ),
    r10: (
      <tr key="r10" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r10-name" className="block font-medium text-ink">
            Harbour saver
          </b>
          <small data-editable="home-rates-r10-sub" className="block text-faint text-[0.875rem]">
            90 days notice
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r10-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Savings
          </span>
        </td>
        <td data-editable="home-rates-r10-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          3.40%
        </td>
        <td data-editable="home-rates-r10-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          2.60%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r10-diff" className="font-mono tabular-nums text-accent">
            +0.80 pts, £40
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '3px' }}
          />
        </td>
      </tr>
    ),
    r11: (
      <tr key="r11" className="transition-colors duration-200 ease-[var(--ease-out)] hover:bg-[var(--color-hover)]">
        <td className="c-prod px-3 h-[60px] border-b border-line">
          <b data-editable="home-rates-r11-name" className="block font-medium text-ink">
            Instant share account
          </b>
          <small data-editable="home-rates-r11-sub" className="block text-faint text-[0.875rem]">
            Dividend paid for 2026
          </small>
        </td>
        <td className="c-kind px-3 h-[60px] border-b border-line">
          <span
            data-editable="home-rates-r11-kind"
            className="inline text-[0.8125rem] px-[10px] py-[3px] rounded-full border border-line-strong text-muted"
          >
            Savings
          </span>
        </td>
        <td data-editable="home-rates-r11-quay" className="c-ours px-3 h-[60px] border-b border-line text-right font-mono tabular-nums font-medium text-[1.125rem] leading-none text-ink">
          2.10%
        </td>
        <td data-editable="home-rates-r11-bank" className="c-avg px-3 h-[60px] border-b border-line text-right font-mono tabular-nums text-secondary">
          1.35%
        </td>
        <td className="c-fav px-3 h-[60px] border-b border-line text-right">
          <span data-editable="home-rates-r11-diff" className="font-mono tabular-nums text-accent">
            +0.75 pts, £38
          </span>
          <span
            className="bar-in block h-[3px] rounded-[2px] bg-accent mt-[6px] mb-0 mr-0 ml-auto opacity-75"
            style={{ width: '3px' }}
          />
        </td>
      </tr>
    ),
  }

  const nameSort = getSortState('name')
  const kindSort = getSortState('kind')
  const qSort = getSortState('q')
  const bSort = getSortState('b')
  const diffSort = getSortState('diff')

  return (
    <section
      id="rates"
      aria-labelledby="rateT"
      data-page-id="home"
      data-section-id="home-rates"
      className="relative py-[88px] min-[761px]:py-[128px] bg-bg"
    >
      <Container>
        <p
          data-editable="home-rates-kicker"
          className="rv font-mono text-[0.875rem] text-accent mt-0 mb-[18px]"
        >
          Rate sheet, 7 December 2026
        </p>
        <h2
          id="rateT"
          data-editable="home-rates-title"
          className="rv font-display font-extrabold text-[clamp(3rem,6.6vw,6.2rem)] leading-none uppercase tracking-[0.005em] max-w-[20ch] text-ink m-0"
        >
          THE WHOLE RATE SHEET, AGAINST THE AVERAGE BANK.
        </h2>

        {/* Filter Toolbar */}
        <div className="rv flex flex-wrap gap-2 items-center mt-12 mb-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by kind">
            <button
              type="button"
              aria-pressed={filter === 'All'}
              onClick={() => setFilter('All')}
              className={`inline-flex items-center gap-2 min-h-[38px] px-[14px] rounded-full border text-[0.9375rem] transition-[border-color,color,background-color] duration-200 ease-[var(--ease-out)] cursor-pointer ${
                filter === 'All'
                  ? 'border-accent text-ink bg-accent-soft'
                  : 'border-line-strong bg-transparent text-muted hover:border-accent-border hover:text-ink'
              }`}
            >
              <span data-editable="home-rates-filter-all">All</span>
              <small className="font-mono text-[0.8125rem] text-faint">11</small>
            </button>
            <button
              type="button"
              aria-pressed={filter === 'Savings'}
              onClick={() => setFilter('Savings')}
              className={`inline-flex items-center gap-2 min-h-[38px] px-[14px] rounded-full border text-[0.9375rem] transition-[border-color,color,background-color] duration-200 ease-[var(--ease-out)] cursor-pointer ${
                filter === 'Savings'
                  ? 'border-accent text-ink bg-accent-soft'
                  : 'border-line-strong bg-transparent text-muted hover:border-accent-border hover:text-ink'
              }`}
            >
              <span data-editable="home-rates-filter-savings">Savings</span>
              <small className="font-mono text-[0.8125rem] text-faint">4</small>
            </button>
            <button
              type="button"
              aria-pressed={filter === 'Loans'}
              onClick={() => setFilter('Loans')}
              className={`inline-flex items-center gap-2 min-h-[38px] px-[14px] rounded-full border text-[0.9375rem] transition-[border-color,color,background-color] duration-200 ease-[var(--ease-out)] cursor-pointer ${
                filter === 'Loans'
                  ? 'border-accent text-ink bg-accent-soft'
                  : 'border-line-strong bg-transparent text-muted hover:border-accent-border hover:text-ink'
              }`}
            >
              <span data-editable="home-rates-filter-loans">Loans</span>
              <small className="font-mono text-[0.8125rem] text-faint">5</small>
            </button>
            <button
              type="button"
              aria-pressed={filter === 'Cards'}
              onClick={() => setFilter('Cards')}
              className={`inline-flex items-center gap-2 min-h-[38px] px-[14px] rounded-full border text-[0.9375rem] transition-[border-color,color,background-color] duration-200 ease-[var(--ease-out)] cursor-pointer ${
                filter === 'Cards'
                  ? 'border-accent text-ink bg-accent-soft'
                  : 'border-line-strong bg-transparent text-muted hover:border-accent-border hover:text-ink'
              }`}
            >
              <span data-editable="home-rates-filter-cards">Cards</span>
              <small className="font-mono text-[0.8125rem] text-faint">2</small>
            </button>
          </div>

          <span
            data-editable="home-rates-sort-hint"
            className="ml-auto text-[0.875rem] text-faint max-[760px]:hidden"
          >
            Click a column to sort. Shift click adds a second sort.
          </span>
        </div>

        {/* Sortable Rate Table */}
        <div className="rv">
          <table className="rtable w-full border-separate border-spacing-0 text-[1rem]">
            <caption className="sr-only">
              Quayshare rates against the average bank. Column headers sort.
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  aria-sort={nameSort?.ariaSort}
                  className="sticky top-[var(--bar-height)] z-[1] bg-bg font-medium text-[0.875rem] text-faint text-left px-3 h-[46px] border-b border-line-strong"
                >
                  <button
                    type="button"
                    onClick={(e) => toggleSort('name', e.shiftKey)}
                    className={`inline-flex items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 -mx-2 rounded-[6px] cursor-pointer font-medium hover:text-ink hover:bg-[var(--color-hover-strong)] ${
                      nameSort?.isPrimary ? 'text-ink' : 'text-inherit'
                    }`}
                  >
                    <span data-editable="home-rates-col-product">Product</span>
                    <SortChevron isPrimary={nameSort?.isPrimary} direction={nameSort?.shortDir} />
                    {nameSort?.prio && (
                      <span className="inline-grid place-items-center min-w-[18px] h-[18px] rounded-[9px] bg-accent-soft text-accent font-mono text-[0.8125rem] leading-none font-medium">
                        {nameSort.prio}
                      </span>
                    )}
                  </button>
                </th>

                <th
                  scope="col"
                  aria-sort={kindSort?.ariaSort}
                  className="sticky top-[var(--bar-height)] z-[1] bg-bg font-medium text-[0.875rem] text-faint text-left px-3 h-[46px] border-b border-line-strong"
                >
                  <button
                    type="button"
                    onClick={(e) => toggleSort('kind', e.shiftKey)}
                    className={`inline-flex items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 -mx-2 rounded-[6px] cursor-pointer font-medium hover:text-ink hover:bg-[var(--color-hover-strong)] ${
                      kindSort?.isPrimary ? 'text-ink' : 'text-inherit'
                    }`}
                  >
                    <span data-editable="home-rates-col-kind">Kind</span>
                    <SortChevron isPrimary={kindSort?.isPrimary} direction={kindSort?.shortDir} />
                    {kindSort?.prio && (
                      <span className="inline-grid place-items-center min-w-[18px] h-[18px] rounded-[9px] bg-accent-soft text-accent font-mono text-[0.8125rem] leading-none font-medium">
                        {kindSort.prio}
                      </span>
                    )}
                  </button>
                </th>

                <th
                  scope="col"
                  aria-sort={qSort?.ariaSort}
                  className="sticky top-[var(--bar-height)] z-[1] bg-bg font-medium text-[0.875rem] text-faint text-right px-3 h-[46px] border-b border-line-strong"
                >
                  <button
                    type="button"
                    onClick={(e) => toggleSort('q', e.shiftKey)}
                    className={`inline-flex items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 -mx-2 rounded-[6px] cursor-pointer font-medium hover:text-ink hover:bg-[var(--color-hover-strong)] ${
                      qSort?.isPrimary ? 'text-ink' : 'text-inherit'
                    }`}
                  >
                    <span data-editable="home-rates-col-quay">Quayshare</span>
                    <SortChevron isPrimary={qSort?.isPrimary} direction={qSort?.shortDir} />
                    {qSort?.prio && (
                      <span className="inline-grid place-items-center min-w-[18px] h-[18px] rounded-[9px] bg-accent-soft text-accent font-mono text-[0.8125rem] leading-none font-medium">
                        {qSort.prio}
                      </span>
                    )}
                  </button>
                </th>

                <th
                  scope="col"
                  aria-sort={bSort?.ariaSort}
                  className="sticky top-[var(--bar-height)] z-[1] bg-bg font-medium text-[0.875rem] text-faint text-right px-3 h-[46px] border-b border-line-strong"
                >
                  <button
                    type="button"
                    onClick={(e) => toggleSort('b', e.shiftKey)}
                    className={`inline-flex items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 -mx-2 rounded-[6px] cursor-pointer font-medium hover:text-ink hover:bg-[var(--color-hover-strong)] ${
                      bSort?.isPrimary ? 'text-ink' : 'text-inherit'
                    }`}
                  >
                    <span data-editable="home-rates-col-bank">Average bank</span>
                    <SortChevron isPrimary={bSort?.isPrimary} direction={bSort?.shortDir} />
                    {bSort?.prio && (
                      <span className="inline-grid place-items-center min-w-[18px] h-[18px] rounded-[9px] bg-accent-soft text-accent font-mono text-[0.8125rem] leading-none font-medium">
                        {bSort.prio}
                      </span>
                    )}
                  </button>
                </th>

                <th
                  scope="col"
                  aria-sort={diffSort?.ariaSort}
                  className="sticky top-[var(--bar-height)] z-[1] bg-bg font-medium text-[0.875rem] text-faint text-right px-3 h-[46px] border-b border-line-strong"
                >
                  <button
                    type="button"
                    onClick={(e) => toggleSort('diff', e.shiftKey)}
                    className={`inline-flex items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 -mx-2 rounded-[6px] cursor-pointer font-medium hover:text-ink hover:bg-[var(--color-hover-strong)] ${
                      diffSort?.isPrimary ? 'text-ink' : 'text-inherit'
                    }`}
                  >
                    <span data-editable="home-rates-col-favour">In your favour</span>
                    <SortChevron isPrimary={diffSort?.isPrimary} direction={diffSort?.shortDir} />
                    {diffSort?.prio && (
                      <span className="inline-grid place-items-center min-w-[18px] h-[18px] rounded-[9px] bg-accent-soft text-accent font-mono text-[0.8125rem] leading-none font-medium">
                        {diffSort.prio}
                      </span>
                    )}
                  </button>
                </th>
              </tr>
            </thead>

            <tbody>{visibleIds.map((id) => rowsById[id])}</tbody>
          </table>

          <p
            data-editable="home-rates-note"
            className="mt-4 mb-0 text-[0.875rem] text-faint leading-[1.6] max-w-[80ch]"
          >
            Savings rates are the dividend paid for the year to 30 September 2026 and are declared
            by members each year, not promised. Loan and card rates are APR, fixed for the term.
            &quot;In your favour&quot; is the gap in percentage points; the pound figure is
            roughly what that gap is worth on £5,000 over one year.
          </p>
        </div>
      </Container>
    </section>
  )
}
