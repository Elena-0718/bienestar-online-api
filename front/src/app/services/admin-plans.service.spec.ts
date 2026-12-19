import { TestBed } from '@angular/core/testing';

import { AdminPlansService } from './admin-plans.service';

describe('AdminPlansService', () => {
  let service: AdminPlansService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminPlansService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
