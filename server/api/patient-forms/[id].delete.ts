import { defineEventHandler, getRouterParam } from 'h3';
import { patientForms } from '../../data/patientFormsData';

export default defineEventHandler((event) => {
  const idParam = getRouterParam(event, 'id');
  const id = Number(idParam);

  const idx = patientForms.findIndex((f) => f.id === id);
  if (idx === -1) {
    return {
      success: false,
      message: '問診資料不存在'
    };
  }

  patientForms.splice(idx, 1);

  return {
    success: true
  };
});
