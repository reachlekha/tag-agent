interface ArticleInputProps {
  article: string
  onChange: (value: string) => void
  onSubmit: () => void
  loading: boolean
  disabled?: boolean
}

export default function ArticleInput({
  article,
  onChange,
  onSubmit,
  loading,
  disabled = false,
}: ArticleInputProps) {
  const MIN_LENGTH = 50
  const charCount = article.trim().length
  const wordCount = article.trim() ? article.trim().split(/\s+/).length : 0
  const isValid = charCount >= MIN_LENGTH

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Article Content</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Paste your knowledge base article below. Markdown formatting is supported.
            </p>
          </div>
          <div className="hidden shrink-0 text-right text-xs sm:block">
            <p className={isValid ? 'text-slate-500' : 'text-amber-600'}>
              {charCount.toLocaleString()} characters{isValid ? '' : ` (min ${MIN_LENGTH})`}
            </p>
            <p>{wordCount.toLocaleString()} words</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <label htmlFor="article" className="sr-only">
          Paste Article
        </label>
        <textarea
          id="article"
          value={article}
          onChange={(e) => onChange(e.target.value)}
          disabled={loading || disabled}
          placeholder="Paste your knowledge base article here...

Example:
# Configuring SSO on OpenShift

This article describes how to configure single sign-on..."
          rows={16}
          className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-3 font-mono text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className={`text-xs sm:hidden ${isValid ? 'text-slate-500' : 'text-amber-600'}`}>
            {charCount.toLocaleString()} characters · {wordCount.toLocaleString()} words
            {isValid ? '' : ` · min ${MIN_LENGTH} characters`}
          </p>
          <p className="hidden text-xs text-slate-500 sm:block">
            Content is processed securely and sent to the tagging service.
          </p>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!isValid || loading || disabled}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
          >
            {loading ? (
              <>
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Processing...
              </>
            ) : (
              <>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                  />
                </svg>
                Generate Tags
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  )
}
