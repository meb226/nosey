import { currentUser } from '@/lib/auth'
import { friendsPhoto } from '@/lib/friends'
import { openPhoto, ownBlobPath, photoUrl } from '@/lib/photos'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ group: string; id: string }> },
) {
  const user = await currentUser()
  const { group, id } = await params
  // Checks the address is a real one before asking whether it may be opened.
  const blob = ownBlobPath(photoUrl(group, id), group)
  const mine = group === user?.groupId
  const path = user && blob && (mine || (await friendsPhoto(user.id, group, id))) ? blob : null
  const photo = path ? await openPhoto(path) : null
  // One answer for every refusal, so it never says which photos exist.
  if (!photo) return new Response('not found', { status: 404 })

  return new Response(photo.stream, {
    headers: {
      'content-type': photo.type,
      'x-content-type-options': 'nosniff',
      // A photo never changes, but a friendship can, so a friend's is kept for
      // an hour. Private keeps both out of any shared cache.
      'cache-control': mine ? 'private, max-age=31536000, immutable' : 'private, max-age=3600',
    },
  })
}
