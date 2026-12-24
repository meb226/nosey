import 'server-only'
import type Anthropic from '@anthropic-ai/sdk'
import type { z } from 'zod'

/** Claude's own web search. Billed per search, so every caller sets a cap. */
export const webSearch = (max_uses: number): Anthropic.WebSearchTool20260318 => ({
  type: 'web_search_20260318',
  name: 'web_search',
  max_uses,
  allowed_callers: ['direct'],
})

/**
 * The structured answer to a call that could search. It is the last text
 * block, which is why these calls use create(): parse() reads the first.
 */
export function readAnswer<T>(response: Anthropic.Message, schema: z.ZodType<T>): T | null {
  if (response.stop_reason !== 'end_turn') return null
  const last = response.content.findLast((b) => b.type === 'text')
  if (!last) return null
  try {
    return schema.parse(JSON.parse(last.text))
  } catch {
    return null
  }
}

/** Every page the search really returned. Only these are ever linked to. */
export function pagesFound(response: Anthropic.Message): Set<string> {
  return new Set(
    response.content
      .flatMap((b) =>
        b.type === 'web_search_tool_result' && Array.isArray(b.content) ? b.content : [],
      )
      .map((r) => r.url)
      .filter((u) => /^https?:\/\//.test(u) && URL.canParse(u)),
  )
}
