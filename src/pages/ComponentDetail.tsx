import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { DepartmentSection } from '../components/DepartmentSection';
import { ComponentStatusChip } from '../components/StatusChip';
import { componentStatusFromFiles } from '../lib/status';
import { CardSkeleton } from '../components/Skeleton';
import { formatDateTime } from '../lib/format';
import { DEPARTMENTS, DEPT_DOT } from '../lib/constants';
import { useAuth } from '../store/auth';
import type { Activity } from '../types';

export function ComponentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useAuth((s) => s.user)!;

  const component = useLiveQuery(
    () => (id ? db.components.get(id) : undefined),
    [id],
  );
  const files = useLiveQuery(
    () => (id ? db.files.where({ componentId: id }).toArray() : []),
    [id],
  );
  const activities = useLiveQuery(
    () =>
      id
        ? db.activities
            .where({ componentId: id })
            .reverse()
            .sortBy('timestamp')
            .then((arr) => arr.reverse())
        : [],
    [id],
  );

  if (!component || files === undefined || activities === undefined) {
    return (
      <div className="space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  const status = componentStatusFromFiles(files);

  return (
    <div className="space-y-6">
      <nav className="no-print text-xs text-slate-500">
        <Link to="/" className="hover:text-slate-800">
          Components
        </Link>{' '}
        / <span className="text-slate-700">{component.partNumber}</span>
      </nav>

      <header className="card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500">
              {component.partNumber}
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900">
              {component.name}
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl">
              {component.description}
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-2">
            <ComponentStatusChip status={status} />
            <div className="text-xs text-slate-500">
              Created by{' '}
              <span className="font-medium text-slate-700">
                {component.createdBy}
              </span>{' '}
              · {formatDateTime(component.createdAt)}
            </div>
            <button
              className="no-print btn-secondary text-xs"
              onClick={() => window.print()}
            >
              Print summary
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        <div className="xl:col-span-2 space-y-5">
          {DEPARTMENTS.map((d) => (
            <DepartmentSection
              key={d}
              componentId={component.id}
              department={d}
              files={files.filter((f) => f.department === d)}
              user={user}
            />
          ))}
        </div>
        <ActivityPanel activities={activities} />
      </div>
    </div>
  );
}

function ActivityPanel({ activities }: { activities: Activity[] }) {
  return (
    <aside className="card overflow-hidden">
      <header className="px-5 py-3 border-b border-hal-border bg-slate-50">
        <h2 className="text-sm font-semibold text-slate-800">
          Activity history
        </h2>
        <p className="text-xs text-slate-500">
          {activities.length} record{activities.length === 1 ? '' : 's'}
        </p>
      </header>
      {activities.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-500">
          No activity recorded yet.
        </div>
      ) : (
        <ol className="divide-y divide-hal-border max-h-[70vh] overflow-y-auto">
          {activities.map((a) => (
            <li key={a.id} className="px-4 py-3">
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>{a.activityCode}</span>
                <span>{formatDateTime(a.timestamp)}</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                {a.department && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${DEPT_DOT[a.department]}`}
                  />
                )}
                <p className="text-sm text-slate-800 leading-snug">
                  {a.summary}
                </p>
              </div>
              {a.detail && (
                <p className="mt-1 text-xs text-slate-500 whitespace-pre-wrap">
                  {a.detail}
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-500">
                by {a.actorName} ({a.actorLoginId}) · {a.actorDepartment}
              </p>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
