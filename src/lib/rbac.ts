import { verifyToken } from './auth';

export type UserRole = 'patient' | 'doctor' | 'nurse' | 'caregiver';

export function checkRole(requiredRoles: UserRole[], userRole?: string): boolean {
  if (!userRole) return false;
  return requiredRoles.includes(userRole as UserRole);
}

export function hasPermission(userRole?: string, action?: string): boolean {
  if (!userRole) return false;

  const permissions: Record<UserRole, string[]> = {
    patient: ['view_own_medications', 'manage_own_medications', 'view_own_adherence'],
    doctor: [
      'view_all_patients',
      'view_patient_medications',
      'prescribe_medications',
      'view_patient_adherence',
      'monitor_patients',
    ],
    nurse: [
      'view_assigned_patients',
      'view_patient_medications',
      'manage_patient_medications',
      'view_patient_adherence',
      'monitor_patients',
    ],
    caregiver: [
      'view_related_patients',
      'view_patient_medications',
      'manage_patient_medications',
      'view_patient_adherence',
    ],
  };

  const userPermissions = permissions[userRole as UserRole] || [];
  return action ? userPermissions.includes(action) : true;
}

export async function requireAuth(req: Request) {
  const decoded = verifyToken(req);
  if (!decoded) {
    throw new Error('Unauthorized');
  }
  return decoded;
}

export async function requireRole(req: Request, roles: UserRole[]) {
  const decoded = await requireAuth(req);
  if (!checkRole(roles, decoded.role)) {
    throw new Error('Forbidden: Insufficient permissions');
  }
  return decoded;
}
