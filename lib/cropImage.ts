'use client'

export type Box = { left: number; top: number; right: number; bottom: number }

/** Room left around the label, as a share of its size: the box is an estimate. */
const MARGIN = 0.06
/** Above this Claude may have shrunk the photo, and the box would not line up. */
const MAX_EDGE = 1400
/** Smaller than this is more likely a bad box than a label. */
const MIN_SIDE = 80

/** The photo cut down to its label, or null to keep the photo as it is. */
export async function cropImage(file: File, box: Box): Promise<File | null> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const { width: W, height: H } = bitmap
    const padX = (box.right - box.left) * MARGIN
    const padY = (box.bottom - box.top) * MARGIN
    const x = Math.max(0, Math.round(box.left - padX))
    const y = Math.max(0, Math.round(box.top - padY))
    const w = Math.min(W, Math.round(box.right + padX)) - x
    const h = Math.min(H, Math.round(box.bottom + padY)) - y
    if (Math.max(W, H) > MAX_EDGE || !(w >= MIN_SIDE && h >= MIN_SIDE)) return null

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(bitmap, x, y, w, h, 0, 0, w, h)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.88),
    )
    return blob && new File([blob], 'label.jpg', { type: 'image/jpeg' })
  } catch {
    return null
  }
}
