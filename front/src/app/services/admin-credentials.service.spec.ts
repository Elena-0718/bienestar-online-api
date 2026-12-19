import { TestBed } from '@angular/core/testing';

import { AdminCredentialsService } from './admin-credentials.service';

describe('AdminCredentialsService', () => {
  let service: AdminCredentialsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminCredentialsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
