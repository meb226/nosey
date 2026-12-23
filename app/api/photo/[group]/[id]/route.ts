import { currentUser } from '@/lib/auth'
import { openPhoto, ownBlobPath, photoUrl } from '@/lib/photos'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ group: string; id: string }> },
) {
  const user = await currentUser()
  const { group, id } = await params
  const path = user && ownBlobPath(photoUrl(group, id), user.groupId)
  const photo = path ? await openPhoto(path) : null
  // One answer for every refusal, so it never says which photos exist.
  if (!photo) return new Response('not found', { status: 404 })

  return new Response(photo.stream, {
    headers: {
      'content-type': photo.type,
      'x-content-type-options': 'nosniff',
      // A photo never changes. Private keeps it out of any shared cache.
      'cache-control': 'private, max-age=31536000, immutable',
    },
  })
}
