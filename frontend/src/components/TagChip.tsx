import { useEffect, useRef, useState } from 'react'
import { validateTag } from '../utils/tags'

interface TagChipProps {
  tag: string
  onUpdate: (value: string) => void
  onDelete: () => void
  readOnly?: boolean
}

export default function TagChip({ tag, onUpdate, onDelete, readOnly = false }: TagChipProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(tag)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDraft(tag)
  }, [tag])

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const save = () => {
    const validationError = validateTag(draft)
    if (validationError) {
      setError(validationError)
      return
    }
    onUpdate(draft)
    setEditing(false)
    setError(null)
  }

  const cancel = () => {
    setDraft(tag)
    setEditing(false)
    setError(null)
  }

  if (readOnly) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200">
        {tag}
      </span>
    )
  }

  if (editing) {
    return (
      <span className="inline-flex flex-col gap-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300 bg-white px-2.5 py-1 shadow-sm">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value.toLowerCase())}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save()
              if (e.key === 'Escape') cancel()
            }}
            className="w-36 bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={save} className="text-xs font-medium text-blue-600 hover:text-blue-800">
            Save
          </button>
          <button type="button" onClick={cancel} className="text-xs text-slate-500 hover:text-slate-700">
            Cancel
          </button>
        </span>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-800 ring-1 ring-blue-100">
      {tag}
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={`Edit ${tag}`}
        className="ml-0.5 rounded p-0.5 text-blue-600 hover:bg-blue-100 hover:text-blue-800"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
        </svg>
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${tag}`}
        className="rounded p-0.5 text-blue-600 hover:bg-red-50 hover:text-red-600"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </span>
  )
}
