import { defineEventHandler } from 'h3';
import { clinicSchedule } from '../data/clinicScheduleData';

export default defineEventHandler(() => {
  return {
    success: true,
    data: clinicSchedule
  };
});
