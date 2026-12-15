import { useEffect, useRef, useState } from 'react'
import Button from './Button.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function MembershipDialog({ open, onClose }) {
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)
  const nameRef = useRef(null)
  const mailRef = useRef(null)
  const rulesRef = useRef(null)
  const doneBtnRef = useRef(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [linkToTown, setLinkToTown] = useState('I live within 12 miles')
  const [deposit, setDeposit] = useState('£100')
  const [rulesAccepted, setRulesAccepted] = useState(false)
  const [touched, setTouched] = useState({ name: false, email: false, rules: false })
  const [submission, setSubmission] = useState(null)

  const nameInvalid = fullName.trim().length < 2
  const emailInvalid = !EMAIL_RE.test(email.trim())
  const rulesInvalid = !rulesAccepted

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (open && !dlg.open) {
      triggerRef.current = document.activeElement
      dlg.showModal()
      requestAnimationFrame(() => {
        nameRef.current?.focus()
      })
    } else if (!open && dlg.open) {
      dlg.close()
    }
  }, [open])

  const handleClose = () => {
    setFullName('')
    setEmail('')
    setLinkToTown('I live within 12 miles')
    setDeposit('£100')
    setRulesAccepted(false)
    setSubmission(null)
    setTouched({ name: false, email: false, rules: false })
    onClose()
    requestAnimationFrame(() => {
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        triggerRef.current.focus()
      }
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setTouched({ name: true, email: true, rules: true })
    if (nameInvalid || emailInvalid || rulesInvalid) {
      if (nameInvalid) {
        nameRef.current?.focus()
      } else if (emailInvalid) {
        mailRef.current?.focus()
      } else {
        rulesRef.current?.focus()
      }
      return
    }

    const rand = Math.floor(1000 + Math.random() * 9000)
    const first = fullName.trim().split(/\s+/)[0] || 'neighbour'
    setSubmission({
      ref: `QS 11205 ${rand}`,
      firstName: first,
      deposit,
    })
    requestAnimationFrame(() => {
      doneBtnRef.current?.focus()
    })
  }

  return (
    <dialog
      ref={dialogRef}
      id="dlg"
      data-section-id="shared-membership-dialog"
      aria-labelledby="dlgT"
      onCancel={(e) => {
        e.preventDefault()
        handleClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          handleClose()
        }
      }}
      className="membership-dialog m-auto w-[min(560px,calc(100%-32px))] max-h-[calc(100svh-32px)] rounded-[20px] border border-line-strong bg-surface text-ink p-0"
    >
      <div className="p-7">
        <div className="flex items-start justify-between gap-4 mb-[18px]">
          <h2
            id="dlgT"
            data-editable="shared-dialog-title"
            className="font-display font-extrabold text-[2.6rem] uppercase leading-none tracking-[0.005em] [text-wrap:balance] text-ink m-0"
          >
            Become a member
          </h2>
          <button
            id="dlgX"
            type="button"
            aria-label="Close"
            onClick={handleClose}
            className="shrink-0 w-10 h-10 rounded-full border border-line-strong bg-transparent text-ink grid place-items-center cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="m2 2 10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
        </div>

        <form id="joinForm" noValidate onSubmit={handleSubmit} className="grid gap-4">
          <label
            htmlFor="fName"
            className="grid gap-[6px] text-[0.9375rem] leading-[1.6] text-muted"
          >
            <span data-editable="shared-dialog-name-label">Full name</span>
            <input
              ref={nameRef}
              id="fName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => {
                if (!open || !dialogRef.current?.open) return
                setTouched((prev) => ({ ...prev, name: true }))
              }}
              aria-invalid={touched.name && nameInvalid ? 'true' : undefined}
              aria-describedby="eName"
              className="w-full min-h-[46px] rounded-[10px] border border-line-strong bg-bg px-[14px] text-ink text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[1px]"
            />
            <span
              id="eName"
              role="alert"
              className="min-h-[1.2em] text-[0.875rem] leading-[1.6] text-warning"
            >
              <span
                data-editable="shared-dialog-name-error"
                className={touched.name && nameInvalid ? 'inline' : 'hidden'}
              >
                Please give your full name, as on your ID.
              </span>
            </span>
          </label>

          <label
            htmlFor="fMail"
            className="grid gap-[6px] text-[0.9375rem] leading-[1.6] text-muted"
          >
            <span data-editable="shared-dialog-email-label">Email</span>
            <input
              ref={mailRef}
              id="fMail"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => {
                if (!open || !dialogRef.current?.open) return
                setTouched((prev) => ({ ...prev, email: true }))
              }}
              aria-invalid={touched.email && emailInvalid ? 'true' : undefined}
              aria-describedby="eMail"
              className="w-full min-h-[46px] rounded-[10px] border border-line-strong bg-bg px-[14px] text-ink text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[1px]"
            />
            <span
              id="eMail"
              role="alert"
              className="min-h-[1.2em] text-[0.875rem] leading-[1.6] text-warning"
            >
              <span
                data-editable="shared-dialog-email-error"
                className={touched.email && emailInvalid ? 'inline' : 'hidden'}
              >
                That email does not look complete.
              </span>
            </span>
          </label>

          <label
            htmlFor="fLink"
            className="grid gap-[6px] text-[0.9375rem] leading-[1.6] text-muted"
          >
            <span data-editable="shared-dialog-link-label">Your link to Brinmouth</span>
            <select
              id="fLink"
              name="link"
              value={linkToTown}
              onChange={(e) => setLinkToTown(e.target.value)}
              className="w-full min-h-[46px] rounded-[10px] border border-line-strong bg-bg px-[14px] text-ink text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[1px]"
            >
              <option value="I live within 12 miles" data-editable="shared-dialog-link-opt-live">
                I live within 12 miles
              </option>
              <option value="I work within 12 miles" data-editable="shared-dialog-link-opt-work">
                I work within 12 miles
              </option>
              <option value="I study within 12 miles" data-editable="shared-dialog-link-opt-study">
                I study within 12 miles
              </option>
              <option
                value="A family member already belongs"
                data-editable="shared-dialog-link-opt-family"
              >
                A family member already belongs
              </option>
            </select>
          </label>

          <label
            htmlFor="fDep"
            className="grid gap-[6px] text-[0.9375rem] leading-[1.6] text-muted"
          >
            <span data-editable="shared-dialog-deposit-label">First deposit</span>
            <select
              id="fDep"
              name="deposit"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              className="w-full min-h-[46px] rounded-[10px] border border-line-strong bg-bg px-[14px] text-ink text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[1px]"
            >
              <option value="£5" data-editable="shared-dialog-deposit-opt-5">
                £5
              </option>
              <option value="£25" data-editable="shared-dialog-deposit-opt-25">
                £25
              </option>
              <option value="£100" data-editable="shared-dialog-deposit-opt-100">
                £100
              </option>
              <option value="£500" data-editable="shared-dialog-deposit-opt-500">
                £500
              </option>
            </select>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer text-[0.9375rem] leading-[1.6] text-muted">
            <input
              ref={rulesRef}
              id="fRules"
              name="rules"
              type="checkbox"
              checked={rulesAccepted}
              onChange={(e) => {
                setRulesAccepted(e.target.checked)
                setTouched((prev) => ({ ...prev, rules: true }))
              }}
              aria-invalid={touched.rules && rulesInvalid ? 'true' : undefined}
              aria-describedby="eRules"
              className="mt-[3px] w-[18px] h-[18px] accent-[var(--color-accent)] shrink-0"
            />
            <span data-editable="shared-dialog-rules-label">
              I have read the member rules and I understand my £1 share gives me one vote.
            </span>
          </label>
          <span
            id="eRules"
            role="alert"
            className="min-h-[1.2em] text-[0.875rem] leading-[1.6] text-warning"
          >
            <span
              data-editable="shared-dialog-rules-error"
              className={touched.rules && rulesInvalid ? 'inline' : 'hidden'}
            >
              Please confirm you have read the member rules.
            </span>
          </span>

          <Button type="submit" variant="lamp" className="w-full">
            <span data-editable="shared-dialog-submit-label">Open my membership</span>
          </Button>
          <p
            data-editable="shared-dialog-disclaimer"
            className="text-[0.875rem] leading-[1.6] text-faint m-0 text-left"
          >
            This preview confirms on this page only. Nothing is sent.
          </p>
        </form>

        <div id="joinDone" className="grid gap-3.5">
          <p
            data-editable="shared-dialog-done-kicker"
            className="font-mono text-[0.875rem] leading-[1.6] text-muted m-0"
          >
            Provisional membership
          </p>
          <p
            id="joinRef"
            className="font-mono text-[1.6rem] font-medium leading-[1.2] text-accent m-0"
          >
            <span className={submission ? 'inline' : 'hidden'}>
              {submission?.ref ?? 'QS 11205 4812'}
            </span>
          </p>
          <p id="joinMsg" className="text-[1.0625rem] leading-[1.6] text-muted m-0">
            <span className={submission ? 'inline' : 'hidden'}>
              <span data-editable="shared-dialog-done-prefix">Welcome,</span>{' '}
              <span>{submission?.firstName ?? 'neighbour'}</span>.{' '}
              <span data-editable="shared-dialog-done-body">
                Bring photo ID and this reference to Quay Street or Mill Lane, or finish in the
                app, with your £1 share and a first deposit of
              </span>{' '}
              <span>{submission?.deposit ?? deposit}</span>.{' '}
              <span data-editable="shared-dialog-done-suffix">
                Nothing has been sent from this page.
              </span>
            </span>
          </p>
          <Button ref={doneBtnRef} id="dlgDone" onClick={handleClose} className="w-full">
            <span data-editable="shared-dialog-done-close">Close</span>
          </Button>
        </div>
      </div>
    </dialog>
  )
}
