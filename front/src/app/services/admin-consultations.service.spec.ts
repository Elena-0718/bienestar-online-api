import { TestBed } from '@angular/core/testing';

import { AdminConsultationsService } from './admin-consultations.service';

describe('AdminConsultationsService', () => {
  let service: AdminConsultationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminConsultationsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
