import type { ComponentStatus, FileStatus } from '../types';
import { componentStatusChip, fileStatusChip } from '../lib/status';

export function FileStatusChip({ status }: { status: FileStatus }) {
  const { label, cls } = fileStatusChip(status);
  return <span className={`chip ${cls}`}>{label}</span>;
}

export function ComponentStatusChip({ status }: { status: ComponentStatus }) {
  const { label, cls, dot } = componentStatusChip(status);
  return (
    <span className={`chip ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
