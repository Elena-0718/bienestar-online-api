// Interfaces para asegurar que la estructura sea idéntica en todos los planes
export interface FoodItem {
  name: string;
  calories: number;
  portions: string;
  description?: string;
}

export interface NutritionDay {
  breakfast: FoodItem[];
  lunch: FoodItem[];
  dinner: FoodItem[];
  snacks?: FoodItem[];
}

export interface WeeklyNutritionPlan {
  [day: string]: NutritionDay;
}

/* =========================
   NATALIA – SEED DATA
========================== */
export const nataliaWeeklyPlan: WeeklyNutritionPlan = {
  monday: {
    breakfast: [
      { name: 'Huevos revueltos con espinaca', calories: 250, portions: '1 plato' },
    ],
    lunch: [
      { name: 'Pechuga de pollo a la plancha', calories: 420, portions: '1 plato' },
    ],
    dinner: [
      { name: 'Sopa de verduras', calories: 180, portions: '1 tazón' },
    ],
    snacks: [
      { name: 'Yogur sin lactosa', calories: 90, portions: '1 vaso' },
    ],
  },
  tuesday: {
    breakfast: [{ name: 'Avena con fresas', calories: 280, portions: '1 bowl' }],
    lunch: [{ name: 'Pescado al horno con puré', calories: 450, portions: '1 plato' }],
    dinner: [{ name: 'Ensalada César ligera', calories: 300, portions: '1 plato' }],
    snacks: [{ name: 'Frutos secos', calories: 120, portions: '1 puñado' }]
  },
  wednesday: {
    breakfast: [{ name: 'Omelette de claras', calories: 200, portions: '1 unidad' }],
    lunch: [{ name: 'Pasta integral con atún', calories: 500, portions: '1 plato' }],
    dinner: [{ name: 'Tacos de lechuga y pollo', calories: 250, portions: '3 wraps' }],
    snacks: [{ name: 'Manzana verde', calories: 80, portions: '1 unidad' }]
  },
  thursday: {
    breakfast: [{ name: 'Batido proteico', calories: 220, portions: '1 vaso' }],
    lunch: [{ name: 'Lentejas con arroz', calories: 480, portions: '1 tazón' }],
    dinner: [{ name: 'Salmón con espárragos', calories: 400, portions: '1 plato' }],
    snacks: [{ name: 'Queso cottage', calories: 110, portions: '1/2 taza' }]
  },
  friday: {
    breakfast: [{ name: 'Panqueques de avena', calories: 320, portions: '2 unidades' }],
    lunch: [{ name: 'Bowl de quinoa y pavo', calories: 460, portions: '1 bowl' }],
    dinner: [{ name: 'Sándwich de pavo integral', calories: 310, portions: '1 unidad' }],
    snacks: [{ name: 'Barra de cereal', calories: 150, portions: '1 unidad' }]
  },
  saturday: {
    breakfast: [{ name: 'Tostada con aguacate', calories: 280, portions: '1 unidad' }],
    lunch: [{ name: 'Pollo al curry', calories: 520, portions: '1 plato' }],
    dinner: [{ name: 'Pizza fit (base coliflor)', calories: 400, portions: '2 slides' }],
    snacks: [{ name: 'Gelatina light', calories: 40, portions: '1 tazón' }]
  },
  sunday: {
    breakfast: [{ name: 'Brunch saludable', calories: 450, portions: '1 plato' }],
    lunch: [{ name: 'Carne magra a la parrilla', calories: 550, portions: '1 plato' }],
    dinner: [{ name: 'Sopa de tomate', calories: 150, portions: '1 tazón' }],
    snacks: [{ name: 'Batido de frutas', calories: 180, portions: '1 vaso' }]
  }
};

/* =========================
   LAURA – SEED DATA
========================== */
export const lauraWeeklyPlan: WeeklyNutritionPlan = {
  monday: {
    breakfast: [
      { name: 'Pan integral con aguacate', calories: 300, portions: '2 tostadas' },
    ],
    lunch: [
      { name: 'Bowl balanceado', calories: 480, portions: '1 bowl' },
    ],
    dinner: [
      { name: 'Wrap de vegetales', calories: 350, portions: '1 wrap' },
    ],
    snacks: [
      { name: 'Almendras', calories: 100, portions: '10 unidades' }
    ]
  },
  tuesday: {
    breakfast: [{ name: 'Yogur con granola', calories: 250, portions: '1 tazón' }],
    lunch: [{ name: 'Ensalada de garbanzos', calories: 420, portions: '1 plato' }],
    dinner: [{ name: 'Pescado al vapor', calories: 300, portions: '1 filete' }],
    snacks: [{ name: 'Fruta de temporada', calories: 90, portions: '1 unidad' }]
  },
  wednesday: {
    breakfast: [{ name: 'Smoothie verde', calories: 210, portions: '1 vaso' }],
    lunch: [{ name: 'Arroz integral con tofu', calories: 440, portions: '1 tazón' }],
    dinner: [{ name: 'Crema de calabaza', calories: 180, portions: '1 plato' }],
    snacks: [{ name: 'Hummus con zanahoria', calories: 130, portions: '3 sticks' }]
  },
  thursday: {
    breakfast: [{ name: 'Chia pudding', calories: 260, portions: '1 frasco' }],
    lunch: [{ name: 'Pavo con batata', calories: 470, portions: '1 plato' }],
    dinner: [{ name: 'Tortilla de espinacas', calories: 220, portions: '1 unidad' }],
    snacks: [{ name: 'Nueces', calories: 150, portions: '1 puñado' }]
  },
  friday: {
    breakfast: [{ name: 'Fruta picada con miel', calories: 200, portions: '1 plato' }],
    lunch: [{ name: 'Pasta al pesto', calories: 510, portions: '1 plato' }],
    dinner: [{ name: 'Brochetas de pollo', calories: 340, portions: '2 unidades' }],
    snacks: [{ name: 'Edamames', calories: 120, portions: '1/2 taza' }]
  },
  saturday: {
    breakfast: [{ name: 'Waffles integrales', calories: 350, portions: '2 unidades' }],
    lunch: [{ name: 'Hamburguesa de lentejas', calories: 480, portions: '1 unidad' }],
    dinner: [{ name: 'Sushi vegetariano', calories: 390, portions: '8 piezas' }],
    snacks: [{ name: 'Palomitas naturales', calories: 100, portions: '1 taza' }]
  },
  sunday: {
    breakfast: [{ name: 'Huevos benedictinos fit', calories: 400, portions: '1 plato' }],
    lunch: [{ name: 'Paella de vegetales', calories: 500, portions: '1 tazón' }],
    dinner: [{ name: 'Ensalada caprese', calories: 280, portions: '1 plato' }],
    snacks: [{ name: 'Té verde con galletas', calories: 110, portions: '2 galletas' }]
  }
};