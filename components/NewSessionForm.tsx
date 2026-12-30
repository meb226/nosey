'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AXES } from '@/lib/axes'
import { HomeLink } from '@/components/HomeLink'
import { cropImage, type Box } from '@/lib/cropImage'
import { resizeImage } from '@/lib/resizeImage'

type Draft = {
  producer: string
  wine: string
  grape: string
  region: string
  country: string
  vintage: string
  abv: string
  price: string
  retailer: string
  label_photo_url: string | null
  read: boolean
  /** A machine filled this in, as opposed to `read`, which only opens the fields. */
  scanned: boolean
  reading: boolean
  /** Web lookup: running, or how the last one ended. */
  lookup: 'idle' | 'busy' | 'none'
  source: string | null
  error: string | null
}

const EMPTY: Draft = {
  producer: '', wine: '', grape: '', region: '', country: '',
  vintage: '', abv: '', price: '', retailer: '',
  label_photo_url: null, read: false, scanned: false, reading: false,
  lookup: 'idle', source: null, error: null,
}

const FIELDS = [
  ['producer', 'Producer', true],
  ['wine', 'Wine name', true],
  ['grape', 'Grape', false],
  ['region', 'Region', false],
  ['country', 'Country', false],
  ['vintage', 'Vintage', false],
  ['abv', 'ABV', false],
  ['price', 'Price', false],
  ['retailer', 'Retailer', false],
] as const

function CameraIcon({ size = 27 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2L8 5h8l1.5 2h2A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" />
      <circle cx="12" cy="12.5" r="3.4" />
    </svg>
  )
}

/** What the web can add. Price and shop are left out: those are what you paid, and where. */
const LOOKED_UP = ['grape', 'region', 'country', 'abv'] as const

const canLookUp = (b: Pick<Draft, 'producer' | (typeof LOOKED_UP)[number]>) =>
  !!b.producer.trim() && LOOKED_UP.some((key) => !b[key].trim())

async function upload(file: File): Promise<string | null> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/upload', { method: 'POST', body: form })
  return res.ok ? (await res.json()).url : null
}

/** Nothing photographed and nothing typed. */
function isBlank(b: Draft): boolean {
  return !b.label_photo_url && FIELDS.every(([key]) => !b[key].trim())
}

/** The API's own ceiling, so the button never offers a bottle it would refuse. */
const MAX_BOTTLES = 12

export function NewSessionForm() {
  const router = useRouter()
  const [module, setModule] = useState('')
  const [focus, setFocus] = useState('')
  const [bottles, setBottles] = useState<Draft[]>([{ ...EMPTY }])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  // One bottle is the normal case. Everything about comparing wines stays out
  // of the way until a second one is added.
  const several = bottles.length > 1
  const reading = bottles.some((b) => b.reading)
  const looking = bottles.some((b) => b.lookup === 'busy')

  function patch(i: number, next: Partial<Draft>) {
    setBottles((bs) => bs.map((b, j) => (j === i ? { ...b, ...next } : b)))
  }

  /**
   * Photo → Blob → Claude vision → prefill. Everything that comes back lands
   * in an editable input and the CHECK IT badge says out loud that a machine
   * guessed. Nothing commits until the form is submitted. OCR proposes.
   */
  async function readLabel(i: number, file: File) {
    patch(i, { reading: true, error: null })
    try {
      await uploadAndRead(i, file)
    } catch {
      patch(i, { reading: false, error: 'Lost the connection. Try the photo again, or type it in.' })
    }
  }

  async function uploadAndRead(i: number, file: File) {
    // Shrunk in the browser, so neither the upload, the blob store nor the
    // vision call ever sees the full-size photo.
    const photo = await resizeImage(file)
    const url = await upload(photo)
    if (!url) {
      patch(i, { reading: false, error: "Couldn't upload that photo." })
      return
    }
    patch(i, { label_photo_url: url })

    const res = await fetch('/api/ocr', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ imageUrl: url }),
    })
    if (!res.ok) {
      const { spent } = await res.json().catch(() => ({}))
      const why = spent ? 'we’ve read all the labels we can today' : 'the label was hard to read'
      patch(i, { reading: false, read: true, error: `Photo saved, but ${why}. Fill it in yourself.` })
      return
    }
    const d = await res.json()
    const found = {
      producer: d.producer ?? '',
      wine: d.wine ?? '',
      grape: d.grape ?? '',
      region: d.region ?? '',
      country: d.country ?? '',
      vintage: d.vintage != null ? String(d.vintage) : '',
      abv: d.abv != null ? String(d.abv) : '',
    }
    patch(i, { reading: false, read: true, scanned: true, ...found })

    // Both are extras, so neither holds up the form or can spoil what is in it.
    if (d.label_box) void crop(i, photo, d.label_box)
    if (canLookUp(found)) void lookUp(i, found)
  }

  async function crop(i: number, photo: File, box: Box) {
    const label = await cropImage(photo, box)
    const url = label && (await upload(label).catch(() => null))
    if (url) patch(i, { label_photo_url: url })
  }

  async function lookUp(i: number, wine: Partial<Draft>) {
    patch(i, { lookup: 'busy', source: null })
    const { producer, wine: name, grape, region, country, vintage } = wine
    const facts = await fetch('/api/lookup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ producer, wine: name, grape, region, country, vintage }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)

    setBottles((bs) =>
      bs.map((b, j) => {
        if (j !== i) return b
        // Blanks only, checked now: they may have typed while this was running.
        const next = { ...b }
        let added = false
        for (const key of LOOKED_UP) {
          if (facts?.[key] == null || b[key].trim()) continue
          next[key] = String(facts[key])
          added = true
        }
        return {
          ...next,
          lookup: added ? 'idle' : 'none',
          source: added ? facts.source_url : null,
          scanned: b.scanned || added,
        }
      }),
    )
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setFailed(false)
    // A bottle added and never filled in would sit in the cellar as "Untitled"
    // and keep the comparison locked behind a note nobody can write.
    const filled = bottles.filter((b) => !isBlank(b))
    const pouring = filled.length > 0 ? filled : bottles.slice(0, 1)
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        module: pouring.length > 1 ? module || null : null,
        focus: pouring.length > 1 ? focus || null : null,
        bottles: pouring.map((b) => ({
          producer: b.producer || null,
          wine: b.wine || null,
          grape: b.grape || null,
          region: b.region || null,
          country: b.country || null,
          vintage: b.vintage ? Number(b.vintage) : null,
          abv: b.abv ? Number(b.abv) : null,
          price: b.price ? Number(b.price) : null,
          retailer: b.retailer || null,
          label_photo_url: b.label_photo_url,
        })),
      }),
    }).catch(() => null)
    if (!res?.ok) {
      setBusy(false)
      setFailed(true)
      return
    }
    const { id } = await res.json()
    router.push(`/session/${id}/taste`)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <form onSubmit={submit} className="flex flex-col gap-5 px-5 pb-5 pt-3">
        <HomeLink />
        <div className="flex flex-col gap-1">
          <h1 className="text-[32px] font-extrabold leading-[1.02] tracking-[-0.028em] text-headline">
            What are you tasting?
          </h1>
          <p className="text-[15px] font-semibold text-sub text-pretty">
            Photograph the label. Everything read off it is yours to correct.
          </p>
        </div>

        {several && (
          <div className="folder">
            <div className="folder-body gap-3.5">
              <label className="flex flex-col gap-1.5">
                <span className="eyebrow">What are you comparing</span>
                <textarea
                  className="field resize-none"
                  rows={2}
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  placeholder="Same grape, stainless vs. oak"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="eyebrow">Module, if you are following one</span>
                <input
                  className="field min-h-[46px]"
                  value={module}
                  onChange={(e) => setModule(e.target.value)}
                />
              </label>
            </div>
          </div>
        )}

        {bottles.map((b, i) => (
          <div key={i} className="folder">
            <div className="folder-body gap-3.5">
              <div className="flex items-center justify-between gap-2.5">
                <span className="flex items-center gap-2.5">
                  <span
                    className="chip border-ink"
                    style={{ background: AXES[(i * 3) % AXES.length].chip }}
                    aria-hidden
                  />
                  <span className="text-[16px] font-bold tracking-[-0.012em]">
                    {several ? `Bottle ${i + 1}` : 'The bottle'}
                  </span>
                </span>
                {b.scanned && (
                  <span className="rounded-full border-2 border-ink bg-amber px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.05em]">
                    Check it
                  </span>
                )}
              </div>

              {b.label_photo_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={b.label_photo_url}
                  alt=""
                  className="mx-auto max-h-[220px] w-auto max-w-full rounded-[9px] border-2 border-hairline"
                />
              ) : null}

              {b.error && <p className="text-[14px] font-semibold text-ink">{b.error}</p>}

              {!b.read ? (
                <label
                  className={`flex h-[148px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[9px] border-2 border-dashed border-muted bg-white text-ink active:bg-hairline ${
                    b.reading ? 'opacity-60' : ''
                  }`}
                >
                  <CameraIcon />
                  <span className="text-[16px] font-bold">
                    {b.reading ? 'Reading the label…' : 'Photograph the label'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    disabled={b.reading}
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) void readLabel(i, f)
                    }}
                  />
                </label>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {FIELDS.map(([key, label, wide]) => (
                    <label
                      key={key}
                      className={`flex flex-col gap-1.5 ${wide ? 'col-span-2' : ''}`}
                    >
                      <span className="eyebrow">{label}</span>
                      <input
                        className="field min-h-[46px]"
                        inputMode={
                          key === 'vintage' || key === 'abv' || key === 'price' ? 'decimal' : 'text'
                        }
                        value={b[key]}
                        onChange={(e) => patch(i, { [key]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
              )}

              {b.source && (
                <p className="text-[14px] font-medium text-muted">
                  Some of this came from{' '}
                  <a href={b.source} target="_blank" rel="noreferrer" className="underline">
                    {new URL(b.source).hostname.replace(/^www\./, '')}
                  </a>
                </p>
              )}
              {b.lookup === 'none' && (
                <p role="status" className="text-[14px] font-semibold text-ink">
                  Couldn&rsquo;t find anything more online.
                </p>
              )}
              {b.read && (b.lookup === 'busy' || canLookUp(b)) && (
                <button
                  type="button"
                  className="btn-quiet"
                  disabled={b.lookup === 'busy' || busy}
                  onClick={() => void lookUp(i, b)}
                >
                  {b.lookup === 'busy' ? 'Looking it up…' : 'Look up the blanks'}
                </button>
              )}

              {!b.read && (
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => patch(i, { read: true })}
                >
                  Type it in instead
                </button>
              )}
            </div>
          </div>
        ))}

        {/*
          Removing is only offered on the last bottle, and both buttons wait
          for label reads and lookups: both patch their bottle by position.
        */}
        <div className="flex gap-2.5">
          {bottles.length < MAX_BOTTLES && (
            <button
              type="button"
              className="btn-quiet"
              disabled={reading || looking || busy}
              onClick={() => setBottles((bs) => [...bs, { ...EMPTY }])}
            >
              {several ? 'Add another' : 'Add a bottle to compare'}
            </button>
          )}
          {several && (
            <button
              type="button"
              className="btn-quiet"
              disabled={reading || looking || busy}
              onClick={() => setBottles((bs) => bs.slice(0, -1))}
            >
              Remove bottle {bottles.length}
            </button>
          )}
        </div>

        {failed && (
          <p role="alert" className="text-[15px] font-bold text-ink">
            That didn&rsquo;t save. Nothing is lost, so try again.
          </p>
        )}

        <button className="btn" disabled={busy || reading || bottles.every(isBlank)}>
          {busy ? 'Pouring…' : 'Start tasting'}
        </button>
      </form>
      <div className="flex-1" />
    </main>
  )
}
