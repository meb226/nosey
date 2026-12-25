import { AXES } from '@/lib/axes'

/** One short burst over the whole screen. Skipped by anyone who asked for less motion. */
export function Confetti() {
  return (
    <span className="confetti pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="absolute -top-5 h-3.5 w-2 rounded-[2px]"
          style={{
            // Scattered by arithmetic, so it is the same on every render.
            left: `${(i * 37) % 100}%`,
            background: AXES[i % AXES.length].chip,
            animationDelay: `${(i * 53) % 600}ms`,
            animationDuration: `${1700 + ((i * 71) % 900)}ms`,
          }}
        />
      ))}
    </span>
  )
}
