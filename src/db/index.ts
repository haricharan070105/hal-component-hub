import Dexie, { type Table } from 'dexie';
import type {
  Activity,
  ComponentFile,
  ComponentRecord,
  User,
} from '../types';

export class HalDatabase extends Dexie {
  users!: Table<User, string>;
  components!: Table<ComponentRecord, string>;
  files!: Table<ComponentFile, string>;
  activities!: Table<Activity, string>;
  counters!: Table<{ key: string; value: number }, string>;

  constructor() {
    super('hal-hub');
    this.version(1).stores({
      users: 'id, loginId, department',
      components: 'id, partNumber, createdAt',
      files:
        'id, componentId, department, parentFileId, status, uploadedAt, [componentId+department]',
      activities: 'id, activityCode, componentId, fileId, timestamp, type',
      counters: 'key',
    });
  }
}

export const db = new HalDatabase();

export async function nextActivityCode(): Promise<string> {
  return db.transaction('rw', db.counters, async () => {
    const row = await db.counters.get('activity');
    const next = (row?.value ?? 0) + 1;
    await db.counters.put({ key: 'activity', value: next });
    return `ACT-${String(next).padStart(6, '0')}`;
  });
}
