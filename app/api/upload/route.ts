import { NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { currentUser } from '@/lib/auth'
import { blobPath, isPhotoType, photoUrl } from '@/lib/photos'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * The client resizes to roughly 250 KB before it gets here. This cap is for
 * the case where that failed and the original went through — generous enough
 * not to reject a real photo, small enough to bound the damage.
 */
const MAX_BYTES = 8 * 1024 * 1024

export async function POST(req: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 })

  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'file required' }, { status: 400 })
  }
  if (!isPhotoType(file.type)) {
    return NextResponse.json({ error: 'that is not a photo we can read' }, { status: 400 })
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'that photo is too large' }, { status: 413 })
  }

  const id = crypto.randomUUID()
  await put(blobPath(user.groupId, id), file, { access: 'private', contentType: file.type })

  return NextResponse.json({ url: photoUrl(user.groupId, id) })
}
