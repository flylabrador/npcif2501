export type SessionType = 'morning' | 'afternoon' | 'evening';

export interface ClinicSchedule {
  visitDate: string; // YYYY-MM-DD
  session: SessionType;
  updatedAt?: string;
}

const now = new Date();
const yyyy = now.getFullYear();
const mm = String(now.getMonth() + 1).padStart(2, '0');
const dd = String(now.getDate()).padStart(2, '0');
const today = `${yyyy}-${mm}-${dd}`;

export const clinicSchedule: ClinicSchedule = {
  visitDate: today,
  session: 'morning',
  updatedAt: new Date().toISOString()
};
