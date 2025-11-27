import { defineEventHandler, readBody } from 'h3';
import { clinicSchedule, type ClinicSchedule, type SessionType } from '../data/clinicScheduleData';

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<ClinicSchedule>>(event);

  if (body.visitDate) {
    clinicSchedule.visitDate = body.visitDate;
  }
  if (body.session) {
    clinicSchedule.session = body.session as SessionType;
  }
  clinicSchedule.updatedAt = new Date().toISOString();

  return {
    success: true,
    data: clinicSchedule
  };
});
