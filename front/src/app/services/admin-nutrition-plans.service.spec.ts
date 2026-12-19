import { TestBed } from '@angular/core/testing';

import { AdminNutritionPlansService } from './admin-nutrition-plans.service';

describe('AdminNutritionPlansService', () => {
  let service: AdminNutritionPlansService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminNutritionPlansService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
