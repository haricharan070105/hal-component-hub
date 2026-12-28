import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { CardSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { ComponentStatusChip } from '../components/StatusChip';
import { componentStatusFromFiles } from '../lib/status';
import { formatRelative } from '../lib/format';
import { Modal } from '../components/Modal';
import { useAuth } from '../store/auth';
import { logActivity } from '../lib/activity';
import { ErrorBanner } from '../components/ErrorBanner';
import type { ComponentRecord, Department } from '../types';

export function DashboardPage() {
  const user = useAuth((s) => s.user)!;
  const [q, setQ] = useState('');
  const [openNew, setOpenNew] = useState(false);
  const components = useLiveQuery(
    () => db.components.orderBy('createdAt').reverse().toArray(),
    [],
  );
  const allFiles = useLiveQuery(() => db.files.toArray(), []);

  const enriched = useMemo(() => {
    if (!components || !allFiles) return null;
    return components.map((c) => {
      const files = allFiles.filter((f) => f.componentId === c.id);
      const status = componentStatusFromFiles(files);
      const depts = new Set(
        files.filter((f) => f.status !== 'Withdrawn').map((f) => f.department),
      );
      return { c, status, deptCount: depts.size, fileCount: files.length };
    });
  }, [components, allFiles]);

  const filtered = useMemo(() => {
    if (!enriched) return null;
    const needle = q.trim().toLowerCase();
    if (!needle) return enriched;
    return enriched.filter(
      ({ c }) =>
        c.partNumber.toLowerCase().includes(needle) ||
        c.name.toLowerCase().includes(needle),
    );
  }, [enriched, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Components</h1>
          <p className="text-sm text-slate-500">
            All engineering components tracked across Design, Manufacturing and
            Quality.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              className="input pl-9 w-64"
              placeholder="Search part number or name…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
          </div>
          <button className="btn-primary" onClick={() => setOpenNew(true)}>
            + New Component
          </button>
        </div>
      </div>

      {!filtered ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={q ? 'No matches found' : 'No components yet'}
          description={
            q
              ? 'Try a different part number or name.'
              : 'Create your first component to start tracking departmental files.'
          }
          action={
            !q && (
              <button className="btn-primary" onClick={() => setOpenNew(true)}>
                + New Component
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(({ c, status, deptCount, fileCount }) => (
            <Link
              key={c.id}
              to={`/components/${c.id}`}
              className="card p-5 hover:shadow-md transition group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div
                    className="text-xs font-mono text-slate-500 truncate"
                    title={c.partNumber}
                  >
                    {c.partNumber}
                  </div>
                  <div
                    className="mt-1 text-base font-semibold text-slate-900 truncate group-hover:text-hal-primary"
                    title={c.name}
                  >
                    {c.name}
                  </div>
                </div>
                <ComponentStatusChip status={status} />
              </div>
              <p className="mt-3 text-sm text-slate-600 line-clamp-2">
                {c.description}
              </p>
              <div className="mt-4 pt-3 border-t border-hal-border flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span>
                    <strong className="text-slate-800">{fileCount}</strong>{' '}
                    file{fileCount === 1 ? '' : 's'}
                  </span>
                  <span>
                    <strong className="text-slate-800">{deptCount}/3</strong>{' '}
                    depts
                  </span>
                </div>
                <span>{formatRelative(c.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <NewComponentModal
        open={openNew}
        onClose={() => setOpenNew(false)}
        creatorLoginId={user.loginId}
        creatorName={user.name}
        creatorDept={user.department}
      />
    </div>
  );
}

function NewComponentModal({
  open,
  onClose,
  creatorLoginId,
  creatorName,
  creatorDept,
}: {
  open: boolean;
  onClose: () => void;
  creatorLoginId: string;
  creatorName: string;
  creatorDept: Department;
}) {
  const [partNumber, setPartNumber] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!partNumber.trim() || !name.trim()) {
      setError('Part number and name are required.');
      return;
    }
    setBusy(true);
    try {
      const existing = await db.components
        .where('partNumber')
        .equals(partNumber.trim())
        .first();
      if (existing) {
        setError('A component with that part number already exists.');
        setBusy(false);
        return;
      }
      const id = crypto.randomUUID();
      const rec: ComponentRecord = {
        id,
        partNumber: partNumber.trim(),
        name: name.trim(),
        description: description.trim(),
        createdBy: creatorLoginId,
        createdAt: Date.now(),
      };
      await db.components.put(rec);
      await logActivity({
        type: 'component_created',
        actorLoginId: creatorLoginId,
        actorName: creatorName,
        actorDepartment: creatorDept,
        summary: `Component ${rec.partNumber} created`,
        detail: rec.name,
        componentId: id,
      });
      setPartNumber('');
      setName('');
      setDescription('');
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New component"
      footer={
        <>
          <button className="btn-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" type="submit" form="new-comp-form" disabled={busy}>
            {busy ? 'Creating…' : 'Create component'}
          </button>
        </>
      }
    >
      <form id="new-comp-form" onSubmit={submit} className="space-y-4">
        {error && <ErrorBanner message={error} />}
        <div>
          <label className="label">Part Number</label>
          <input
            className="input mt-1"
            value={partNumber}
            onChange={(e) => setPartNumber(e.target.value)}
            placeholder="e.g. HAL-TB-2041"
            required
          />
        </div>
        <div>
          <label className="label">Component Name</label>
          <input
            className="input mt-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Turbine Blade Assembly"
            required
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="input mt-1 min-h-[90px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description…"
          />
        </div>
      </form>
    </Modal>
  );
}
