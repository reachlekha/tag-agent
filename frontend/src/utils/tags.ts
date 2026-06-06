const MAX_WORDS = 3

export function normalizeTag(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function validateTag(tag: string): string | null {
  if (!tag) return 'Tag cannot be empty'
  const wordCount = tag.split('-').length
  if (wordCount > MAX_WORDS) return `Tag must be ${MAX_WORDS} words or fewer`
  return null
}

export function dedupeTags(tags: string[]): string[] {
  const seen = new Set<string>()
  return tags.filter((tag) => {
    if (seen.has(tag)) return false
    seen.add(tag)
    return true
  })
}
