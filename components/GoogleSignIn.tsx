import { EmailSignIn } from '@/components/EmailSignIn'
import { Logo } from '@/components/Logo'

const PROBLEMS: Record<string, string> = {
  denied: "Nobody has added that email yet. Ask a friend here to add it, or try another account.",
  expired: 'That sign-in took too long. Try again.',
  cancelled: 'Sign-in was cancelled.',
  usecode: 'You signed up here with a code sent to that email. Sign in that way again.',
}

export function GoogleSignIn({
  problem,
  invite,
  email = false,
  waiting,
}: {
  problem?: string
  invite?: string
  /** Whether codes by email are set up. */
  email?: boolean
  /** The address a code was just sent to, if this browser asked for one. */
  waiting?: string
}) {
  const from = invite ? `?join=${invite}` : ''
  const google = (
    // A plain link: next/link would prefetch it and start a sign-in nobody asked for.
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a
      href={`/api/auth/google${from}`}
      className="btn flex items-center justify-center"
    >
      Continue with Google
    </a>
  )
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-6 px-5 pb-6 pt-16">
        <Logo />

        {invite && (
          <p className="text-center text-[17px] font-bold text-ink text-balance">
            You&rsquo;re invited to share a wine cellar. Sign in to see whose.
          </p>
        )}
        {problem && (
          <p role="alert" className="text-center text-[15px] font-bold text-ink text-balance">
            {PROBLEMS[problem] ?? "Google sign-in didn't work. Try again."}
          </p>
        )}

        {email ? (
          <EmailSignIn waiting={waiting} invite={invite}>
            {google}
          </EmailSignIn>
        ) : (
          google
        )}

        <p className="text-center text-[14px] font-medium leading-relaxed text-sub text-balance">
          Want it full screen? Tap Share, then Add to Home Screen. You&rsquo;ll sign in once more
          there.
        </p>
      </div>
    </main>
  )
}
