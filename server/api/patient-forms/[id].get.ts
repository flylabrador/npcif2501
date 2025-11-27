import { defineEventHandler, getRouterParam } from 'h3';
import { patientForms } from '../../data/patientFormsData';

export default defineEventHandler((event) => {
  const idParam = getRouterParam(event, 'id');
  const id = Number(idParam);
  const form = patientForms.find((f) => f.id === id);

  if (!form) {
    return {
      success: false,
      message: '問診資料不存在'
    };
  }

  return {
    success: true,
    data: form
  };
});
