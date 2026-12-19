import { TestBed } from '@angular/core/testing';

import { ProfessionalPlansService } from './professional-plans.service';

describe('ProfessionalPlansService', () => {
  let service: ProfessionalPlansService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfessionalPlansService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
