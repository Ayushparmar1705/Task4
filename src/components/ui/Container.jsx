export default function Container({ className = '', children }) {
  return (
    <div
      className={`mx-auto w-full max-w-[1320px] px-[var(--gutter)] ${className}`.trim()}
    >
      {children}
    </div>
  )
}
