import { TestBed } from '@angular/core/testing';

import { AdminOrderDetailsService } from './admin-order-details.service';

describe('AdminOrderDetailsService', () => {
  let service: AdminOrderDetailsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminOrderDetailsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
