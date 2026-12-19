import { TestBed } from '@angular/core/testing';

import { AdminProfessionalService } from './admin-professional.service';

describe('AdminProfessionalService', () => {
  let service: AdminProfessionalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminProfessionalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
