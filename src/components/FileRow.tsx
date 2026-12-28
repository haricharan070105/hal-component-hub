import { useRef, useState } from 'react';
import type { ComponentFile, User } from '../types';
import { formatBytes, formatDateTime } from '../lib/format';
import { FileStatusChip } from './StatusChip';
import { Modal } from './Modal';
import { ErrorBanner } from './ErrorBanner';
import {
  approveFile,
  canPrint,
  downloadFile,
  FileSizeError,
  printFile,
  rejectFile,
  requestRectification,
  reviseFile,
  withdrawFile,
} from '../lib/fileActions';
import { MAX_FILE_LABEL } from '../lib/constants';

interface Props {
  file: ComponentFile;
  chain: ComponentFile[];
  user: User;
  readOnly: boolean;
}

export function FileRow({ file, chain, user, readOnly }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [reviseErr, setReviseErr] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<
    'reject' | 'rectify' | 'withdraw' | null
  >(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const canAct = !readOnly && user.department === file.department;
  const canApprove =
    canAct &&
    file.status !== 'Approved' &&
    file.status !== 'Withdrawn' &&
    file.uploadedBy !== user.loginId; // self-approval guard; still enforced per-department
  const canReview =
    canAct && (file.status === 'Submitted' || file.status === 'Under Review');
  const canWithdraw =
    canAct && file.status !== 'Withdrawn' && file.status !== 'Approved';
  const canRevise =
    canAct && file.status !== 'Withdrawn' && file.status !== 'Approved';
  const printable = canPrint(file.mimeType, file.fileName);
  const otherVersions = chain.filter((f) => f.id !== file.id);

  async function onReviseSelected(f: File | undefined) {
    setReviseErr(null);
    if (!f) return;
    try {
      await reviseFile(file, f, user);
    } catch (e) {
      if (e instanceof FileSizeError) {
        setReviseErr(`File exceeds the ${MAX_FILE_LABEL} limit.`);
      } else {
        setReviseErr((e as Error).message);
      }
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function submitReason() {
    if (!reason.trim()) {
      setErr('A reason is required.');
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      if (actionModal === 'reject') await rejectFile(file, reason, user);
      else if (actionModal === 'rectify')
        await requestRectification(file, reason, user);
      else if (actionModal === 'withdraw') await withdrawFile(file, reason, user);
      setActionModal(null);
      setReason('');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border border-hal-border rounded-md bg-white">
      <div className="p-3 sm:p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <FileIcon mime={file.mimeType} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="font-medium text-sm text-slate-800 truncate max-w-[220px] sm:max-w-[320px]"
                title={file.fileName}
              >
                {file.fileName}
              </span>
              <span className="chip bg-slate-100 text-slate-700">v{file.version}</span>
              <FileStatusChip status={file.status} />
            </div>
            <div className="text-xs text-slate-500 mt-0.5 truncate">
              Uploaded by {file.uploadedBy} · {formatDateTime(file.uploadedAt)} ·{' '}
              {formatBytes(file.sizeBytes)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            className="btn-secondary text-xs px-2.5 py-1.5"
            onClick={() => downloadFile(file)}
            title="Download"
          >
            Download
          </button>
          <button
            className="btn-secondary text-xs px-2.5 py-1.5"
            onClick={() => printFile(file)}
            title={printable ? 'Print' : 'Not directly printable — opens download'}
          >
            {printable ? 'Print' : 'Print*'}
          </button>
          {canReview && (
            <>
              <button
                className="btn-success text-xs px-2.5 py-1.5"
                onClick={async () => {
                  setErr(null);
                  try {
                    await approveFile(file, user);
                  } catch (e) {
                    setErr((e as Error).message);
                  }
                }}
                disabled={!canApprove}
                title={
                  !canApprove
                    ? 'The uploader cannot approve their own file.'
                    : 'Approve'
                }
              >
                Approve
              </button>
              <button
                className="btn-warn text-xs px-2.5 py-1.5"
                onClick={() => {
                  setReason('');
                  setActionModal('rectify');
                }}
              >
                Rectify
              </button>
              <button
                className="btn-danger text-xs px-2.5 py-1.5"
                onClick={() => {
                  setReason('');
                  setActionModal('reject');
                }}
              >
                Reject
              </button>
            </>
          )}
          {canRevise && (
            <>
              <button
                className="btn-secondary text-xs px-2.5 py-1.5"
                onClick={() => inputRef.current?.click()}
                title="Upload a new version"
              >
                Revise
              </button>
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={(e) => onReviseSelected(e.target.files?.[0] ?? undefined)}
              />
            </>
          )}
          {canWithdraw && (
            <button
              className="btn-ghost text-xs px-2.5 py-1.5"
              onClick={() => {
                setReason('');
                setActionModal('withdraw');
              }}
            >
              Withdraw
            </button>
          )}
          {otherVersions.length > 0 && (
            <button
              className="btn-ghost text-xs px-2.5 py-1.5"
              onClick={() => setExpanded((v) => !v)}
            >
              History ({otherVersions.length})
            </button>
          )}
        </div>
      </div>

      {(file.rejectionReason ||
        file.rectificationReason ||
        file.withdrawnReason ||
        file.note) && (
        <div className="px-4 pb-3 -mt-1">
          {file.note && (
            <InfoRow label="Note" value={file.note} tone="slate" />
          )}
          {file.rectificationReason && (
            <InfoRow
              label="Rectification requested"
              value={file.rectificationReason}
              tone="amber"
            />
          )}
          {file.rejectionReason && (
            <InfoRow
              label="Rejected"
              value={file.rejectionReason}
              tone="red"
            />
          )}
          {file.withdrawnReason && (
            <InfoRow
              label={`Withdrawn by ${file.withdrawnBy ?? ''}`}
              value={file.withdrawnReason}
              tone="slate"
            />
          )}
        </div>
      )}

      {reviseErr && (
        <div className="px-4 pb-3">
          <ErrorBanner message={reviseErr} onDismiss={() => setReviseErr(null)} />
        </div>
      )}
      {err && (
        <div className="px-4 pb-3">
          <ErrorBanner message={err} onDismiss={() => setErr(null)} />
        </div>
      )}

      {expanded && otherVersions.length > 0 && (
        <div className="border-t border-hal-border bg-slate-50 px-4 py-3">
          <div className="label mb-2">Version history</div>
          <ul className="space-y-1.5">
            {otherVersions
              .sort((a, b) => b.version - a.version)
              .map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="chip bg-slate-200 text-slate-800">
                      v{v.version}
                    </span>
                    <FileStatusChip status={v.status} />
                    <span
                      className="truncate text-slate-700 max-w-[200px]"
                      title={v.fileName}
                    >
                      {v.fileName}
                    </span>
                    <span className="text-slate-500">
                      · {formatDateTime(v.uploadedAt)} · {v.uploadedBy}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      className="btn-ghost text-xs px-2 py-1"
                      onClick={() => downloadFile(v)}
                    >
                      Download
                    </button>
                    <button
                      className="btn-ghost text-xs px-2 py-1"
                      onClick={() => printFile(v)}
                    >
                      Print
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      )}

      <Modal
        open={actionModal !== null}
        onClose={() => setActionModal(null)}
        title={
          actionModal === 'reject'
            ? 'Reject file'
            : actionModal === 'rectify'
              ? 'Request rectification'
              : 'Withdraw file'
        }
        footer={
          <>
            <button
              className="btn-secondary"
              type="button"
              onClick={() => setActionModal(null)}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              className={
                actionModal === 'reject'
                  ? 'btn-danger'
                  : actionModal === 'rectify'
                    ? 'btn-warn'
                    : 'btn-primary'
              }
              type="button"
              onClick={submitReason}
              disabled={busy}
            >
              {busy
                ? 'Saving…'
                : actionModal === 'reject'
                  ? 'Reject'
                  : actionModal === 'rectify'
                    ? 'Send rectification'
                    : 'Withdraw'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {err && <ErrorBanner message={err} />}
          <p className="text-sm text-slate-600">
            File:{' '}
            <span
              className="font-medium text-slate-800 truncate inline-block max-w-full align-bottom"
              title={file.fileName}
            >
              {file.fileName}
            </span>{' '}
            (v{file.version})
          </p>
          <div>
            <label className="label">Reason</label>
            <textarea
              className="input mt-1 min-h-[100px]"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                actionModal === 'withdraw'
                  ? 'Why is this file being withdrawn? (required for audit trail)'
                  : 'Describe the issue the uploader must address…'
              }
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

function InfoRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'amber' | 'red' | 'slate';
}) {
  const tones = {
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    red: 'bg-red-50 border-red-200 text-red-900',
    slate: 'bg-slate-50 border-slate-200 text-slate-700',
  } as const;
  return (
    <div
      className={`mt-2 rounded border px-3 py-2 text-xs ${tones[tone]}`}
    >
      <div className="font-semibold">{label}</div>
      <div className="mt-0.5 whitespace-pre-wrap">{value}</div>
    </div>
  );
}

function FileIcon({ mime }: { mime: string }) {
  const kind = mime.startsWith('image/')
    ? 'IMG'
    : mime === 'application/pdf'
      ? 'PDF'
      : mime.includes('zip')
        ? 'ZIP'
        : mime.includes('sheet') || mime.includes('excel')
          ? 'XLS'
          : mime.includes('word') || mime.includes('msword')
            ? 'DOC'
            : 'FILE';
  return (
    <div className="h-9 w-9 shrink-0 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold flex items-center justify-center">
      {kind}
    </div>
  );
}
