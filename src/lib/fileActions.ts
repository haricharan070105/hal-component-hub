import { db } from '../db';
import { logActivity } from './activity';
import { MAX_FILE_BYTES } from './constants';
import type {
  ComponentFile,
  Department,
  User,
} from '../types';

export class FileSizeError extends Error {
  constructor() {
    super('File exceeds the 25 MB limit.');
  }
}

export async function uploadNewFile(
  componentId: string,
  department: Department,
  file: File,
  user: User,
  note?: string,
): Promise<ComponentFile> {
  if (user.department !== department) {
    throw new Error('You cannot upload to another department.');
  }
  if (file.size > MAX_FILE_BYTES) throw new FileSizeError();

  const latestInDept = await db.files
    .where({ componentId, department })
    .toArray();
  const rootsInDept = latestInDept.filter((f) => !f.parentFileId);
  const nextVersion = 1;

  const record: ComponentFile = {
    id: crypto.randomUUID(),
    componentId,
    department,
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    version: nextVersion,
    parentFileId: null,
    blob: file,
    status: 'Submitted',
    uploadedBy: user.loginId,
    uploadedByDept: user.department,
    uploadedAt: Date.now(),
    note,
  };
  await db.files.put(record);
  await logActivity({
    type: 'file_uploaded',
    actorLoginId: user.loginId,
    actorName: user.name,
    actorDepartment: user.department,
    summary: `Uploaded ${file.name} (v${nextVersion}) to ${department}`,
    detail: note,
    componentId,
    fileId: record.id,
    department,
  });
  // avoid "unused" lint on rootsInDept while keeping the read for future use
  void rootsInDept;
  return record;
}

export async function reviseFile(
  parent: ComponentFile,
  file: File,
  user: User,
  note?: string,
): Promise<ComponentFile> {
  if (user.department !== parent.department) {
    throw new Error('You cannot revise files in another department.');
  }
  if (file.size > MAX_FILE_BYTES) throw new FileSizeError();
  const chain = await db.files
    .where({ componentId: parent.componentId, department: parent.department })
    .toArray();
  const rootId = parent.parentFileId ?? parent.id;
  const sameChain = chain.filter(
    (f) => f.id === rootId || f.parentFileId === rootId,
  );
  const nextVersion =
    sameChain.reduce((max, f) => Math.max(max, f.version), 0) + 1;

  const record: ComponentFile = {
    id: crypto.randomUUID(),
    componentId: parent.componentId,
    department: parent.department,
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    version: nextVersion,
    parentFileId: rootId,
    blob: file,
    status: 'Submitted',
    uploadedBy: user.loginId,
    uploadedByDept: user.department,
    uploadedAt: Date.now(),
    note,
  };
  await db.files.put(record);
  await logActivity({
    type: 'file_revised',
    actorLoginId: user.loginId,
    actorName: user.name,
    actorDepartment: user.department,
    summary: `Revised ${parent.fileName} → v${nextVersion}`,
    detail: note,
    componentId: parent.componentId,
    fileId: record.id,
    department: parent.department,
  });
  return record;
}

export async function withdrawFile(
  file: ComponentFile,
  reason: string,
  user: User,
): Promise<void> {
  if (user.department !== file.department) {
    throw new Error('You cannot withdraw files in another department.');
  }
  if (!reason.trim()) throw new Error('A withdrawal reason is required.');
  await db.files.update(file.id, {
    status: 'Withdrawn',
    withdrawnReason: reason.trim(),
    withdrawnBy: user.loginId,
    withdrawnAt: Date.now(),
  });
  await logActivity({
    type: 'file_withdrawn',
    actorLoginId: user.loginId,
    actorName: user.name,
    actorDepartment: user.department,
    summary: `Withdrew ${file.fileName} (v${file.version})`,
    detail: reason.trim(),
    componentId: file.componentId,
    fileId: file.id,
    department: file.department,
  });
}

export async function approveFile(
  file: ComponentFile,
  user: User,
): Promise<void> {
  if (user.department !== file.department) {
    throw new Error('Only the owning department can approve this file.');
  }
  await db.files.update(file.id, {
    status: 'Approved',
    approvedBy: user.loginId,
    approvedAt: Date.now(),
  });
  await logActivity({
    type: 'file_approved',
    actorLoginId: user.loginId,
    actorName: user.name,
    actorDepartment: user.department,
    summary: `Approved ${file.fileName} (v${file.version})`,
    componentId: file.componentId,
    fileId: file.id,
    department: file.department,
  });
}

export async function rejectFile(
  file: ComponentFile,
  reason: string,
  user: User,
): Promise<void> {
  if (user.department !== file.department) {
    throw new Error('Only the owning department can reject this file.');
  }
  if (!reason.trim()) throw new Error('A rejection reason is required.');
  await db.files.update(file.id, {
    status: 'Rejected',
    rejectionReason: reason.trim(),
    approvedBy: user.loginId,
    approvedAt: Date.now(),
  });
  await logActivity({
    type: 'file_rejected',
    actorLoginId: user.loginId,
    actorName: user.name,
    actorDepartment: user.department,
    summary: `Rejected ${file.fileName} (v${file.version})`,
    detail: reason.trim(),
    componentId: file.componentId,
    fileId: file.id,
    department: file.department,
  });
}

export async function requestRectification(
  file: ComponentFile,
  reason: string,
  user: User,
): Promise<void> {
  if (user.department !== file.department) {
    throw new Error(
      'Only the owning department can request rectification for this file.',
    );
  }
  if (!reason.trim()) throw new Error('A rectification note is required.');
  await db.files.update(file.id, {
    status: 'Rectification Required',
    rectificationReason: reason.trim(),
    approvedBy: user.loginId,
    approvedAt: Date.now(),
  });
  await logActivity({
    type: 'file_rectification_requested',
    actorLoginId: user.loginId,
    actorName: user.name,
    actorDepartment: user.department,
    summary: `Requested rectification on ${file.fileName} (v${file.version})`,
    detail: reason.trim(),
    componentId: file.componentId,
    fileId: file.id,
    department: file.department,
  });
}

export function downloadFile(file: ComponentFile) {
  const url = URL.createObjectURL(file.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function canPrint(mime: string, fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return (
    mime.startsWith('image/') ||
    mime === 'application/pdf' ||
    mime.startsWith('text/') ||
    lower.endsWith('.pdf') ||
    lower.endsWith('.txt')
  );
}

export function printFile(file: ComponentFile) {
  if (!canPrint(file.mimeType, file.fileName)) {
    downloadFile(file);
    return;
  }
  const url = URL.createObjectURL(file.blob);
  const w = window.open(url, '_blank');
  if (!w) {
    // popup blocked — fall back to download
    downloadFile(file);
    URL.revokeObjectURL(url);
    return;
  }
  const trigger = () => {
    try {
      w.focus();
      w.print();
    } catch {
      /* ignore */
    }
  };
  w.addEventListener?.('load', trigger);
  setTimeout(trigger, 800);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
