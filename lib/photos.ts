import 'server-only'
import { get } from '@vercel/blob'

/**
 * Label photos sit in a private Blob store. The app hands out its own address
 * for each one, /api/photo/<cellar>/<id>, which only that cellar can open,
 * plus the friends of whoever wrote the wine up (see friendsPhoto).
 */

/** What a browser will safely show inline. SVG is left out: it can carry script. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const
export type PhotoType = (typeof PHOTO_TYPES)[number]

export const isPhotoType = (type: string): type is PhotoType =>
  (PHOTO_TYPES as readonly string[]).includes(type)

const ADDRESS = /^\/api\/photo\/([0-9a-f-]{36})\/([0-9a-f-]{36})$/

export const photoUrl = (groupId: string, id: string) => `/api/photo/${groupId}/${id}`
export const blobPath = (groupId: string, id: string) => `labels/${groupId}/${id}`

/** The blob behind an address, or null if it is not one of this cellar's photos. */
export function ownBlobPath(url: unknown, groupId: string): string | null {
  const m = typeof url === 'string' ? ADDRESS.exec(url) : null
  return m && m[1] === groupId ? blobPath(m[1], m[2]) : null
}

export async function openPhoto(path: string) {
  const found = await get(path, { access: 'private' })
  if (!found?.stream || !isPhotoType(found.blob.contentType)) return null
  return { stream: found.stream, type: found.blob.contentType }
}
