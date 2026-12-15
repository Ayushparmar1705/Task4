import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button.jsx'

export default function Header({ solid, away, onOpenJoin }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)
  const menuBtnRef = useRef(null)

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const closeMenu = () => setMobileOpen(false)

  return (
    <header
      id="top"
      data-section-id="shared-header"
      className={`fixed inset-x-0 top-0 z-50 h-[var(--bar-height)] flex items-center gap-7 px-[var(--gutter)] border-b transition-[background-color,border-color,transform] duration-300 ease-[var(--ease-out)] ${
        solid
          ? 'bg-header backdrop-blur-[10px] border-line'
          : 'bg-transparent border-transparent'
      } ${away ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <a
        href="#main"
        className="inline-flex items-center gap-2.5 text-ink no-underline shrink-0"
        aria-label="Dockshare Credit Union home"
      >
        {!logoFailed && (
          <img
            data-editable="shared-header-logo"
            src="/images/quayshare-logo.svg"
            alt="Dockshare Credit Union logo"
            className="h-7 w-auto max-w-[140px] object-contain shrink-0"
            onError={() => setLogoFailed(true)}
          />
        )}
        <span
          data-editable="shared-header-brand-name"
          className="font-display font-extrabold text-[1.625rem] tracking-[0.02em] uppercase leading-[1.6] text-ink"
        >
          Dockshare
        </span>
      </a>

      <nav
        aria-label="Sections"
        className="hidden min-[901px]:flex items-center gap-6 ml-auto text-[0.9375rem] text-muted"
      >
        <a
          href="#year"
          data-editable="shared-header-nav-year"
          className="hover:text-ink transition-colors duration-200 no-underline"
        >
          The year
        </a>
        <a
          href="#accounts"
          data-editable="shared-header-nav-accounts"
          className="hover:text-ink transition-colors duration-200 no-underline"
        >
          Accounts
        </a>
        <a
          href="#calculator"
          data-editable="shared-header-nav-loans"
          className="hover:text-ink transition-colors duration-200 no-underline"
        >
          Loans
        </a>
        <a
          href="#rates"
          data-editable="shared-header-nav-rates"
          className="hover:text-ink transition-colors duration-200 no-underline"
        >
          Rates
        </a>
        <a
          href="#members"
          data-editable="shared-header-nav-members"
          className="hover:text-ink transition-colors duration-200 no-underline"
        >
          Members
        </a>
      </nav>

      <div className="ml-auto min-[901px]:ml-0 flex items-center gap-3">
        <Button
          variant="lamp"
          size="sm"
          onClick={onOpenJoin}
          aria-haspopup="dialog"
        >
          <span data-editable="shared-header-cta">Join for £1</span>
        </Button>

        <button
          ref={menuBtnRef}
          type="button"
          className="min-[901px]:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-line-strong text-ink hover:border-muted cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-section-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 18 14"
            className="w-4 h-3.5 stroke-current"
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            {mobileOpen ? (
              <>
                <path d="M2 1L16 13" />
                <path d="M16 1L2 13" />
              </>
            ) : (
              <>
                <path d="M1 2h16" />
                <path d="M1 7h16" />
                <path d="M1 12h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      <nav
        id="mobile-section-nav"
        aria-label="Mobile sections"
        className={`min-[901px]:hidden absolute top-full inset-x-0 bg-header backdrop-blur-[12px] border-b border-line px-[var(--gutter)] py-4 flex flex-col gap-3 text-[1rem] text-muted transition-all duration-200 ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none -translate-y-2'
        }`}
      >
        <a
          href="#year"
          data-editable="shared-header-mobile-nav-year"
          onClick={closeMenu}
          className="py-1 hover:text-ink no-underline"
        >
          The year
        </a>
        <a
          href="#accounts"
          data-editable="shared-header-mobile-nav-accounts"
          onClick={closeMenu}
          className="py-1 hover:text-ink no-underline"
        >
          Accounts
        </a>
        <a
          href="#calculator"
          data-editable="shared-header-mobile-nav-loans"
          onClick={closeMenu}
          className="py-1 hover:text-ink no-underline"
        >
          Loans
        </a>
        <a
          href="#rates"
          data-editable="shared-header-mobile-nav-rates"
          onClick={closeMenu}
          className="py-1 hover:text-ink no-underline"
        >
          Rates
        </a>
        <a
          href="#members"
          data-editable="shared-header-mobile-nav-members"
          onClick={closeMenu}
          className="py-1 hover:text-ink no-underline"
        >
          Members
        </a>
      </nav>
    </header>
  )
}
