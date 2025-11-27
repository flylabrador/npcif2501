import type { SessionType } from './clinicScheduleData';

export interface PatientForm {
  id: number;
  visitDate?: string;
  session?: SessionType;
  [key: string]: any;
}

let nextId = 2;

export let patientForms: PatientForm[] = [
  {
    id: 1,
    name: '王小明',
    visitNumber: 5,
    gender: 'male',
    age: 55,
    chestTightnessPain: 'yes',
    dyspnea: 'none',
    palpitation: 'none',
    dizziness: 'none',
    edema: 'none',
    hypertensionPoorControl: 'yes'
  }
];

export const getNextId = () => nextId++;
