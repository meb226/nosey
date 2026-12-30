'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SignOut } from '@/components/SignOut'

type Profile = { id: string; display_name: string; notes: number }

/** Shown once per Google account, so notes from the passphrase days are not orphaned. */
export function WhichCellar({
  email,
  suggestedName,
  profiles,
  invite,
}: {
  email: string
  suggestedName: string
  profiles: Profile[]
  invite?: string
}) {
  const router = useRouter()
  const [picked, setPicked] = useState<string | null>(null)
  const [fresh, setFresh] = useState(profiles.length === 0)
  const [name, setName] = useState(suggestedName)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const chosen = profiles.find((p) => p.id === picked)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await fetch('/api/auth/claim', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...(fresh ? { name } : { userId: picked }), invite }),
    }).catch(() => null)
    if (res?.ok) {
      // Their link is used up now, so the page they are on no longer has anything to show.
      if (invite) router.replace('/cellar')
      else router.refresh()
      return
    }
    const body = await res?.json().catch(() => null)
    setError(body?.error ?? "That didn't work. Try again.")
    setBusy(false)
  }

  const row =
    'flex min-h-[54px] items-center justify-between gap-3 rounded-[10px] border-2 px-3.5 py-2.5 text-left active:border-ink'

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <form onSubmit={submit} className="flex flex-col gap-5 px-5 pb-6 pt-11">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[32px] font-extrabold leading-none tracking-[-0.035em] text-headline">
            {profiles.length > 0 ? 'Used Nosey before?' : 'What’s your name?'}
          </h1>
          {profiles.length > 0 && (
            <p className="text-[15px] font-semibold text-sub text-pretty">
              Tap your name to keep your old notes. We only ask once, and you can&rsquo;t change it
              later.
            </p>
          )}
        </div>

        <div className="folder">
          <div className="folder-body gap-2.5">
            {profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={!fresh && picked === p.id}
                onClick={() => {
                  setPicked(p.id)
                  setFresh(false)
                }}
                className={`${row} ${!fresh && picked === p.id ? 'border-ink bg-amber' : 'border-hairline'}`}
              >
                <span className="min-w-0 truncate text-[17px] font-bold text-ink">
                  {p.display_name}
                </span>
                <span className="flex-shrink-0 text-[14px] font-medium text-ink">
                  {p.notes} {p.notes === 1 ? 'note' : 'notes'}
                </span>
              </button>
            ))}
            {profiles.length > 0 && (
              <button
                type="button"
                aria-pressed={fresh}
                onClick={() => setFresh(true)}
                className={`${row} ${fresh ? 'border-ink bg-amber' : 'border-hairline'}`}
              >
                <span className="text-[17px] font-bold text-ink">No, I&rsquo;m new</span>
              </button>
            )}
            {fresh && (
              <label className="flex flex-col gap-2 pt-1">
                <span className="eyebrow">Your name</span>
                <input
                  className="field min-h-[50px]"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoCapitalize="words"
                  autoComplete="given-name"
                  maxLength={40}
                  required
                />
              </label>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[15px] font-bold text-ink">
            {error}
          </p>
        )}

        <button className="btn" disabled={busy || (fresh ? !name.trim() : !chosen)}>
          {busy ? 'One moment' : fresh ? 'Start' : chosen ? `Continue as ${chosen.display_name}` : 'Continue'}
        </button>

        <SignOut as={email} label="Use a different account" />
      </form>
    </main>
  )
}
