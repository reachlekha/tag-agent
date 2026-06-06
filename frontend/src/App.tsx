import { useState } from 'react'
import { finalizeArticle, generateTags } from './api/client'
import AlertBanner from './components/AlertBanner'
import AppShell from './components/AppShell'
import ArticleInput from './components/ArticleInput'
import ExportPanel from './components/ExportPanel'
import TagReview from './components/TagReview'
import WorkflowSteps from './components/WorkflowSteps'

function getWorkflowStep(state: {
  loading: boolean
  hasGenerated: boolean
  approving: boolean
  updatedArticle: string | null
}): number {
  if (state.updatedArticle) return 6
  if (state.approving) return 4
  if (state.hasGenerated) return 3
  if (state.loading) return 2
  return 1
}

function App() {
  const [article, setArticle] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [hasGenerated, setHasGenerated] = useState(false)
  const [approving, setApproving] = useState(false)
  const [approved, setApproved] = useState(false)
  const [updatedArticle, setUpdatedArticle] = useState<string | null>(null)

  const workflowStep = getWorkflowStep({ loading, hasGenerated, approving, updatedArticle })

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setWarnings([])
    setTags([])
    setHasGenerated(false)
    setApproved(false)
    setUpdatedArticle(null)

    try {
      const result = await generateTags(article)
      setTags(result.tags)
      setWarnings(result.warnings)
      setHasGenerated(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate tags')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    setApproving(true)
    setError(null)

    try {
      const result = await finalizeArticle(article, tags)
      setUpdatedArticle(result.updated_article)
      setApproved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to finalize article')
    } finally {
      setApproving(false)
    }
  }

  const handleManualReview = () => {
    setError(null)
    setTags([])
    setWarnings(['AI generation skipped — add tags manually below.'])
    setHasGenerated(true)
    setApproved(false)
    setUpdatedArticle(null)
  }

  const canManualReview = Boolean(error) && article.trim().length >= 50 && !hasGenerated

  const handleReset = () => {
    setArticle('')
    setTags([])
    setWarnings([])
    setError(null)
    setHasGenerated(false)
    setApproving(false)
    setApproved(false)
    setUpdatedArticle(null)
  }

  const stepMeta: Record<number, { label: string; title: string; description: string }> = {
    1: {
      label: 'Step 1 of 6',
      title: 'Input Article',
      description:
        'Paste your article to auto-generate up to 4 distinctive tags locally — no external API required.',
    },
    2: {
      label: 'Step 2 of 6',
      title: 'Generate Tags',
      description: 'Analyzing article structure to produce distinctive tags.',
    },
    3: {
      label: 'Step 3 of 6',
      title: 'Review Tags',
      description: 'Edit, delete, or add tags before approving the final set.',
    },
    4: {
      label: 'Step 4 of 6',
      title: 'Approve Tags',
      description: 'Confirm your tag set to insert them into the article.',
    },
    5: {
      label: 'Step 5 of 6',
      title: 'Insert Tags',
      description: 'Tags are being inserted as YAML frontmatter in your article.',
    },
    6: {
      label: 'Step 6 of 6',
      title: 'Export Article',
      description: 'Copy or download your tagged markdown article.',
    },
  }

  const currentMeta = stepMeta[workflowStep]

  return (
    <AppShell
      sidebar={<WorkflowSteps currentStep={workflowStep} />}
      onReset={hasGenerated || updatedArticle ? handleReset : undefined}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="lg:hidden">
          <WorkflowSteps currentStep={workflowStep} />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            {currentMeta.label}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {currentMeta.title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{currentMeta.description}</p>
        </div>

        <ArticleInput
          article={article}
          onChange={setArticle}
          onSubmit={handleGenerate}
          loading={loading}
          disabled={approved}
        />

        {error && (
          <AlertBanner variant="error" title="Something went wrong" message={error}>
            {canManualReview && (
              <button
                type="button"
                onClick={handleManualReview}
                className="mt-3 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-50"
              >
                Continue with manual tags
              </button>
            )}
          </AlertBanner>
        )}

        {warnings.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">Tag generation notes</p>
            <ul className="mt-1 list-inside list-disc text-amber-800">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {hasGenerated && (
          <TagReview
            tags={tags}
            onChange={setTags}
            onApprove={handleApprove}
            approving={approving}
            approved={approved}
          />
        )}

        {updatedArticle && <ExportPanel updatedArticle={updatedArticle} />}
      </div>
    </AppShell>
  )
}

export default App
