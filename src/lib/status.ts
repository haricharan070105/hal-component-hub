import type { ComponentFile, ComponentStatus, FileStatus } from '../types';

export function fileStatusChip(
  status: FileStatus,
): { label: string; cls: string } {
  switch (status) {
    case 'Approved':
      return { label: 'Approved', cls: 'bg-green-100 text-green-800' };
    case 'Rejected':
      return { label: 'Rejected', cls: 'bg-red-100 text-red-800' };
    case 'Rectification Required':
      return {
        label: 'Rectification Required',
        cls: 'bg-red-100 text-red-800',
      };
    case 'Withdrawn':
      return { label: 'Withdrawn', cls: 'bg-slate-200 text-slate-700' };
    case 'Under Review':
      return { label: 'Under Review', cls: 'bg-blue-100 text-blue-800' };
    case 'Submitted':
    default:
      return { label: 'Pending Review', cls: 'bg-amber-100 text-amber-800' };
  }
}

export function componentStatusFromFiles(
  files: ComponentFile[],
): ComponentStatus {
  if (files.length === 0) return 'Not Started';
  const active = files.filter((f) => f.status !== 'Withdrawn');
  if (active.length === 0) return 'Not Started';

  const byDept = new Map<string, ComponentFile[]>();
  for (const f of active) {
    const arr = byDept.get(f.department) ?? [];
    arr.push(f);
    byDept.set(f.department, arr);
  }
  const latestPerDept: ComponentFile[] = [];
  for (const [, arr] of byDept) {
    arr.sort((a, b) => b.uploadedAt - a.uploadedAt);
    latestPerDept.push(arr[0]);
  }
  if (latestPerDept.some((f) => f.status === 'Rectification Required' || f.status === 'Rejected'))
    return 'Rectification Required';
  if (latestPerDept.every((f) => f.status === 'Approved') && byDept.size === 3)
    return 'Approved';
  if (latestPerDept.some((f) => f.status === 'Submitted')) return 'Pending';
  if (latestPerDept.some((f) => f.status === 'Under Review')) return 'In Progress';
  return 'In Progress';
}

export function componentStatusChip(
  status: ComponentStatus,
): { label: string; cls: string; dot: string } {
  switch (status) {
    case 'Approved':
      return {
        label: 'Approved',
        cls: 'bg-green-100 text-green-800',
        dot: 'bg-green-600',
      };
    case 'Rectification Required':
      return {
        label: 'Rectification Required',
        cls: 'bg-red-100 text-red-800',
        dot: 'bg-red-600',
      };
    case 'Pending':
      return {
        label: 'Pending',
        cls: 'bg-amber-100 text-amber-800',
        dot: 'bg-amber-600',
      };
    case 'In Progress':
      return {
        label: 'In Progress',
        cls: 'bg-blue-100 text-blue-800',
        dot: 'bg-blue-600',
      };
    case 'Not Started':
    default:
      return {
        label: 'Not Started',
        cls: 'bg-slate-100 text-slate-700',
        dot: 'bg-slate-500',
      };
  }
}
