/** The winking glass and the name. Stacked on sign-in, side by side at home. */
export function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? 'flex items-center gap-3' : 'flex flex-col items-center gap-4'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={small ? '/icon-192.png' : '/icon-512.png'}
        alt=""
        className={
          small
            ? 'h-[60px] w-[60px] rounded-[15px] border-2 border-ink'
            : 'h-[176px] w-[176px] rounded-[40px] border-[3px] border-ink'
        }
      />
      <h1 className={`font-logo font-extrabold leading-none text-headline ${small ? 'text-[46px]' : 'text-[84px]'}`}>
        Nosey
      </h1>
    </div>
  )
}
