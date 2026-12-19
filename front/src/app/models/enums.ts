
// --- ENUMS DE USUARIO ---
export enum Sex {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum Objective {
  WEIGHT_LOSS = 'WEIGHT_LOSS',
  GAIN_MUSCLE = 'GAIN_MUSCLE',
  MAINTENANCE = 'MAINTENANCE',
  HEALTH = 'HEALTH'
}

export enum Roles {
  ADMIN = 'ADMIN',
  USER = 'USER',
  PROFESSIONAL = 'PROFESSIONAL'
}

// --- ENUMS DE CONSULTAS ---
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