import { db, nextActivityCode } from '../db';
import type { Activity, ActivityType, Department } from '../types';

interface LogInput {
  type: ActivityType;
  actorLoginId: string;
  actorName: string;
  actorDepartment: Department;
  summary: string;
  detail?: string;
  componentId?: string;
  fileId?: string;
  department?: Department;
}

export async function logActivity(input: LogInput): Promise<Activity> {
  const code = await nextActivityCode();
  const act: Activity = {
    id: crypto.randomUUID(),
    activityCode: code,
    timestamp: Date.now(),
    ...input,
  };
  await db.activities.put(act);
  return act;
}
