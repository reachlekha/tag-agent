interface AppShellProps {
  children: React.ReactNode
  sidebar: React.ReactNode
  onReset?: () => void
}

export default function AppShell({ children, sidebar, onReset }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-800/50 bg-slate-900 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 shadow-sm">
              <svg
                className="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight">Tag Agent</h1>
                <span className="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-300">
                  Enterprise
                </span>
              </div>
              <p className="text-xs text-slate-400">Knowledge Base Tagging Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="text-xs font-medium text-slate-400 transition-colors hover:text-white"
              >
                Start Over
              </button>
            )}
            <div className="hidden items-center gap-4 sm:flex">
              <span className="text-xs text-slate-400">PIFO · Internal Tools</span>
              <div className="h-4 w-px bg-slate-700" />
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                System Online
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-0 lg:gap-8">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-8 lg:block">
          {sidebar}
        </aside>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>© 2026 Tag Agent · Human-in-the-loop AI tagging</span>
          <span className="hidden sm:inline">Version 1.0.0 · MVP</span>
        </div>
      </footer>
    </div>
  )
}
