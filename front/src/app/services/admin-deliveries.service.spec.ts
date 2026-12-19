import { TestBed } from '@angular/core/testing';

import { AdminDeliveriesService } from './admin-deliveries.service';

describe('AdminDeliveriesService', () => {
  let service: AdminDeliveriesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminDeliveriesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
