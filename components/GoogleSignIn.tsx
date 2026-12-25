import { Logo } from '@/components/Logo'

const PROBLEMS: Record<string, string> = {
  denied: "That Google account isn't on Nosey's list. Try another, or ask to be added.",
  expired: 'That sign-in took too long. Try again.',
  cancelled: 'Sign-in was cancelled.',
}

export function GoogleSignIn({
  problem,
  invite,
  friend,
}: {
  problem?: string
  invite?: string
  friend?: string
}) {
  const from = invite ? `?join=${invite}` : friend ? `?friend=${friend}` : ''
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-6 px-5 pb-6 pt-16">
        <Logo />

        {(invite || friend) && (
          <p className="text-center text-[17px] font-bold text-ink text-balance">
            {invite
              ? 'You’re invited to share a wine cellar. Sign in to see whose.'
              : 'Someone wants to be wine friends. Sign in to see who.'}
          </p>
        )}
        {problem && (
          <p role="alert" className="text-center text-[15px] font-bold text-ink text-balance">
            {PROBLEMS[problem] ?? "Google sign-in didn't work. Try again."}
          </p>
        )}

        {/* A plain link: next/link would prefetch it and start a sign-in nobody asked for. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href={`/api/auth/google${from}`}
          className="btn flex items-center justify-center"
        >
          Continue with Google
        </a>

        <p className="text-center text-[14px] font-medium leading-relaxed text-sub text-balance">
          Want it full screen? Tap Share, then Add to Home Screen. You&rsquo;ll sign in once more
          there.
        </p>
      </div>
    </main>
  )
}
