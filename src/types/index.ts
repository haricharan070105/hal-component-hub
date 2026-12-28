export type Department = 'Design' | 'Manufacturing' | 'Quality';

export type Role = 'Engineer' | 'Approver' | 'Admin';

export interface User {
  id: string;
  loginId: string;
  password: string;
  name: string;
  department: Department;
  role: Role;
}

export type ComponentStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Pending'
  | 'Approved'
  | 'Rectification Required';

export interface ComponentRecord {
  id: string;
  partNumber: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: number;
}

export type FileStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Rectification Required'
  | 'Withdrawn';

export interface ComponentFile {
  id: string;
  componentId: string;
  department: Department;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  version: number;
  parentFileId: string | null;
  blob: Blob;
  status: FileStatus;
  uploadedBy: string;
  uploadedByDept: Department;
  uploadedAt: number;
  approvedBy?: string;
  approvedAt?: number;
  rejectionReason?: string;
  rectificationReason?: string;
  withdrawnReason?: string;
  withdrawnBy?: string;
  withdrawnAt?: number;
  note?: string;
}

export type ActivityType =
  | 'component_created'
  | 'file_uploaded'
  | 'file_revised'
  | 'file_withdrawn'
  | 'file_approved'
  | 'file_rejected'
  | 'file_rectification_requested'
  | 'login';

export interface Activity {
  id: string;
  activityCode: string;
  componentId?: string;
  fileId?: string;
  department?: Department;
  type: ActivityType;
  actorLoginId: string;
  actorName: string;
  actorDepartment: Department;
  summary: string;
  detail?: string;
  timestamp: number;
}
