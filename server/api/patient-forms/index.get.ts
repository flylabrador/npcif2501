import { defineEventHandler } from 'h3';
import { patientForms } from '../../data/patientFormsData';

export default defineEventHandler(() => {
  return {
    success: true,
    data: patientForms
  };
});
