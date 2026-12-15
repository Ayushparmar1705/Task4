import { useState } from 'react'
import Container from '../ui/Container.jsx'

export default function Footer() {
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <footer
      data-section-id="shared-footer"
      className="bg-letterbox pt-[72px] pb-10 text-[0.9375rem] text-muted"
    >
      <Container>
        <div className="grid grid-cols-2 min-[901px]:grid-cols-[1.4fr_repeat(3,1fr)] gap-10">
          <div className="col-span-2 min-[901px]:col-span-1">
            <a
              href="#main"
              className="flex items-center gap-2.5 font-display font-extrabold text-[1.625rem] leading-[1.6] tracking-[0.02em] uppercase text-muted hover:text-accent transition-colors duration-200 no-underline"
              aria-label="Back to top"
            >
              {!logoFailed && (
                <img
                  data-editable="shared-footer-logo"
                  src="/images/quayshare-logo.svg"
                  alt="Dockshare Credit Union logo"
                  className="w-[22px] h-[28px] object-contain shrink-0 block"
                  onError={() => setLogoFailed(true)}
                />
              )}
              <span data-editable="shared-footer-brand-name">
                Dockshare
              </span>
            </a>

            <address className="not-italic grid gap-1 mt-3.5 text-muted">
              <span data-editable="shared-footer-address-primary">
                14 Ropery Steps, Quay Street, Brinmouth
              </span>
              <span data-editable="shared-footer-address-secondary">
                3 Mill Lane, Brinmouth
              </span>
              <span className="font-mono tabular-nums">
                <span data-editable="shared-footer-phone-members-label">Members&apos; line</span>{' '}
                <a
                  href="tel:05550142290"
                  data-editable="shared-footer-phone-members-number"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  0555 014 2290
                </a>
              </span>
              <span data-editable="shared-footer-hours">
                08:30 to 18:00 weekdays, 09:00 to 13:00 Saturdays
              </span>
              <span className="font-mono tabular-nums">
                <span data-editable="shared-footer-phone-lost-label">Lost card, 24 hours:</span>{' '}
                <span
                  data-editable="shared-footer-phone-lost-number"
                  className="text-muted"
                >
                  0555 014 2299
                </span>
              </span>
            </address>
          </div>

          <div>
            <h4
              data-editable="shared-footer-col-accounts-title"
              className="m-0 mb-3.5 font-body font-medium text-[0.875rem] leading-[1.3] text-ink"
            >
              Accounts
            </h4>
            <ul className="grid gap-2 list-none p-0 m-0">
              <li>
                <a
                  href="#accounts"
                  data-editable="shared-footer-link-share-account"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Share account
                </a>
              </li>
              <li>
                <a
                  href="#accounts"
                  data-editable="shared-footer-link-everyday-account"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Everyday account
                </a>
              </li>
              <li>
                <a
                  href="#rates"
                  data-editable="shared-footer-link-junior-saver"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Junior saver
                </a>
              </li>
              <li>
                <a
                  href="#rates"
                  data-editable="shared-footer-link-christmas-club"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Christmas club
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4
              data-editable="shared-footer-col-loans-title"
              className="m-0 mb-3.5 font-body font-medium text-[0.875rem] leading-[1.3] text-ink"
            >
              Loans
            </h4>
            <ul className="grid gap-2 list-none p-0 m-0">
              <li>
                <a
                  href="#calculator"
                  data-editable="shared-footer-link-personal-loan"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Personal loan
                </a>
              </li>
              <li>
                <a
                  href="#calculator"
                  data-editable="shared-footer-link-boat-loan"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Boat and workshop loan
                </a>
              </li>
              <li>
                <a
                  href="#calculator"
                  data-editable="shared-footer-link-car-loan"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Car loan
                </a>
              </li>
              <li>
                <a
                  href="#rates"
                  data-editable="shared-footer-link-credit-card"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Members&apos; credit card
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4
              data-editable="shared-footer-col-union-title"
              className="m-0 mb-3.5 font-body font-medium text-[0.875rem] leading-[1.3] text-ink"
            >
              The union
            </h4>
            <ul className="grid gap-2 list-none p-0 m-0">
              <li>
                <a
                  href="#year"
                  data-editable="shared-footer-link-year"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  A year at Brinmouth
                </a>
              </li>
              <li>
                <a
                  href="#shareout"
                  data-editable="shared-footer-link-shareout"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  The 2026 share-out
                </a>
              </li>
              <li>
                <a
                  href="#members"
                  data-editable="shared-footer-link-members"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Members and staff
                </a>
              </li>
              <li>
                <a
                  href="#join"
                  data-editable="shared-footer-link-join"
                  className="text-muted hover:text-accent transition-colors duration-200 no-underline"
                >
                  Become a member
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-line grid gap-2.5 text-[0.875rem] text-faint max-w-[110ch]">
          <p data-editable="shared-footer-legal-registration" className="m-0">
            Dockshare Credit Union Limited is a member-owned society registered in the Register of
            Mutual Societies, number 0418 CU, at 14 Ropery Steps, Quay Street, Brinmouth. Authorised
            and supervised by the Coastal Mutuals Commission, reference CMC 22917.
          </p>
          <p data-editable="shared-footer-legal-protection" className="m-0">
            Members&apos; savings are protected up to £85,000 per member by the Mutual Deposit
            Guarantee Fund. Dividends and loan interest rebates are declared by members at the AGM
            and are never guaranteed.
          </p>
          <p data-editable="shared-footer-legal-representative" className="m-0">
            Loans are subject to status and to the common bond. Representative example: £8,400 over
            48 months at 6.9% APR fixed, 48 monthly payments of £200.76, total repayable £9,636.43.
          </p>
          <p data-editable="shared-footer-legal-copyright" className="m-0">
            Brinmouth, its people and this credit union are invented for this demo. © 2026 Dockshare
            Credit Union Limited.
          </p>
        </div>
      </Container>
    </footer>
  )
}
