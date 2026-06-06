interface AlertBannerProps {
  variant: 'error' | 'success'
  title: string
  message?: string
  children?: React.ReactNode
}

export default function AlertBanner({ variant, title, message, children }: AlertBannerProps) {
  const styles =
    variant === 'error'
      ? {
          container: 'border-red-200 bg-red-50',
          icon: 'bg-red-100 text-red-600',
          title: 'text-red-900',
          message: 'text-red-700',
        }
      : {
          container: 'border-emerald-200 bg-emerald-50',
          icon: 'bg-emerald-100 text-emerald-600',
          title: 'text-emerald-900',
          message: 'text-emerald-700',
        }

  return (
    <div
      className={`flex gap-4 rounded-xl border p-4 shadow-sm ${styles.container}`}
      role="alert"
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${styles.icon}`}
      >
        {variant === 'error' ? (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${styles.title}`}>{title}</p>
        {message && <p className={`mt-0.5 text-sm ${styles.message}`}>{message}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  )
}
