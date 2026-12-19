// evolution.model.ts
export interface EvolutionRecord {
  weight: number;      // Peso (kg)
  bodyFat: number;     // Grasa (%)
  energyLevel: string; // ALTA, MEDIA, BAJA (Para que coincida con el punto verde/rojo)
  notes: string;       // El texto que aparece en "Historial de Mediciones"
  date: string;        // Se genera automáticamente
  userUuid: string;    // ID del paciente
}