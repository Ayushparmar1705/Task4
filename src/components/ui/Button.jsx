export default function Button({
  as = 'button',
  variant = 'default',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center gap-2.5 rounded-full font-body transition-colors duration-200 cursor-pointer whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[3px]'
  const sizeClass =
    size === 'sm' ? 'min-h-[38px] px-[14px] text-[0.9375rem]' : 'min-h-[46px] px-5 text-[1rem]'
  const variantClass =
    variant === 'lamp'
      ? 'bg-accent text-on-accent font-semibold border border-accent hover:bg-accent-hover hover:border-accent-hover'
      : 'bg-transparent text-ink font-medium border border-line-strong hover:bg-accent-faint hover:border-accent-border'

  const combined = `${base} ${sizeClass} ${variantClass} ${className}`.trim()

  if (as === 'a') {
    return (
      <a className={combined} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <button type={rest.type || 'button'} className={combined} {...rest}>
      {children}
    </button>
  )
}
