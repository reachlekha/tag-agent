import { useState } from 'react'
import { dedupeTags, normalizeTag, validateTag } from '../utils/tags'
import TagChip from './TagChip'

interface TagReviewProps {
  tags: string[]
  onChange: (tags: string[]) => void
  onApprove: () => void
  approving: boolean
  approved: boolean
}

export default function TagReview({
  tags,
  onChange,
  onApprove,
  approving,
  approved,
}: TagReviewProps) {
  const [newTag, setNewTag] = useState('')
  const [addError, setAddError] = useState<string | null>(null)

  const updateTag = (index: number, value: string) => {
    const normalized = normalizeTag(value)
    const next = [...tags]
    next[index] = normalized
    onChange(dedupeTags(next))
  }

  const deleteTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index))
  }

  const addTag = () => {
    const normalized = normalizeTag(newTag)
    const validationError = validateTag(normalized)
    if (validationError) {
      setAddError(validationError)
      return
    }
    if (tags.includes(normalized)) {
      setAddError('Tag already exists')
      return
    }
    onChange([...tags, normalized])
    setNewTag('')
    setAddError(null)
  }

  const tagCountWarning =
    tags.length === 0
      ? 'Add at least one tag before approving.'
      : tags.length > 15
        ? 'Maximum 15 tags allowed.'
        : null

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4">
        <h2 className="text-base font-semibold text-slate-900">Review Tags</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Edit, delete, or add tags. Each tag should be lowercase and up to 3 words.
        </p>
      </div>

      <div className="space-y-5 p-6">
        {tags.length === 0 ? (
          <p className="text-sm text-slate-500">
            No tags were generated. Add tags manually below.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <TagChip
                key={`${tag}-${index}`}
                tag={tag}
                onUpdate={(value) => updateTag(index, value)}
                onDelete={() => deleteTag(index)}
                readOnly={approved}
              />
            ))}
          </div>
        )}

        {!approved && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex flex-1 flex-col gap-1">
              <input
                type="text"
                value={newTag}
                onChange={(e) => {
                  setNewTag(e.target.value)
                  setAddError(null)
                }}
                onKeyDown={(e) => e.key === 'Enter' && addTag()}
                placeholder="Add new tag..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {addError && <span className="text-xs text-red-600">{addError}</span>}
            </div>
            <button
              type="button"
              onClick={addTag}
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              Add Tag
            </button>
          </div>
        )}

        {!approved && (
          <div className="space-y-3 border-t border-slate-100 pt-5">
            {tagCountWarning && (
              <p className="text-sm text-amber-600">{tagCountWarning}</p>
            )}
            <button
              type="button"
              onClick={onApprove}
              disabled={approving || tags.length === 0 || tags.length > 15}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {approving ? (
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
                  Approving...
                </>
              ) : (
                'Approve Tags'
              )}
            </button>
          </div>
        )}

        {approved && (
          <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            Tags approved and inserted into your article. Export below.
          </p>
        )}
      </div>
    </section>
  )
}
