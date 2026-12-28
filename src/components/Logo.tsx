import halIcon from '../images/hal-app-icon.png';

interface Props {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ variant = 'dark', size = 'md' }: Props) {
  const color = variant === 'light' ? 'text-white' : 'text-slate-900';
  const dim = variant === 'light' ? 'text-slate-300' : 'text-slate-500';
  const text =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base';
  const iconSize =
    size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <div className="flex items-center gap-2.5">
      <img
        src={halIcon}
        alt="HAL logo"
        className={`${iconSize} shrink-0 rounded-lg shadow-sm ring-1 ring-black/5`}
      />
      <div className={`${color} ${text} font-semibold leading-tight`}>
        <div>HAL</div>
        <div className={`text-[11px] font-medium ${dim} -mt-0.5`}>
          Component Hub
        </div>
      </div>
    </div>
  );
}
