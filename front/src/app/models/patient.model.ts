// src/app/models/patient.model.ts

export interface Patient {
  uuid: string;
  fullName: string;
  email: string;
  photoUrl?: string;
  document?: string;

  // Plan asociado a la suscripción activa
  planName?: string;
  planType: 'NUTRITION' | 'FITNESS' | 'BIENESTAR';

  // Estado real que viene del backend
  isActive: boolean;
}