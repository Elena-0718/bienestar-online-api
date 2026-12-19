import { TestBed } from '@angular/core/testing';

import { AdminOrdersDetailsService } from './admin-orders-details.service';

describe('AdminOrdersDetailsService', () => {
  let service: AdminOrdersDetailsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminOrdersDetailsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
