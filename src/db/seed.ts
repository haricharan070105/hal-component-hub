import { db, nextActivityCode } from './index';
import type { Activity, ComponentRecord, User } from '../types';

const SEED_USERS: User[] = [
  {
    id: 'u-design',
    loginId: 'design',
    password: 'design123',
    name: 'A. Sharma',
    department: 'Design',
    role: 'Approver',
  },
  {
    id: 'u-mfg',
    loginId: 'manufacturing',
    password: 'mfg123',
    name: 'R. Kumar',
    department: 'Manufacturing',
    role: 'Approver',
  },
  {
    id: 'u-quality',
    loginId: 'quality',
    password: 'quality123',
    name: 'S. Iyer',
    department: 'Quality',
    role: 'Approver',
  },
];

const SEED_COMPONENTS: ComponentRecord[] = [
  {
    id: 'c-001',
    partNumber: 'HAL-TB-2041',
    name: 'Turbine Blade Assembly',
    description:
      'Single-crystal nickel turbine blade for low-pressure stage, revision cycle for thermal coating.',
    createdBy: 'design',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
  },
  {
    id: 'c-002',
    partNumber: 'HAL-LG-7712',
    name: 'Landing Gear Strut',
    description:
      'Main landing gear strut (port side), forged titanium, pre-production verification build.',
    createdBy: 'design',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
  },
  {
    id: 'c-003',
    partNumber: 'HAL-AV-3308',
    name: 'Avionics Housing Bracket',
    description:
      'Avionics bay mounting bracket, 6061-T6 aluminium, revised for new harness routing.',
    createdBy: 'design',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 1,
  },
];

export async function ensureSeeded(): Promise<void> {
  const userCount = await db.users.count();
  if (userCount > 0) return;

  await db.users.bulkPut(SEED_USERS);
  await db.components.bulkPut(SEED_COMPONENTS);

  const seedActs: Activity[] = [];
  for (const c of SEED_COMPONENTS) {
    const code = await nextActivityCode();
    seedActs.push({
      id: crypto.randomUUID(),
      activityCode: code,
      componentId: c.id,
      type: 'component_created',
      actorLoginId: 'design',
      actorName: 'A. Sharma',
      actorDepartment: 'Design',
      summary: `Component ${c.partNumber} created`,
      detail: c.name,
      timestamp: c.createdAt,
    });
  }
  await db.activities.bulkPut(seedActs);
}
