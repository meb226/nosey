/** The two states a generated note can be in before it exists: coming, or failed. */
export function Working({ label }: { label: string }) {
  return (
    <div className="folder" role="status">
      <div className="folder-body gap-3">
        <p className="text-[16px] font-bold text-ink">{label}</p>
        <div className="flex animate-pulse flex-col gap-2.5 motion-reduce:animate-none" aria-hidden>
          <span className="h-3.5 w-full rounded bg-hairline" />
          <span className="h-3.5 w-11/12 rounded bg-hairline" />
          <span className="h-3.5 w-3/5 rounded bg-hairline" />
        </div>
      </div>
    </div>
  )
}

export function Failed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="folder" role="alert">
      <div className="folder-body gap-3">
        <p className="text-[16px] leading-relaxed text-ink">
          That didn&rsquo;t come through. Your note is saved.
        </p>
        <button type="button" className="btn-quiet" onClick={onRetry}>
          Try again
        </button>
      </div>
    </div>
  )
}
