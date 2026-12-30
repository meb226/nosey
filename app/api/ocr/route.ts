import { NextResponse } from 'next/server'
import { z } from 'zod'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { anthropic, MODEL } from '@/lib/anthropic'
import { currentUser } from '@/lib/auth'
import { openPhoto, ownBlobPath } from '@/lib/photos'
import { checkRate } from '@/lib/rateLimit'
import { recordSpend, spentOut, spentResponse } from '@/lib/spend'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * OCR proposes, the taster confirms. Every field here lands in an editable
 * input on /session/new — nothing commits without a human look.
 * Nullable throughout: a label that doesn't state ABV should come back null,
 * not with a plausible guess.
 */
const LabelSchema = z.object({
  producer: z.string().nullable(),
  wine: z.string().nullable(),
  grape: z.string().nullable(),
  region: z.string().nullable(),
  country: z.string().nullable(),
  vintage: z.number().int().nullable(),
  abv: z.number().nullable(),
  label_box: z
    .object({
      left: z.number().int(),
      top: z.number().int(),
      right: z.number().int(),
      bottom: z.number().int(),
    })
    .nullable(),
})

const SYSTEM = `You read wine labels and transcribe what is printed.

Return only what the label actually shows. If a field is not printed, return null for it — do not infer, complete, or guess from your own knowledge of the producer.

Two exceptions, because labels routinely omit them by regional convention:
- grape: if the appellation legally implies the variety (Chablis is Chardonnay, Sancerre is Sauvignon Blanc, Barolo is Nebbiolo), fill it in.
- country: infer from the region.

Transcribe the producer and cuvée as printed, without translating or expanding them.

label_box is where the front label sits in the photo, in absolute pixels from the top left corner. Take in the whole label, edge to edge, and leave out the rest of the bottle. Null if you cannot see a label.`

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })

  // Every OCR call is a vision request plus a blob write and nothing about it
  // is cached, so this is the endpoint a runaway loop would hurt.
  const rate = await checkRate(user.id, 'ocr')
  if (!rate.ok) {
    return NextResponse.json(
      { error: `that is ${rate.limit} labels in an hour — give it a minute` },
      { status: 429, headers: { 'retry-after': String(rate.retryAfter) } },
    )
  }

  const { imageUrl } = await req.json()
  const path = ownBlobPath(imageUrl, user.groupId)
  const photo = path ? await openPhoto(path) : null
  if (!photo) return NextResponse.json({ error: 'no such photo' }, { status: 404 })

  if (await spentOut()) return spentResponse()

  // Sent as bytes: the store is private, so Claude could not open a link to it.
  const data = Buffer.from(await new Response(photo.stream).arrayBuffer()).toString('base64')

  const response = await anthropic().messages.parse({
    model: MODEL,
    max_tokens: 8000,
    system: SYSTEM,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: photo.type, data } },
          { type: 'text', text: 'Transcribe this wine label.' },
        ],
      },
    ],
    output_config: { effort: 'medium', format: zodOutputFormat(LabelSchema) },
  })

  await recordSpend(response)

  // parsed_output is null when the model's output failed schema validation.
  // Surface that rather than shipping a half-filled form the taster trusts.
  if (response.stop_reason !== 'end_turn' || !response.parsed_output) {
    return NextResponse.json({ error: 'could not read label' }, { status: 422 })
  }

  return NextResponse.json(response.parsed_output)
}
