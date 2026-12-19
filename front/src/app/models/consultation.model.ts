export enum ConsultationType {
  NUTRITION = 'NUTRITION',
  FITNESS = 'FITNESS',
}

export enum ConsultationStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
  NO_SHOW = 'NO_SHOW',
}

export interface Consultation {
  uuid?: string;
  professionalUuid: string;
  type: ConsultationType;
  scheduledAt: string | Date;
  status?: ConsultationStatus;
  meetingUrl?: string;
  professionalNotes?: string;
}