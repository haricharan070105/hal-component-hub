import type { Department } from '../types';

export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_FILE_LABEL = '25 MB';

export const DEPARTMENTS: Department[] = ['Design', 'Manufacturing', 'Quality'];

export const DEPT_ACCENT: Record<Department, string> = {
  Design: 'bg-sky-50 border-sky-200 text-sky-800',
  Manufacturing: 'bg-indigo-50 border-indigo-200 text-indigo-800',
  Quality: 'bg-emerald-50 border-emerald-200 text-emerald-800',
};

export const DEPT_DOT: Record<Department, string> = {
  Design: 'bg-sky-500',
  Manufacturing: 'bg-indigo-500',
  Quality: 'bg-emerald-500',
};
