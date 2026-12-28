import { useMemo, useRef, useState } from 'react';
import type { ComponentFile, Department, User } from '../types';
import { FileRow } from './FileRow';
import { EmptyState } from './EmptyState';
import { ErrorBanner } from './ErrorBanner';
import { DEPT_ACCENT, DEPT_DOT, MAX_FILE_LABEL } from '../lib/constants';
import { FileSizeError, uploadNewFile } from '../lib/fileActions';

interface Props {
  componentId: string;
  department: Department;
  files: ComponentFile[];
  user: User;
}

export function DepartmentSection({
  componentId,
  department,
  files,
  user,
}: Props) {
  const own = user.department === department;
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Group by chain (rootId) and pick latest per chain as the "current" view
  const { current, chainMap } = useMemo(() => {
    const byRoot = new Map<string, ComponentFile[]>();
    for (const f of files) {
      const root = f.parentFileId ?? f.id;
      const list = byRoot.get(root) ?? [];
      list.push(f);
      byRoot.set(root, list);
    }
    const latestList: ComponentFile[] = [];
    const chainMap = new Map<string, ComponentFile[]>();
    for (const [, list] of byRoot) {
      list.sort((a, b) => b.version - a.version);
      latestList.push(list[0]);
      chainMap.set(list[0].id, list);
    }
    latestList.sort((a, b) => b.uploadedAt - a.uploadedAt);
    return { current: latestList, chainMap };
  }, [files]);

  async function onSelected(f: File | undefined) {
    setUploadErr(null);
    if (!f) return;
    setBusy(true);
    try {
      await uploadNewFile(componentId, department, f, user);
    } catch (e) {
      if (e instanceof FileSizeError) {
        setUploadErr(`File exceeds the ${MAX_FILE_LABEL} limit.`);
      } else {
        setUploadErr((e as Error).message);
      }
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <section
      className={`card overflow-hidden`}
      aria-labelledby={`dept-${department}`}
    >
      <header
        className={`flex items-center justify-between px-5 py-3 border-b ${DEPT_ACCENT[department]}`}
      >
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${DEPT_DOT[department]}`} />
          <h2 id={`dept-${department}`} className="text-sm font-semibold">
            {department}
          </h2>
          <span className="text-xs opacity-70">
            {current.length} active · {files.length} total
          </span>
        </div>
        <div className="no-print flex items-center gap-2">
          {own ? (
            <>
              <input
                type="file"
                ref={inputRef}
                className="hidden"
                onChange={(e) => onSelected(e.target.files?.[0] ?? undefined)}
              />
              <button
                className="btn-primary text-xs"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
              >
                {busy ? 'Uploading…' : '+ Upload file'}
              </button>
            </>
          ) : (
            <span className="text-xs italic opacity-80">Read-only for your department</span>
          )}
        </div>
      </header>

      <div className="p-4 sm:p-5 space-y-3">
        {uploadErr && (
          <ErrorBanner message={uploadErr} onDismiss={() => setUploadErr(null)} />
        )}

        {current.length === 0 ? (
          <EmptyState
            title={`No ${department} files yet`}
            description={
              own
                ? `Upload the first ${department} file for this component. Max ${MAX_FILE_LABEL}.`
                : `${department} has not uploaded files yet.`
            }
            action={
              own && (
                <button
                  className="btn-primary"
                  onClick={() => inputRef.current?.click()}
                >
                  Upload First File
                </button>
              )
            }
          />
        ) : (
          <div className="space-y-2.5">
            {current.map((f) => (
              <FileRow
                key={f.id}
                file={f}
                chain={chainMap.get(f.id) ?? [f]}
                user={user}
                readOnly={!own}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
