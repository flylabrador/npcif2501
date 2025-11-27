import { defineEventHandler, readBody } from 'h3';
import { patientForms, getNextId, type PatientForm } from '../../data/patientFormsData';

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<PatientForm>>(event);

  const newForm: PatientForm = {
    id: getNextId(),
    ...body
  };

  patientForms.push(newForm);

  return {
    success: true,
    data: newForm
  };
});
