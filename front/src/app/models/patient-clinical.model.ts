export interface PatientClinicalData {
  uuid: string;
  fullName: string;
  email: string;
  photoUrl?: string;
  planType: string;
  age?: number;
  weight?: number;
  height?: number;
  clinicalNotes?: string;
}