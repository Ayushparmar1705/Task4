import { useEffect } from 'react'

export default function WaitToast({ open, message, seq, onUndo, onDismiss }) {
  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => {
      onDismiss()
    }, 4200)
    return () => window.clearTimeout(timer)
  }, [open, seq, onDismiss])

  return (
    <div
      id="toast"
      data-section-id="shared-wait-toast"
      role="status"
      aria-live="polite"
      className={`fixed left-1/2 bottom-6 z-[90] flex items-center gap-[14px] py-3 pr-3 pl-[18px] rounded-[14px] bg-ink text-app-ink text-[1.0625rem] leading-[1.6] shadow-[0_20px_50px_-10px_var(--color-shadow)] max-w-[calc(100%-32px)] -translate-x-1/2 transition-transform duration-[400ms] ease-[var(--ease-out)] ${
        open ? 'translate-y-0 pointer-events-auto' : 'translate-y-[140%] pointer-events-none'
      }`}
    >
      <span id="toastTxt">{message}</span>
      <button
        id="toastUndo"
        type="button"
        onClick={onUndo}
        className="border-0 bg-app-ink text-ink rounded-full px-[14px] py-[6px] cursor-pointer font-medium"
      >
        <span data-editable="shared-wait-toast-undo">Undo</span>
      </button>
    </div>
  )
}
