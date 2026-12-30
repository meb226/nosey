import 'server-only'
import type Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { sql } from './db'

/** Dollars per million tokens, and per search, for MODEL in lib/anthropic.ts. Change them together. */
const PRICE = { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1, search: 0.01 }

const DEFAULT_LIMIT = 5

/** Dollars across everyone in any 24 hours. Zero turns Claude off. */
function limit(): number {
  const set = process.env.NOSEY_DAILY_DOLLARS?.trim().replace(/^\$/, '')
  const n = set ? Number(set) : NaN
  return Number.isFinite(n) && n >= 0 ? n : DEFAULT_LIMIT
}

/**
 * Asked before every call to Claude. The hourly limits are per person, so they
 * do nothing about how many people there are. Calls already running are not
 * counted yet, so a busy moment can go slightly over.
 */
export async function spentOut(): Promise<boolean> {
  const [row] = (await sql`
    select coalesce(sum(dollars), 0)::float8 as dollars
    from claude_spend where hour > now() - interval '24 hours'
  `) as { dollars: number }[]
  return Number(row.dollars) >= limit()
}

/** Never throws: they have already paid for the answer, so they should get it. */
export async function recordSpend({ usage: u }: Anthropic.Message): Promise<void> {
  const dollars =
    (u.input_tokens * PRICE.input +
      u.output_tokens * PRICE.output +
      (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
      (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead) /
      1_000_000 +
    (u.server_tool_use?.web_search_requests ?? 0) * PRICE.search
  try {
    await sql`
      insert into claude_spend (hour, dollars) values (date_trunc('hour', now()), ${dollars})
      on conflict (hour) do update set dollars = claude_spend.dollars + excluded.dollars
    `
  } catch (e) {
    console.error('could not record spend', dollars, e)
  }
}

export const spentResponse = () =>
  NextResponse.json({ error: 'used up for today', spent: true }, { status: 429 })
