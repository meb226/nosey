const PROBLEMS: Record<string, string> = {
  denied: "That Google account isn't on Nosey's list. Try another, or ask to be added.",
  expired: 'That sign-in took too long. Try again.',
  cancelled: 'Sign-in was cancelled.',
}

export function GoogleSignIn({ problem }: { problem?: string }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-groundtop to-ground to-[46%]">
      <div className="flex flex-col gap-6 px-5 pb-6 pt-16">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[46px] font-extrabold leading-[0.95] tracking-[-0.04em] text-headline">
            Nosey
          </h1>
          <p className="text-[16px] font-semibold text-sub text-pretty">
            Taste it, rate it, then see how close you were.
          </p>
        </div>

        {problem && (
          <p role="alert" className="text-[15px] font-bold text-ink text-pretty">
            {PROBLEMS[problem] ?? "Google sign-in didn't work. Try again."}
          </p>
        )}

        {/* A plain link: next/link would prefetch it and start a sign-in nobody asked for. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/api/auth/google" className="btn flex items-center justify-center">
          Continue with Google
        </a>

        <p className="text-[14px] font-medium leading-relaxed text-sub text-pretty">
          For the full-screen version: tap Share, then Add to Home Screen. You sign in once more
          there, and it remembers you.
        </p>
      </div>
    </main>
  )
}
