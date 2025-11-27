import { defineEventHandler, readBody, getRouterParam } from 'h3';
import { patientForms, type PatientForm } from '../../data/patientFormsData';

export default defineEventHandler(async (event) => {
  const idParam = getRouterParam(event, 'id');
  const id = Number(idParam);

  const body = await readBody<Partial<PatientForm>>(event);

  const idx = patientForms.findIndex((f) => f.id === id);
  if (idx === -1) {
    return {
      success: false,
      message: '問診資料不存在'
    };
  }

  const old = patientForms[idx];
  const updated: PatientForm = {
    ...old,
    ...body
  };

  patientForms[idx] = updated;

  return {
    success: true,
    data: updated
  };
});
