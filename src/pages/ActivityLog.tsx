import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { CardSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { formatDateTime } from '../lib/format';
import { DEPARTMENTS, DEPT_DOT } from '../lib/constants';
import type { Department } from '../types';

export function ActivityLogPage() {
  const activities = useLiveQuery(
    () => db.activities.orderBy('timestamp').reverse().toArray(),
    [],
  );
  const components = useLiveQuery(() => db.components.toArray(), []);
  const [q, setQ] = useState('');
  const [deptFilter, setDeptFilter] = useState<'all' | Department>('all');

  const compMap = useMemo(() => {
    const m = new Map<string, { partNumber: string; name: string }>();
    for (const c of components ?? []) {
      m.set(c.id, { partNumber: c.partNumber, name: c.name });
    }
    return m;
  }, [components]);

  const filtered = useMemo(() => {
    if (!activities) return null;
    const needle = q.trim().toLowerCase();
    return activities.filter((a) => {
      if (deptFilter !== 'all' && a.department !== deptFilter) return false;
      if (!needle) return true;
      return (
        a.activityCode.toLowerCase().includes(needle) ||
        a.summary.toLowerCase().includes(needle) ||
        a.actorLoginId.toLowerCase().includes(needle) ||
        a.detail?.toLowerCase().includes(needle)
      );
    });
  }, [activities, q, deptFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Activity Log</h1>
        <p className="text-sm text-slate-500">
          Every action across all components with a unique Activity ID.
        </p>
      </div>

      <div className="card p-3 flex flex-col sm:flex-row sm:items-center gap-2">
        <input
          className="input sm:max-w-md"
          placeholder="Search ID, summary, user…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="flex items-center gap-1 flex-wrap">
          <FilterPill
            active={deptFilter === 'all'}
            onClick={() => setDeptFilter('all')}
          >
            All
          </FilterPill>
          {DEPARTMENTS.map((d) => (
            <FilterPill
              key={d}
              active={deptFilter === d}
              onClick={() => setDeptFilter(d)}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DEPT_DOT[d]}`} />
              {d}
            </FilterPill>
          ))}
        </div>
      </div>

      {!filtered ? (
        <CardSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No activities match"
          description="Try a broader search or clear the department filter."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Activity ID</th>
                  <th className="px-4 py-2 text-left font-medium">Time</th>
                  <th className="px-4 py-2 text-left font-medium">Summary</th>
                  <th className="px-4 py-2 text-left font-medium">Dept</th>
                  <th className="px-4 py-2 text-left font-medium">Actor</th>
                  <th className="px-4 py-2 text-left font-medium">Component</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hal-border">
                {filtered.map((a) => {
                  const comp = a.componentId ? compMap.get(a.componentId) : null;
                  return (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 font-mono text-xs text-slate-700 whitespace-nowrap">
                        {a.activityCode}
                      </td>
                      <td className="px-4 py-2 text-xs text-slate-600 whitespace-nowrap">
                        {formatDateTime(a.timestamp)}
                      </td>
                      <td className="px-4 py-2 max-w-[360px]">
                        <div
                          className="truncate text-slate-800"
                          title={a.summary}
                        >
                          {a.summary}
                        </div>
                        {a.detail && (
                          <div
                            className="truncate text-xs text-slate-500"
                            title={a.detail}
                          >
                            {a.detail}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-2">
                        {a.department ? (
                          <span className="inline-flex items-center gap-1.5 text-xs">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${DEPT_DOT[a.department]}`}
                            />
                            {a.department}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-xs text-slate-700 whitespace-nowrap">
                        {a.actorLoginId}
                      </td>
                      <td className="px-4 py-2 text-xs max-w-[200px]">
                        {comp && a.componentId ? (
                          <Link
                            to={`/components/${a.componentId}`}
                            className="text-hal-primary hover:underline truncate block"
                            title={`${comp.partNumber} — ${comp.name}`}
                          >
                            {comp.partNumber}
                          </Link>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition
        ${
          active
            ? 'bg-hal-primary text-white border-hal-primary'
            : 'bg-white text-slate-600 border-hal-border hover:bg-slate-50'
        }`}
    >
      {children}
    </button>
  );
}
