interface Props {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ variant = 'dark', size = 'md' }: Props) {
  const color = variant === 'light' ? 'text-white' : 'text-slate-900';
  const accent = 'text-hal-primary';
  const dim = variant === 'light' ? 'text-slate-300' : 'text-slate-500';
  const text =
    size === 'lg'
      ? 'text-2xl'
      : size === 'sm'
        ? 'text-sm'
        : 'text-base';
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
          variant === 'light'
            ? 'bg-white/10 ring-1 ring-white/20'
            : 'bg-hal-navy'
        }`}
      >
        <span className={`font-bold ${accent} text-lg leading-none`}>H</span>
      </div>
      <div className={`${color} ${text} font-semibold leading-tight`}>
        <div>HAL</div>
        <div className={`text-[11px] font-medium ${dim} -mt-0.5`}>
          Component Hub
        </div>
      </div>
    </div>
  );
}
