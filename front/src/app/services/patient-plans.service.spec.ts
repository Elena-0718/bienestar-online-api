import { TestBed } from '@angular/core/testing';

import { PatientPlansService } from './patient-plans.service';

describe('PatientPlansService', () => {
  let service: PatientPlansService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PatientPlansService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
