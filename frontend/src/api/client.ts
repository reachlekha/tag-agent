export interface SubmitArticleResponse {
  article: string
}

export interface GenerateTagsResponse {
  tags: string[]
  model: string
  warnings: string[]
}

export interface FinalizeResponse {
  updated_article: string
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const detail = body.detail ?? response.statusText
    throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail))
  }
  return response.json()
}

export async function submitArticle(article: string): Promise<SubmitArticleResponse> {
  const response = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ article }),
  })
  return handleResponse<SubmitArticleResponse>(response)
}

export async function generateTags(article: string): Promise<GenerateTagsResponse> {
  const response = await fetch('/api/generate-tags', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ article }),
  })
  return handleResponse<GenerateTagsResponse>(response)
}

export async function finalizeArticle(
  article: string,
  tags: string[],
): Promise<FinalizeResponse> {
  const response = await fetch('/api/finalize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ article, tags }),
  })
  return handleResponse<FinalizeResponse>(response)
}
